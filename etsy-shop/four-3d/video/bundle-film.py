# The Reading Bundle film, 14.8 s, 1440 x 1080: the five products, then type it, write it, print it, then the five land one by one.
#   python3 bundle-film.py <assets> <plates> <type screen folder> <out.mp4 | folder> [still times...]
# Plates come from bundle-plates.py, the tracker's screen from `node screen.mjs shelf <assets> <folder>`, the journal's empty pages from bundle-journal.mjs. Only the products' own pages are shown.
import sys, os, json, subprocess; import cv2, numpy as np; from functools import lru_cache; from multiprocessing import Pool; from PIL import Image, ImageDraw, ImageFont
A, PL, SC, OUT = sys.argv[1:5]; STILLS = [float(x) for x in sys.argv[5:]]; W, H, FPS = 1440, 1080, 30; cv2.setNumThreads(1)
cl = lambda x, a=0., b=1.: min(b, max(a, x)); ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(cl((x - a) / (b - a))); lerp = lambda a, b, t: a + (b - a) * t
def back(t, s=1.25): t = cl(t) - 1; return t * t * ((s + 1) * t + s) + 1
SEG = [('all', 0, 1.40), ('type', 1.40, 5.40), ('moon', 5.40, 7.15), ('write', 7.15, 10.65), ('print', 10.65, 12.60), ('all2', 12.60, 14.80)]; END, TR = SEG[-1][2], .34
rd = lambda p, a=cv2.IMREAD_COLOR: cv2.imread(p, a)
@lru_cache(None)
def plate(n): im = rd(f'{PL}/{n}.png'); assert im is not None, n; return im.astype('f4') / 255
@lru_cache(None)
def near(n):
    z = np.load(f'{PL}/{n}-depth.npy')[..., 0] * 20; q = 1 / np.clip(z, 4, 40); k = max(3, q.shape[1] // 260) | 1; return cv2.GaussianBlur(cv2.dilate(q, np.ones((k, k))), (k, k), 0)
@lru_cache(None)
def uvmap(n): return np.load(f'{PL}/{n}-uv.npy').copy()
@lru_cache(None)
def alpha(n): a = rd(f'{PL}/{n}.png', cv2.IMREAD_UNCHANGED)[..., 3]; return a.astype('f4') / np.iinfo(a.dtype).max
@lru_cache(None)
def pagepic(n, w=1500): im = rd(f'{A}/pages/{n}.png'); return cv2.resize(im, (w, round(w * im.shape[0] / im.shape[1])), interpolation=cv2.INTER_AREA)
YY, XX = np.mgrid[0:H, 0:W].astype('f4')
def cam(shape, s=1., cx=.5, cy=.5, tx=0., ty=0., nr=None):
    """Where every pixel of the film looks on the plate: a zoom, and a small step to the side that moves near things more than far ones."""
    h, w = shape[:2]; k = w / W / s; cx = cl(cx, .5 / s, 1 - .5 / s); cy = cl(cy, .5 / s, 1 - .5 / s); mx, my = cx * w + (XX - W / 2 + .5) * k - .5, cy * h + (YY - H / 2 + .5) * k - .5
    if nr is not None and (tx or ty): q = cv2.remap(nr, mx, my, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE) - 1 / 9.2; f = w * 2.1; mx = mx + f * tx * q; my = my + f * ty * q
    return mx, my
def look(im, m): return cv2.remap(im, m[0], m[1], cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
def screen(n, m, tex):
    """The room, with a real page on the white screen; the light of the room stays on it."""
    P = look(plate(n + '-room'), m); q = look(uvmap(n), m); c = np.clip(q[..., 2], 0, 1); y0, y1 = np.where(c.max(1) > .003)[0][[0, -1]]; x0, x1 = np.where(c.max(0) > .003)[0][[0, -1]]; S = np.s_[y0:y1 + 1, x0:x1 + 1]; q, c = q[S], c[S][..., None]; d = np.maximum(q[..., 2], 1e-3); h, w = tex.shape[:2]
    t = cv2.remap(tex, (q[..., 0] / d * w - .5).astype('f4'), ((1 - q[..., 1] / d) * h - .5).astype('f4'), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE).astype('f4') / 255; P[S] = P[S] * (1 - c) + c * np.clip(P[S] * 1.035, 0, 1) * t; return P
def stack(n, count, t, start, dur, m, stamp=None):
    """Things that land one after the other. The shadow of each comes in while it lands."""
    q = [cl((t - s) / dur) for s in start]; done = next((i for i, x in enumerate(q) if x < 1), count); base = plate(f'{n}-{done}').copy(); fly = [i for i in range(done, count) if q[i] > 0]
    for i in fly: base += ss(.35, 1, q[i]) * (1 - alpha(f'{n}-m{i + 1}'))[..., None] * (plate(f'{n}-{i + 1}') - plate(f'{n}-{i}'))
    base = look(base, m); h, w = plate(f'{n}-0').shape[:2]
    for i in fly:
        a = alpha(f'{n}-m{i + 1}'); ys, xs = np.where(a > .5); ox, oy = xs.mean(), ys.mean(); e = back(q[i]); r = 1 - e; sc, rot, dx, dy = (1 + 1.5 * (1 - ss(0, .62, q[i])), -14 * (1 - ss(0, .62, q[i])), 0, 0) if stamp == i else (1 + .10 * r, (7, -6, 5, -7, 6)[i % 5] * r, 0, -h * .30 * r)
        c, s = np.cos(np.radians(rot)) / sc, np.sin(np.radians(rot)) / sc; X, Y = m[0] - ox - dx, m[1] - oy - dy; M = ((c * X + s * Y + ox).astype('f4'), (-s * X + c * Y + oy).astype('f4')); l = cv2.remap(a, *M, cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT, borderValue=0)[..., None] * ss(0, .22, q[i]); base = base * (1 - l) + l * look(plate(f'{n}-{i + 1}'), M)
    return base
# ---------- what is on the screens ----------
SHELF = ((290, 461, 1500, 2.70, 3.25, [150, 275, 368, 461, 555, 648, 745, 910, 1005, 1099, 1193, 1286, 1380, 1500]), (549, 815, 1111, 2.95, 3.60, [148 + 31.2 * i for i in range(21)] + [880 + 31.2 * i for i in range(1, 8)]), (903, 1051, 415, 3.45, 3.75, [148 + 31.2 * i for i in range(9)]))
TRK = json.load(open(SC + '/track.json'))['idx']
@lru_cache(8)
def tracker(i): return cv2.resize(rd(f'{SC}/{i}.jpg'), (1660, 1107), interpolation=cv2.INTER_AREA)
def tscreen(t):   # the film of the tracker, a bit faster: a row is typed, the cover comes; then the shelves fill, book by book
    if t < 2.62: return tracker(TRK[int(lerp(2.05, 6.0, cl((t - .28) / 2.25)) * 30)])
    o = tracker(TRK[int(12.9 * 30)]).copy()   # one book at a time: x0 = the edge after the last book that is already there (pixels of the 1660 px screen)
    for y0, y1, end, a, b, X in SHELF:
        n = round(cl((t - a) / (b - a)) * (len(X) - 1)); x0 = round(X[n])
        if n < len(X) - 1: o[y0:y1, x0:end] = (247, 232, 240)
    return o
@lru_cache(None)
def pieces():
    E, F = pagepic('J-rose-review-e'), pagepic('J-rose-review'); d = (cv2.absdiff(E, F).max(2) > 22).astype('u1'); n, lb, st, _ = cv2.connectedComponentsWithStats(cv2.dilate(d, np.ones((11, 31)))); L = sorted([(0 if st[i][0] < 700 else 1, round((st[i][1] + st[i][3] / 2) / 26), st[i][0], i) for i in range(1, n) if st[i][4] > 60]); w = np.array([min(260, st[i][2]) ** .8 for *_, i in L]); return E, F, lb, st, [i for *_, i in L], np.concatenate([[0], np.cumsum(w) / w.sum()])
@lru_cache(4)
def written(u):
    E, F, lb, st, L, cu = pieces(); o = E.copy()
    for k, i in enumerate(L):
        v = cl((u - cu[k]) / (cu[k + 1] - cu[k]))
        if v > 0: x, y, w, h = st[i][:4]; e = x + max(1, round(w * v)); r = np.s_[y:y + h, x:e]; k_ = lb[r] == i; o[r][k_] = F[r][k_]
    return o
COLORS = ['J-blush-review', 'J-berry-review', 'J-plum-review', 'J-plumnight-review', 'J-midnight-review', 'J-forest-review', 'J-espresso-review', 'J-rose-review']
def jscreen(t):
    if t < 1.12:
        E, F = pagepic('J-rose-shelf-e'), pagepic('J-rose-shelf-f'); o = E.copy(); x0, x1, y0, y1 = 70, 112, 270, 780; u = ss(.38, .80, t); y = round(lerp(y1, y0, u)); o[y:y1, x0:x1] = F[y:y1, x0:x1]
        if t > .84: r = cl((t - .84) / .26); v = o.copy(); cv2.circle(v, (91, 560), int(18 + 60 * r), (74, 23, 122), -1, cv2.LINE_AA); o = cv2.addWeighted(v, .42 * (1 - r), o, 1 - .42 * (1 - r), 0)
        return o
    if t < 2.36: return written(round(cl((t - 1.18) / 1.10), 3))
    i = min(7, int((t - 2.36) / .135)); return pagepic(COLORS[i])
def mscreen(t): return pagepic(('M-L-dash', 'M-L-gallery', 'M-L-goals')[0 if t < .62 else 1 if t < 1.14 else 2], 1660)
# ---------- small labels ----------
@lru_cache(None)
def pill(s, bg, fg):
    f = ImageFont.truetype(A + '/nu.ttf', 76); w = f.getlength(s); im = Image.new('RGBA', (int(w) + 128, 148), (0, 0, 0, 0)); d = ImageDraw.Draw(im); d.rounded_rectangle((2, 2, im.width - 3, 145), 72, fill=bg); d.text((im.width / 2, 72), s, fill=fg, font=f, anchor='mm'); a = np.asarray(im).astype('f4') / 255; return np.dstack([a[..., 2], a[..., 1], a[..., 0], a[..., 3]])
def label(o, s, t, a, b, bg='#4A1732', fg='#FFD27A', y=1000):
    if not a < t < b: return
    p = pill(s, bg, fg); k = .5 * back((t - a) / .30, 1.7) * (1 - .0 * t); h, w = max(2, round(p.shape[0] * k)), max(2, round(p.shape[1] * k)); q = cv2.resize(p, (w, h), interpolation=cv2.INTER_AREA); x0, y0 = (W - w) // 2, y - h // 2; r = o[y0:y0 + h, x0:x0 + w]
    sh = np.zeros((h + 60, w + 60), 'f4'); sh[36:36 + h - 4, 30:30 + w] = q[: h - 4, :, 3]; sh = cv2.GaussianBlur(sh, (0, 0), 11) * .34; R = o[y0 - 30:y0 + h + 30, x0 - 30:x0 + w + 30]; sh = sh[:R.shape[0], :R.shape[1], None]; R *= 1 - sh; r[:] = r * (1 - q[..., 3:]) + q[..., :3] * q[..., 3:]
# ---------- the six parts ----------
def part(n, t, d):
    u = t / d
    if n == 'all': return look(plate('all-6'), cam(plate('all-6').shape, 1 + .05 * ss(0, d + .3, t), .5, .52))
    if n == 'all2': return stack('all', 6, t, (.12, .27, .42, .57, .72, 1.02), .46, cam(plate('all-0').shape, 1 + .03 * (1 - ss(0, 1.5, t)), .5, .55), stamp=5)
    if n == 'print': o = stack('print', 5, t, (.10, .26, .42, .74, .90), .46, cam(plate('print-0').shape, 1 + .05 * u, .5, .47)); label(o, '93 pages, white, dark or luxury', t, 1.15, 9); return o
    if n == 'type': k = ss(.10, .85, t) - ss(2.42, 2.95, t); z = 1 + .75 * k + .03 * ss(2.9, 4.3, t); o = screen('type', cam(plate('type-room').shape, z, lerp(.5, .44, k), lerp(.5, .56, k), .16 * (u - .5), 0, near('type')), tscreen(t)); label(o, 'Google Sheets + Excel', t, .45, 2.45); label(o, 'Your shelves fill themselves', t, 2.72, 9); return o
    if n == 'moon': o = screen('moon', cam(plate('moon-room').shape, 1 + .05 * u, .5, .48, .14 * (u - .5), 0, near('moon')), mscreen(t)); label(o, 'Dark mode + monthly goals', t, .35, 9, '#F2B8C6', '#1B2547'); return o
    if n == 'write': k = ss(.05, .70, t) - ss(2.22, 2.72, t); z = 1 + .38 * k + .03 * ss(2.7, 3.7, t); o = screen('write', cam(plate('write-room').shape, z, .5, lerp(.5, .62, k), -.16 * (u - .5), 0, near('write')), jscreen(t)); label(o, 'Tap a spine, its page opens', t, .30, 2.30); label(o, '8 colors, light and dark', t, 2.42, 9); return o
def frame(t):
    t = min(t, END - 1e-4); i = max(k for k, s in enumerate(SEG) if t >= s[1]); n, a, b = SEG[i]; o = part(n, t - a, b - a)
    if i and t - a < TR:   # a quick slide from one room to the next
        p, pa, pb = SEG[i - 1]; q = (t - a) / TR; e = 1 - (1 - q) ** 3; x = round(W * (1 - e)); prev = part(p, min(t - pa, pb - pa + TR), pb - pa); c = np.empty_like(o); g = round(W * .30 * e); c[:, x:] = o[:, :W - x]; src = np.clip(np.arange(x) + g, 0, W - 1); c[:, :x] = prev[:, src] * (1 - .25 * e); v = 3 * (1 - q) ** 2 / TR / FPS * W * .42; k = int(v) | 1; o = cv2.blur(c, (k, 1)) if k > 2 else c
        if 2 < x < W - 60: s = np.linspace(.22 * (1 - q), 0, 60, dtype='f4'); o[:, max(0, x - 60):x] *= (1 - s[::-1][-min(60, x):])[None, :, None]
    return np.clip(o * 255 + .5, 0, 255).astype('u1')
if __name__ == '__main__':
    if not OUT.endswith('.mp4'):
        os.makedirs(OUT, exist_ok=True)
        with Pool(2) as p: ims = p.map(frame, STILLS)
        for t, im in zip(STILLS, ims): cv2.imwrite(f'{OUT}/{t:05.2f}.jpg', im, [1, 92])
    else:
        N = round(END * FPS); ff = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-', '-an', '-vf', 'scale=out_color_matrix=bt709:out_range=tv', '-c:v', 'libx264', '-preset', 'slow', '-crf', '17', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart', OUT], stdin=subprocess.PIPE)
        with Pool(4) as p:
            for im in p.imap(frame, [i / FPS for i in range(N)], chunksize=6): ff.stdin.write(im.tobytes())
        ff.stdin.close(); ff.wait(); print(OUT, N / FPS, 's', round(os.path.getsize(OUT) / 1e6, 1), 'MB')
