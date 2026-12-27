#!/usr/bin/env python3
"""Cut-out (transparent PNG) -> die-cut sticker with a white border and a thin cutting line.
python3 photo_stickers.py <cut-dir> <out-dir> <list.json>   list: {"id": {"name": "gold-watch", "crop": [l,t,r,b] in 0..1, "keep": 1}}
Writes <out>/png/<name>.png (transparent, 256 colours) and <out>/jpg/<name>.jpg (on white, for the print pages)."""
import sys, os, json
import numpy as np, cv2
from PIL import Image
import imagequant
from concurrent.futures import ThreadPoolExecutor
src, out, lst = sys.argv[1:4]; SIZE = int(sys.argv[4]) if len(sys.argv) > 4 else 520
L = json.load(open(lst)); os.makedirs(out + '/png', exist_ok=True); os.makedirs(out + '/jpg', exist_ok=True)
def one(k):
    o = L[k]; im = Image.open(f'{src}/{k}.png').convert('RGBA')
    if o.get('crop'): l, t, r, b = o['crop']; im = im.crop((int(l * im.width), int(t * im.height), int(r * im.width), int(b * im.height)))
    A = np.asarray(im).astype('f4'); a = A[..., 3] / 255
    # small loose bits go; 'keep' says how many big pieces stay
    n, lab, st, _ = cv2.connectedComponentsWithStats((a > .35).astype('u1'), 8); area = st[1:, 4] if n > 1 else np.array([0]); order = np.argsort(-area); mx = area.max(); ok = [i + 1 for j, i in enumerate(order) if (j < o['keep'] if o.get('keep') else area[i] > mx * .06)]
    near = cv2.dilate(np.isin(lab, ok).astype('u1'), np.ones((25, 25))) if n > 1 else np.ones_like(lab); a = np.clip((a * near - .12) / .76, 0, 1)
    ys, xs = np.where(a > .5); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1; f = (SIZE - 44) / max(y1 - y0, x1 - x0)
    if o.get('scale'): f *= o['scale']
    w, h = max(1, round((x1 - x0) * f)), max(1, round((y1 - y0) * f)); P = 22
    pre = A[y0:y1, x0:x1, :3] * a[y0:y1, x0:x1, None]; interp = cv2.INTER_AREA if f < 1 else cv2.INTER_CUBIC
    pre = cv2.copyMakeBorder(cv2.resize(pre, (w, h), interpolation=interp), P, P, P, P, cv2.BORDER_CONSTANT); m = cv2.copyMakeBorder(cv2.resize(a[y0:y1, x0:x1], (w, h), interpolation=interp), P, P, P, P, cv2.BORDER_CONSTANT).clip(0, 1)
    hard = (m > .45).astype('u1')
    # fill the holes between parts, round the outline, then grow it: that is the white paper
    hard = cv2.morphologyEx(cv2.copyMakeBorder(hard, 40, 40, 40, 40, cv2.BORDER_CONSTANT), cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (27, 27)))[40:-40, 40:-40]
    d = cv2.distanceTransform(1 - hard, cv2.DIST_L2, 5); d = cv2.GaussianBlur(d, (0, 0), 3.2); paper = np.clip(14.5 - d, 0, 1); line = np.clip(16 - d, 0, 1)
    rgb = np.full(pre.shape, (189, 179, 166), 'f4') * (1 - paper[..., None]) + 255 * paper[..., None]; rgb = rgb * (1 - m[..., None]) + pre.clip(0, 255)
    rgba = np.dstack([rgb.clip(0, 255), line * 255]).astype('u1'); s = Image.fromarray(rgba); s = s.crop(s.getchannel('A').getbbox())
    imagequant.quantize_pil_image(s, dithering_level=.9, max_colors=256, min_quality=0, max_quality=90).save(f"{out}/png/{o['name']}.png", optimize=True)
    w = Image.new('RGB', s.size, 'white'); w.paste(s, (0, 0), s); w.save(f"{out}/jpg/{o['name']}.jpg", quality=86, optimize=True, subsampling=0)
    return o['name'], s.size
with ThreadPoolExecutor(3) as T: R = list(T.map(one, L))
z = lambda d: sum(os.path.getsize(f'{out}/{d}/{n}.{d}') for n, _ in R) / 1e6
print(len(R), 'stickers', f"png {z('png'):.1f} MB, jpg {z('jpg'):.1f} MB")
