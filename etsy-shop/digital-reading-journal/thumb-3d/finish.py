# Final pass: put the real page on the screen at full sharpness, add a soft glow and save the 3000 x 2250 JPG.
#   python3 finish.py <render.png> <page.jpg> <out.jpg>
import sys, json
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageEnhance
R, PAGE, OUT = sys.argv[1:4]
im = Image.open(R).convert('RGB'); W, H = im.size
q = [(x * W, y * H) for x, y in json.load(open(R + '.json'))]; fx, fy = q.pop()
# soft glow from the candle flame and the brightest highlights
a = np.asarray(im, np.float32) / 255; hi = np.clip((a - .93) / .07, 0, 1) * a
gl = Image.fromarray((hi * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(W * .012))
a = 1 - (1 - a) * (1 - np.asarray(gl, np.float32) / 255 * .28)
# warm halo and bright core on the candle flame
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); d = np.hypot(xx - fx, (yy - fy) * .8) / W
a = 1 - (1 - a) * (1 - np.exp(-(d / .03) ** 2)[..., None] * .34 * np.array([1, .72, .36], np.float32))
core = np.exp(-(((xx - fx) / (W * .0026)) ** 2 + ((yy - fy - H * .004) / (H * .0095)) ** 2))[..., None]; a = 1 - (1 - a) * (1 - core * .8 * np.array([1, .93, .72], np.float32))
im = Image.fromarray((np.clip(a, 0, 1) * 255).astype('uint8'))
# page -> screen homography (supersampled)
K = 2; pg = Image.open(PAGE).convert('RGB'); pw, ph = pg.size; dst = [(x * K, y * K) for x, y in q]; src = [(0, 0), (pw, 0), (pw, ph), (0, ph)]
M = []; b = []
for (x, y), (u, v) in zip(dst, src): M += [[x, y, 1, 0, 0, 0, -u*x, -u*y], [0, 0, 0, x, y, 1, -v*x, -v*y]]; b += [u, v]
c = np.linalg.solve(np.array(M, float), np.array(b, float))
x0, y0 = int(min(p[0] for p in q)) - 4, int(min(p[1] for p in q)) - 4; x1, y1 = int(max(p[0] for p in q)) + 5, int(max(p[1] for p in q)) + 5
T = np.array([[c[0], c[1], c[2]], [c[3], c[4], c[5]], [c[6], c[7], 1]]) @ np.array([[1, 0, x0*K], [0, 1, y0*K], [0, 0, 1.]]); T /= T[2, 2]
size = ((x1 - x0) * K, (y1 - y0) * K); w = pg.transform(size, Image.PERSPECTIVE, list(T.flatten()[:8]), Image.BICUBIC)
# rounded screen corners, same radius as the 3D model
rad = .1 / (2.86 - .17) * pw; m = Image.new('L', (pw, ph), 0); ImageDraw.Draw(m).rounded_rectangle([0, 0, pw - 1, ph - 1], rad, fill=255)
m = m.transform(size, Image.PERSPECTIVE, list(T.flatten()[:8]), Image.BICUBIC)
w = w.resize((x1 - x0, y1 - y0), Image.LANCZOS); m = m.resize((x1 - x0, y1 - y0), Image.LANCZOS)
im.paste(w, (x0, y0), m)
im = ImageEnhance.Contrast(im).enhance(1.03)
if W != 3000: im = im.resize((3000, 2250), Image.LANCZOS)
im = im.filter(ImageFilter.UnsharpMask(1.6, 45, 2)); im.save(OUT, quality=93, subsampling=0); print(OUT, im.size)
