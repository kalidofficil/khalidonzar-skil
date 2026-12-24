"""Cut the composited shots into the final promo videos.
python3 assemble.py etsy|long  ->  final/<name>-4x3.mp4 and final/<name>-9x16.mp4
Silent on purpose (Etsy plays videos muted); music is added later for Pinterest/Instagram."""
import sys, os, subprocess
import numpy as np, cv2
HERE = os.path.dirname(os.path.abspath(__file__)); P = lambda p: os.path.join(HERE, p)
FPS, W, H = 24, 1440, 1080
CUTS = {
  'etsy': [('s1', 0.6, 2.3), ('s2', 0.4, 2.1), ('s3', 0.0, 3.0), ('s4', 0, 2.0), ('s5', 0.0, 2.05), ('s6', 0.0, 2.3), ('s8', 0, 2.0)],
  'long': [('s1', 0.3, 3.6), ('s2', 0.3, 2.7), ('s3', 0.0, 3.35), ('s4', 0, 2.4), ('s5', 0.0, 2.05), ('s6', 0.0, 4.4), ('s7', 0.0, 3.4), ('s8', 0, 3.2)],
}
XF = 5  # crossfade frames
def smooth(x): x = min(max(x, 0), 1); return x * x * (3 - 2 * x)

def read_clip(name, t0, dur):
    cap = cv2.VideoCapture(P(f'out/{name}.mp4')); cap.set(cv2.CAP_PROP_POS_FRAMES, int(round(t0 * FPS)))
    for _ in range(int(round(dur * FPS))):
        ok, f = cap.read()
        if not ok: break
        yield f[(f.shape[0] - H) // 2:(f.shape[0] - H) // 2 + H, :W]

def rounded(img, r):
    m = np.zeros(img.shape[:2], np.uint8); h, w = m.shape
    cv2.rectangle(m, (r, 0), (w - r, h), 255, -1); cv2.rectangle(m, (0, r), (w, h - r), 255, -1)
    for cx, cy in ((r, r), (w - r, r), (r, h - r), (w - r, h - r)): cv2.circle(m, (cx, cy), r, 255, -1, cv2.LINE_AA)
    return m

BG4 = cv2.GaussianBlur(cv2.resize(cv2.imread(P('../scenes-v4/bg/p2.jpg')), (W, H)), (0, 0), 18)
def zoom_shot(dur):
    cap = cv2.VideoCapture(P('rec/tablet-A-add-expense.webm')); fr = []
    while True:
        ok, f = cap.read()
        if not ok: break
        fr.append(f)
    sf = cap.get(cv2.CAP_PROP_FPS) or 25; n = int(round(dur * FPS))
    for k in range(n):
        t = k / FPS; src = fr[min(len(fr) - 1, int((4.9 + t) * sf))]
        e = smooth(t / dur); z = 1.0 + 0.28 * e
        w = int(1080 * z); h = int(w * src.shape[0] / src.shape[1])
        img = cv2.resize(src, (w, h), interpolation=cv2.INTER_CUBIC)
        fx, fy = 0.25 * w, 0.24 * h                                   # the "left until payday" number
        tx = (1 - e) * (180 + 0.25 * 1080) + e * 520; ty = (1 - e) * (250 + 0.24 * 751) + e * 600
        x0, y0 = int(tx - fx), int(ty - fy)
        o = BG4.copy().astype(np.float32)
        m = rounded(img, int(34 * z)).astype(np.float32) / 255
        sh = cv2.GaussianBlur(m, (0, 0), 30) * 0.28
        def paste(dst, a, layer=None):
            xa, ya, xb, yb = max(0, x0), max(0, y0 + 18), min(W, x0 + w), min(H, y0 + h + 18)
            if layer is None:   # shadow, offset down
                dst[ya:yb, xa:xb] *= (1 - a[ya - y0 - 18:yb - y0 - 18, xa - x0:xb - x0, None])
                return
            xa, ya, xb, yb = max(0, x0), max(0, y0), min(W, x0 + w), min(H, y0 + h)
            al = a[ya - y0:yb - y0, xa - x0:xb - x0, None]
            dst[ya:yb, xa:xb] = dst[ya:yb, xa:xb] * (1 - al) + layer[ya - y0:yb - y0, xa - x0:xb - x0] * al
        paste(o, sh); paste(o, m, img.astype(np.float32))
        yield np.clip(o, 0, 255).astype(np.uint8)

def card_shot(dur):
    im = cv2.imread(P('../scenes-v4/final-v5-photo/01-cover.jpg')); n = int(round(dur * FPS))
    for k in range(n):
        z = 1.07 - 0.07 * smooth(k / n); w, h = int(W * z), int(H * z)
        f = cv2.resize(im, (w, h), interpolation=cv2.INTER_AREA)
        yield f[(h - H) // 2:(h - H) // 2 + H, (w - W) // 2:(w - W) // 2 + W]

def load_ov(id_, kind):
    im = cv2.imread(P(f'out/ov/{id_}-{kind}.png'), cv2.IMREAD_UNCHANGED)
    return im[..., :3].astype(np.float32), (im[..., 3:] / 255.0 if im.shape[2] == 4 else None)

def frames_h(cut, text=True):
    for name, t0, dur in cut:
        src = zoom_shot(dur) if name == 's4' else card_shot(dur) if name == 's8' else read_clip(name, t0, dur)
        ov, oa = load_ov(name, 'h')
        for k, f in enumerate(src):
            t = k / FPS; a = smooth((t - 0.12) / 0.35); dy = int((1 - a) * 16)
            o = f.astype(np.float32)
            if name != 's8' and text:
                sh = np.roll(oa, dy, 0) * a; o = o * (1 - sh) + np.roll(ov, dy, 0) * sh
            yield name, o

VX, VY, VW = 0, 600, 1080; VH = int(VW * H / W); RM = rounded(np.zeros((VH, VW)), 40).astype(np.float32)[..., None] / 255
def to_v(name, f43, t):
    bg, _ = load_ov(name, 'v'); o = bg.copy()
    s = cv2.resize(f43 if name != 's8' else f43, (VW, VH), interpolation=cv2.INTER_AREA).astype(np.float32)
    sh = cv2.GaussianBlur(RM[..., 0], (0, 0), 26)[..., None] * 0.3
    o[VY + 20:VY + 20 + VH, VX:VX + VW] *= (1 - sh)
    o[VY:VY + VH, VX:VX + VW] = o[VY:VY + VH, VX:VX + VW] * (1 - RM) + s * RM
    return o

def write(path, size, gen):
    ff = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{size[0]}x{size[1]}', '-r', str(FPS), '-i', '-',
                           '-c:v', 'libx264', '-crf', '17', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', path], stdin=subprocess.PIPE)
    for f in gen: ff.stdin.write(np.clip(f, 0, 255).astype(np.uint8).tobytes())
    ff.stdin.close(); ff.wait()

def with_xfade(gen):
    """Group by shot and crossfade XF frames at each cut."""
    prev_tail, cur, last = [], [], None
    for name, f in gen:
        if name != last and last is not None:
            for i, g in enumerate(cur[:-XF]): yield g
            prev_tail = cur[-XF:]; cur = []
        if prev_tail and len(cur) < XF:
            a = (len(cur) + 1) / (XF + 1); cur.append(prev_tail[len(cur)] * (1 - a) + f * a)
            if len(cur) == XF: prev_tail = []
        else: cur.append(f)
        last = name
        if len(cur) > XF * 3 and not prev_tail:
            yield cur.pop(0)
    yield from cur

which = sys.argv[1]; cut = CUTS[which]; os.makedirs(P('final'), exist_ok=True)
names = {'etsy': 'money-planner-etsy-15s', 'long': 'money-planner-promo-24s'}[which]
write(P(f'final/{names}-4x3.mp4'), (W, H), with_xfade(frames_h(cut)))
def gen_v():
    for name, f in frames_h(cut, False): yield name, to_v(name, f, 0)
write(P(f'final/{names}-9x16.mp4'), (1080, 1920), with_xfade(gen_v()))
for k in ('4x3', '9x16'):
    p = P(f'final/{names}-{k}.mp4'); print(p, subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', p], capture_output=True, text=True).stdout.strip())
