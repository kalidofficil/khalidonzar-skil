"""Put real app screens into the green screens of a Higgsfield clip, frame by frame.
python3 vcomp.py shot.json   ->  out/<name>.mp4
shot.json: {"name","video","t0","t1","scale",
  "screens":[{"pick":0, "src":"rec/x.webm" or "x.png", "start":0, "speed":1}]}
Screens are the green regions sorted left to right. Corners are found per frame on the
convex hull of the green, then smoothed over time; hands stay on top (only green is replaced)."""
import json, sys, os, subprocess
import numpy as np, cv2
from scipy.signal import savgol_filter
from scipy.ndimage import median_filter

cfg = json.load(open(sys.argv[1])); HERE = os.path.dirname(os.path.abspath(__file__))
P = lambda p: os.path.join(HERE, p)
SC = cfg.get('scale', 2)

def green(f):
    b, g, r = [f[..., i].astype(np.int16) for i in range(3)]
    return np.clip((g - np.maximum(r, b) - 40) / 50.0, 0, 1)

def quad(mask):
    cs, _ = cv2.findContours(mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    h = cv2.convexHull(max(cs, key=cv2.contourArea)); per = cv2.arcLength(h, True)
    q = None
    for e in np.linspace(0.01, 0.12, 40):
        a = cv2.approxPolyDP(h, e * per, True)
        if len(a) == 4: q = a.reshape(4, 2).astype(float); break
    if q is None: q = cv2.boxPoints(cv2.minAreaRect(h)).astype(float)
    c = q.mean(0); ang = np.arctan2(q[:, 1] - c[1], q[:, 0] - c[0]); q = q[np.argsort(ang)]  # TL,TR,BR,BL (clockwise from top-left)
    i = np.argmin(q.sum(1)); return np.roll(q, -i, 0)

cap = cv2.VideoCapture(P(cfg['video'])); fps = cap.get(cv2.CAP_PROP_FPS)
t0, t1 = cfg.get('t0', 0), cfg.get('t1', 99)
frames = []
i = 0
while True:
    ok, f = cap.read()
    if not ok: break
    t = i / fps; i += 1
    if t0 <= t < t1: frames.append(cv2.resize(f, None, fx=SC, fy=SC, interpolation=cv2.INTER_LANCZOS4))
if cfg.get('retime'):   # slow motion: out frame k shows source frame from + k*rate (blended), for n_out frames
    rt = cfg['retime']; base = frames; frames = []
    for k in range(rt['frames']):
        x = rt['from'] + k * rt['rate']; a = int(x); b = min(a + 1, len(base) - 1); w = x - a
        frames.append(cv2.addWeighted(base[a], 1 - w, base[b], w, 0))
H, W = frames[0].shape[:2]; n = len(frames)

# pass 1: corners. Each edge is a robust line fit on the green outline, so a hand that
# covers a corner (or part of an edge) does not pull the screen in.
def comps_of(f):
    m = (green(f) > 0.5).astype(np.uint8) * 255
    m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
    nl, lab, st, cen = cv2.connectedComponentsWithStats(m)
    js = [j for j in range(1, nl) if st[j, 4] > W * H * 0.003]; js.sort(key=lambda j: cen[j][0])
    return lab, st, js
def refine(mask, rough):
    cs, _ = cv2.findContours(mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    pts = max(cs, key=cv2.contourArea).reshape(-1, 2).astype(float)
    lines = []
    for e in range(4):
        a, b = rough[e], rough[(e + 1) % 4]; d = b - a; L = np.linalg.norm(d); u = d / L; nrm = np.array([-u[1], u[0]])
        rel = pts - a; along = rel @ u / L; dist = np.abs(rel @ nrm)
        sel = pts[(dist < max(12, L * 0.03)) & (along > 0.04) & (along < 0.96)]
        if len(sel) < 20: lines.append((a, u)); continue
        best = None
        for _ in range(3):
            vx, vy, x0, y0 = cv2.fitLine(sel.astype(np.float32), cv2.DIST_HUBER, 0, 0.01, 0.01).ravel()
            n2 = np.array([-vy, vx]); r = np.abs((sel - [x0, y0]) @ n2)
            keep = sel[r < 2.5]
            best = (np.array([x0, y0]), np.array([vx, vy]))
            if len(keep) < 20: break
            sel = keep
        lines.append(best)
    q = []
    for e in range(4):
        (p1, d1), (p2, d2) = lines[e - 1], lines[e]
        A = np.array([d1, -d2]).T
        try: t = np.linalg.solve(A, p2 - p1); q.append(p1 + t[0] * d1)
        except np.linalg.LinAlgError: q.append(rough[e])
    q = np.array(q)
    if np.abs(q - rough).max() > max(W, H) * 0.08: return rough
    return q
NS = len(cfg['screens']); C = np.zeros((NS, n, 4, 2))
labs = [comps_of(f) for f in frames]
for s, sc in enumerate(cfg['screens']):
    pk = sc.get('pick', s)
    areas = [st[js[min(pk, len(js) - 1)], 4] for lab, st, js in labs]
    k0 = int(np.argmax(areas))   # frame where this screen shows the most green: start there
    def mask_at(k):
        lab, st, js = labs[k]; return (lab == js[min(pk, len(js) - 1)]).astype(np.uint8) * 255
    if sc.get('bbox'):   # front-on screen partly hidden behind another device: axis-aligned box of the green
        for k in range(n):
            ys, xs = np.nonzero(mask_at(k)); x0, x1, y0, y1 = np.percentile(xs, .2), np.percentile(xs, 99.8), np.percentile(ys, .2), np.percentile(ys, 99.8)
            C[s, k] = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]
    elif sc.get('diamond'):   # screen turned ~45deg, one corner under a hand: left/top/bottom extremes + parallelogram
        for k in range(n):
            ys, xs = np.nonzero(mask_at(k)); P_ = np.stack([xs, ys], 1).astype(float)
            L = P_[np.argmin(xs)]; T = P_[np.argmin(ys)]; B = P_[np.argmax(ys)]
            C[s, k] = [L, T, T + B - L, B]
    if sc.get('bbox') or sc.get('diamond'): continue
    q0 = refine(mask_at(k0), quad(mask_at(k0))); C[s, k0] = q0
    for rng in (range(k0 + 1, n), range(k0 - 1, -1, -1)):
        prev = q0
        for k in rng:
            prev = refine(mask_at(k), prev); C[s, k] = prev
for s in range(NS):
    for a in range(4):
        for d in range(2):
            v = median_filter(C[s, :, a, d], size=min(7, n | 1), mode='nearest')
            w = min(11, (n // 2) * 2 - 1)
            C[s, :, a, d] = savgol_filter(v, w, 2) if w >= 5 else v

# sources
class Src:
    def __init__(self, sc):
        self.sc = sc; p = P(sc['src'])
        if p.endswith('.png') or p.endswith('.jpg'): self.img = cv2.imread(p); self.cap = None
        else:
            c = cv2.VideoCapture(p); self.fr = []
            while True:
                ok, f = c.read()
                if not ok: break
                self.fr.append(f)
            self.sfps = c.get(cv2.CAP_PROP_FPS) or 25; self.cap = True
    def at(self, t):
        if not self.cap: return self.img
        if 'timeline' in self.sc:   # [[out_t, src_t], ...], piecewise linear; equal out_t = a cut
            tl = self.sc['timeline']; tt = tl[-1][1] + (t - tl[-1][0])
            for (a0, b0), (a1, b1) in zip(tl, tl[1:]):
                if a0 <= t < a1: tt = b0 + (b1 - b0) * (t - a0) / (a1 - a0); break
            if t < tl[0][0]: tt = tl[0][1]
        else: tt = self.sc.get('start', 0) + t * self.sc.get('speed', 1)
        return self.fr[int(np.clip(round(tt * self.sfps), 0, len(self.fr) - 1))]
srcs = [Src(sc) for sc in cfg['screens']]

os.makedirs(P('out'), exist_ok=True)
out = P('out/' + cfg['name'] + '.mp4')
ff = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', str(fps), '-i', '-',
                       '-c:v', 'libx264', '-crf', '16', '-preset', 'slow', '-pix_fmt', 'yuv420p', out], stdin=subprocess.PIPE)
for k, f in enumerate(frames):
    o = f.astype(np.float32); g = green(f)
    for s, src in enumerate(srcs):
        img = src.at(k / fps); h, w = img.shape[:2]
        q = C[s, k].astype(np.float32); c = q.mean(0); qx = c + (q - c) * 1.012   # tiny overscan under the bezel
        M = cv2.getPerspectiveTransform(np.float32([[0, 0], [w, 0], [w, h], [0, h]]), qx.astype(np.float32))
        warp = cv2.warpPerspective(img, M, (W, H), flags=cv2.INTER_AREA if w > 900 else cv2.INTER_CUBIC)
        inside = cv2.warpPerspective(np.full((h, w), 255, np.uint8), M, (W, H)) / 255.0
        a = (g * inside)[..., None]
        # soft glass sheen, very light
        yy, xx = np.mgrid[0:H, 0:W]; sheen = np.clip(1 - ((xx - c[0]) + (yy - c[1]) * 1.4) / (W * .9), 0, 1) * 0.05 * inside
        o = o * (1 - a) + warp.astype(np.float32) * a + (255 * sheen)[..., None] * a
    # despill what is left (thin fringe on hand edges, bezel)
    b, gg, r = o[..., 0], o[..., 1], o[..., 2]; lim = np.maximum(r, b) + 8; o[..., 1] = np.where(gg > lim, lim, gg)
    ff.stdin.write(np.clip(o, 0, 255).astype(np.uint8).tobytes())
ff.stdin.close(); ff.wait(); print(out, n, W, H)
