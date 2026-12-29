# Puts the walk through the app (walk.mjs) on the desk of the old library: title on top, the running app in the window, a caption for each tap.
#   python3 walk-film.py <look|read> <walk folder> <renders with film_*.png> <assets> <out.mp4> [still seconds, for example 1.2,4.5]
import sys, json, math, os, subprocess, numpy as np; from PIL import Image, ImageDraw, ImageFont, ImageFilter
FILM, W_, O, A, OUT = sys.argv[1:6]; STILL = [float(x) for x in sys.argv[6].split(',')] if len(sys.argv) > 6 else None; W, H, FPS = 1920, 1440, 30; T = json.load(open(W_ + '/track.json')); N = len(T); assert STILL or N <= 450
X0, Y0, CW, CH, BAR, R = 210, 373, 1500, 825, 65, 29; VW = 1200; S = CW / VW; font = lambda f, s: ImageFont.truetype(f'{A}/{f}.ttf', s)
plates = {k: Image.open(f'{O}/film_{FILM}_{k}.png').convert('RGB').resize((W, H), 1) for k in {t[6] for t in T}}
def ss(d, w, h, k=4): im = Image.new('RGBA', (w * k, h * k)); d(ImageDraw.Draw(im), k); return im.resize((w, h), Image.LANCZOS)
# soft warm light that breathes: the two candles and the lamps
yy, xx = np.mgrid[0:H // 4, 0:W // 4].astype('f4') * 4; blob = lambda x, y, r: np.exp(-((xx - x) ** 2 + (yy - y) ** 2) / (2 * r * r)); GL = [(blob(125, 845, 120), 1.7, 0), (blob(74, 1165, 95), 2.1, 2), (blob(120, 230, 260) * .5, .8, 4)]
def light(im, t):
    g = sum(b * (.5 + .5 * (math.sin(t * f * 2.4 + p) * .6 + math.sin(t * f * 5.3 + p * 2) * .4)) for b, f, p in GL) * .16; a = np.asarray(im, 'f4'); m = np.asarray(Image.fromarray(g.astype('f4')).resize((W, H), 2))[..., None]; return Image.fromarray(np.clip(a + (255 - a) * m * np.array([1, .68, .34], 'f4'), 0, 255).astype('u1'))
BARC = {'night': '#1B1840', 'plum': '#2E1636', 'forest': '#14302B'}; PILL = {'night': '#322E63', 'plum': '#4A2A54', 'forest': '#285047'}
def bar(room):
    def d(D, k):
        D.rounded_rectangle((0, 0, CW * k, (BAR + 60) * k), R * k, BARC[room]); [D.ellipse(((34 + i * 36 - 10) * k, 23 * k, (34 + i * 36 + 10) * k, 43 * k), c) for i, c in enumerate(('#FF86A8', '#FFD46B', '#7EDDB0'))]
        D.rounded_rectangle((530 * k, 13 * k, 970 * k, 53 * k), 20 * k, PILL[room]); D.text((762 * k, 33 * k), 'Moonlit Library', '#F3E9FF', font('nu', 23 * k), 'mm'); D.ellipse((640 * k, 22 * k, 662 * k, 44 * k), '#FFE29A'); D.ellipse((648 * k, 19 * k, 670 * k, 41 * k), PILL[room])
    return ss(d, CW, BAR + 60).crop((0, 0, CW, BAR))
bars = {k: bar(k) for k in plates}; mask = Image.new('L', (CW * 2, CH * 2), 0); ImageDraw.Draw(mask).rounded_rectangle((0, -99, CW * 2 - 1, CH * 2 - 1), R * 2, 255); mask = mask.resize((CW, CH), 1)
ARW = [(0, 0), (0, 33), (8, 26), (13.5, 38), (19.5, 35.5), (14, 24), (25, 23)]
def pointer(): return ss(lambda D, k: (D.polygon([((x * 1.35 + 5) * k, (y * 1.35 + 5) * k) for x, y in ARW], '#FFFFFF'), D.line([((x * 1.35 + 5) * k, (y * 1.35 + 5) * k) for x, y in ARW + ARW[:2]], '#1D1440', int(3.4 * k), 'curve')), 50, 64)
def hand():
    def d(D, k):
        P = [(14, 4, 25, 44), (24, 21, 34, 46), (33, 24, 43, 48), (42, 28, 51, 50)]; q = lambda b, g: tuple(v * k + s * g * k for v, s in zip(b, (-1, -1, 1, 1)))
        for g, c in ((3.2, '#1D1440'), (0, '#FFFFFF')): [D.rounded_rectangle(q(b, g), 5.5 * k + g * k, c) for b in P]; D.rounded_rectangle(q((14, 34, 51, 62), g), (13 + g) * k, c); D.line([(7 * k, 38 * k), (20 * k, 52 * k)], c, int((9 + 2 * g) * k)); D.ellipse(q((2.5, 33.5, 11.5, 42.5), g), c)
        [D.line([(x * k, 42 * k), (x * k, 53 * k)], '#C9BFE6', int(1.8 * k)) for x in (28, 36, 43)]
    return ss(d, 58, 70)
PT, HD = pointer(), hand(); shade = lambda im: (lambda s: (s.paste((10, 5, 25, 120), mask=im.getchannel('A')), s.filter(ImageFilter.GaussianBlur(5)))[1])(Image.new('RGBA', im.size)); PS, HS = shade(PT), shade(HD)
COL = ['#FF9EC0', '#FFD978', '#A9E8C6', '#9FC2FF', '#CDB6FF']; _c = {}
def cap(s, n):
    if (s, n) not in _c:
        f = font('nu', 54); w = int(f.getlength(s)) + 96; _c[s, n] = ss(lambda D, k: (D.rounded_rectangle((3 * k, 3 * k, (w - 3) * k, 97 * k), 47 * k, COL[(n - 1) % 5]), D.text((w * k / 2, 50 * k), s, '#1D1440', font('nu', 54 * k), 'mm')), w, 100, 2)
    return _c[s, n]
first = {}; [first.setdefault(t[4], i) for i, t in enumerate(T)]; back = lambda u: 1 + 2.2 * (u - 1) ** 3 + 1.2 * (u - 1) ** 2
def frame(i):
    x, y, press, s, n, (zx, zy, z), room, on = T[i]; t = i / FPS; j = i
    while j and T[j - 1][6] == room and i - j < 14: j -= 1
    old = T[j - 1][6] if j and i - j < 14 else room; u = min(1, (i - j + 1) / 14); base = plates[room] if old == room else Image.blend(plates[old], plates[room], u); im = light(base, t); B = bars[room] if old == room else Image.blend(bars[old], bars[room], u); im.paste(B, (X0, Y0), B)
    sh = Image.open(f'{W_}/{i:04d}.jpg'); k = sh.width / VW; vw, vh = VW / z, CH / S / z; vx, vy = min(max(zx - vw / 2, 0), VW - vw), min(max(zy - vh / 2, 0), CH / S - vh); im.paste(sh.resize((CW, CH), Image.LANCZOS, (vx * k, vy * k, (vx + vw) * k, (vy + vh) * k)), (X0, Y0 + BAR), mask)
    px, py = X0 + (x - vx) * S * z, Y0 + BAR + (y - vy) * S * z
    if press < .5: r = 20 + 62 * (1 - (1 - press / .5) ** 3); a = int(235 * (1 - press / .5)); q = int(r + 8); ring = ss(lambda D, k: (D.ellipse((8 * k, 8 * k, (2 * q - 8) * k, (2 * q - 8) * k), (255, 226, 154, a // 3), (255, 226, 154, a), 6 * k)), 2 * q, 2 * q, 2); im.paste(ring, (int(px - q), int(py - q)), ring)
    C, D_, ox, oy = (HD, HS, 19, 4) if on else (PT, PS, 5, 5); g = .88 if press < .12 else 1
    if g != 1: C, D_ = (v.resize((int(v.width * g), int(v.height * g)), 1) for v in (C, D_)); ox *= g; oy *= g
    im.paste(D_, (int(px - ox + 4), int(py - oy + 7)), D_); im.paste(C, (int(px - ox), int(py - oy)), C)
    if s:
        c = cap(s, n); u = min(1, (i - first[n] + 1) / 9) if n > 1 else 1; g = .72 + .28 * back(u); c = c.resize((int(c.width * g), int(c.height * g)), 1) if g != 1 else c; al = c.getchannel('A').point(lambda v: int(v * min(1, u * 1.8))); sd = Image.new('RGBA', (c.width + 60, c.height + 60)); sd.paste((8, 2, 14, 130), (30, 30), al); sd = sd.filter(ImageFilter.GaussianBlur(13)); cx, cy = W // 2 - c.width // 2, 1346 - c.height // 2; im.paste(sd, (cx - 30, cy - 20), sd); im.paste(c, (cx, cy), al)
    return im
if STILL:
    for t in STILL: frame(int(t * FPS)).save(f'{OUT[:-4]}-{t:05.2f}.jpg', quality=90)
else:
    from multiprocessing import Pool; ff = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', '30', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-threads', '2', '-crf', '17', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-an', OUT], stdin=subprocess.PIPE)
    def raw(i): return frame(i).tobytes()
    with Pool(3) as P: [ff.stdin.write(b) for b in P.imap(raw, range(N), 4)]
    ff.stdin.close(); assert ff.wait() == 0; print(OUT, N, 'frames', round(N / FPS, 2), 's', round(os.path.getsize(OUT) / 1e6, 1), 'MB')
