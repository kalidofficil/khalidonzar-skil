"""Cut the Nano Banana sticker sheets (green #00FF00 background) into transparent PNG stickers.
usage: python3 cut_stickers.py <dir with sheetN.png> <out dir>"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage

NAMES = {
    1: 'cat-books tea candle moon glasses bookmark open-book plant bouquet mug bunny star-lamp',
    2: 'lamp bookcase armchair bow cookie shooting-star tulips snail cloud-moon balloon letter sparkles',
    3: 'mood-sun mood-rain mood-heart mood-ghost mood-sleepy mood-fire mood-cat mood-cup mood-starry',
    4: 'garland flower-corner moon-wreath babys-breath',
    5: 'badge-sun badge-rain badge-heart badge-ghost badge-moon badge-fire badge-cat badge-cup badge-smile',
}


def cut(f, names, out):
    a = np.asarray(Image.open(f).convert('RGB')).astype(int)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    green = (g - np.maximum(r, b)).clip(0, 255)
    alpha = (255 - (green - 40).clip(0, 120) * 255 / 120).clip(0, 255)
    # despill the soft edge
    g2 = np.where(green > 0, np.maximum(r, b), g)
    rgba = np.dstack([r, g2, b, alpha]).astype('uint8')
    solid = ndimage.binary_dilation(alpha > 128, iterations=18)    # merge little sparkles with their sticker
    lab, n = ndimage.label(solid)
    objs = [s for s in ndimage.find_objects(lab) if (s[0].stop - s[0].start) * (s[1].stop - s[1].start) > 120 * 120]
    cy = lambda s: (s[0].start + s[0].stop) / 2
    objs.sort(key=cy)
    rows, cur = [], [objs[0]]
    for s in objs[1:]:
        if cy(s) - cy(cur[-1]) > 150:
            rows.append(cur); cur = [s]
        else:
            cur.append(s)
    rows.append(cur)
    objs = [s for row in rows for s in sorted(row, key=lambda s: s[1].start)]
    assert len(objs) == len(names), (f, len(objs), len(names))
    for s, nm in zip(objs, names):
        im = Image.fromarray(rgba[s])
        im = im.crop(im.getchannel('A').point(lambda v: 255 if v > 10 else 0).getbbox())
        im.thumbnail((260, 260), Image.LANCZOS)
        im.save(out / f'{nm}.png')


src, out = Path(sys.argv[1]), Path(sys.argv[2])
out.mkdir(parents=True, exist_ok=True)
for k, names in NAMES.items():
    cut(src / f'sheet{k}.png', names.split(), out)
print(len(list(out.glob('*.png'))), 'stickers')
