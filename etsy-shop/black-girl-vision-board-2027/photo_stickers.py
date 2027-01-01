#!/usr/bin/env python3
"""Cut-out (transparent PNG) -> die-cut sticker with a white border and a thin cutting line.
python3 photo_stickers.py <scratch-dir with cells/ cut/ k3d/> [size]   reads stickers/list.json (made by sticker-list.py); options per sticker in stickers/fix.json: crop [l,t,r,b] in 0..1, keep n, scale, fill
Writes stickers/png/<file>.png (transparent, 256 colours) and stickers/jpg/<file>.jpg (on white, for the print pages)."""
import sys, os, json
import numpy as np, cv2
from PIL import Image
import imagequant, oxipng, io
from concurrent.futures import ThreadPoolExecutor
HERE = os.environ.get('KIT') or os.path.dirname(os.path.abspath(__file__)); src, out = sys.argv[1], os.environ.get('OUT', HERE + '/stickers'); SIZE = int(sys.argv[2]) if len(sys.argv) > 2 else 480
L = json.load(open(HERE + '/stickers/list.json')); os.makedirs(out + '/png', exist_ok=True); os.makedirs(out + '/jpg', exist_ok=True)
DI, NC = float(os.environ.get('DI', .6)), int(os.environ.get('NC', 192))
def one(o):
    S = round(SIZE * o.get('scale', 1)); im = Image.open(f"{src}/{o['src']}.png").convert('RGBA')
    if o.get('crop'): l, t, r, b = o['crop']; im = im.crop((int(l * im.width), int(t * im.height), int(r * im.width), int(b * im.height)))
    A = np.asarray(im).astype('f4'); a = A[..., 3] / 255
    # small loose bits go; 'keep' says how many big pieces stay
    n, lab, st, _ = cv2.connectedComponentsWithStats((a > .35).astype('u1'), 8); area = st[1:, 4] if n > 1 else np.array([0]); order = np.argsort(-area); mx = area.max(); ok = [i + 1 for j, i in enumerate(order) if (j < o['keep'] if o.get('keep') else area[i] > mx * .06)]
    near = cv2.dilate(np.isin(lab, ok).astype('u1'), np.ones((25, 25))) if n > 1 else np.ones_like(lab); a = np.clip((a * near - .12) / .76, 0, 1)
    if o.get('fill'):  # a mirror has glass in the hole
        cs, _ = cv2.findContours((a > .5).astype('u1'), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); a = np.maximum(a, cv2.drawContours(np.zeros(a.shape, 'u1'), cs, -1, 1, -1).astype('f4'))
    if not (a > .5).any(): print('EMPTY', o['file'], o['src'], A[..., 3].max()); return o['file'], None
    ys, xs = np.where(a > .5); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1; f = (S - 44) / max(y1 - y0, x1 - x0)
    w, h = max(1, round((x1 - x0) * f)), max(1, round((y1 - y0) * f)); P = 22
    pre = A[y0:y1, x0:x1, :3] * a[y0:y1, x0:x1, None]; interp = cv2.INTER_AREA if f < 1 else cv2.INTER_CUBIC
    pre = cv2.copyMakeBorder(cv2.resize(pre, (w, h), interpolation=interp), P, P, P, P, cv2.BORDER_CONSTANT); m = cv2.copyMakeBorder(cv2.resize(a[y0:y1, x0:x1], (w, h), interpolation=interp), P, P, P, P, cv2.BORDER_CONSTANT).clip(0, 1)
    hard = (m > .45).astype('u1')
    # fill the holes between parts, round the outline, then grow it: that is the white paper
    hard = cv2.morphologyEx(cv2.copyMakeBorder(hard, 40, 40, 40, 40, cv2.BORDER_CONSTANT), cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (27, 27)))[40:-40, 40:-40]
    d = cv2.distanceTransform(1 - hard, cv2.DIST_L2, 5); d = cv2.GaussianBlur(d, (0, 0), 3.2); paper = np.clip(14.5 - d, 0, 1); line = np.clip(16 - d, 0, 1)
    # small holes in the paper are closed: nobody cuts them out
    n, lab, st, _ = cv2.connectedComponentsWithStats((line < .5).astype('u1'), 4)
    for i in range(1, n):
        if st[i, 4] < 1600 and st[i, 0] > 0 and st[i, 1] > 0: z = cv2.dilate((lab == i).astype('u1'), np.ones((7, 7))) > 0; paper[z] = 1; line[z] = 1
    rgb = np.full(pre.shape, (189, 179, 166), 'f4') * (1 - paper[..., None]) + 255 * paper[..., None]; rgb = rgb * (1 - m[..., None]) + pre.clip(0, 255)
    rgba = np.dstack([rgb.clip(0, 255), line * 255]).astype('u1'); s = Image.fromarray(rgba); s = s.crop(s.getchannel('A').getbbox())
    q = io.BytesIO(); imagequant.quantize_pil_image(s, dithering_level=DI, max_colors=NC, min_quality=0, max_quality=100).save(q, 'PNG'); open(f"{out}/png/{o['file']}.png", 'wb').write(oxipng.optimize_from_memory(q.getvalue(), level=4))
    w = Image.new('RGB', s.size, 'white'); w.paste(s, (0, 0), s); w.save(f"{out}/jpg/{o['file']}.jpg", quality=86, optimize=True, subsampling=0)
    return o['file'], s.size
with ThreadPoolExecutor(3) as T: R = list(T.map(one, L))
z = lambda d: sum(os.path.getsize(f'{out}/{d}/{n}.{d}') for n, _ in R) / 1e6
R = [r for r in R if r[1]]; print(len(R), 'stickers', f"png {z('png'):.1f} MB, jpg {z('jpg'):.1f} MB")
