"""Cut the 5 Nano Banana cover grids (grid1.png ... grid5.png) into one art tile per book.

usage: python3 split_grids.py <dir with gridN.png> <out dir for art/NN.png>
NN = book index in build_tracker.BOOKS (zero-padded), the key make_shots.py uses.
The white gutters are found by scanning for near-white rows/columns; equal thirds are the fallback.
Book 45 (Persuasion, Collector's Edition) reuses book 12's art with a hue shift.
"""
import sys
from pathlib import Path
from PIL import Image, ImageOps
import numpy as np

# grid tile order (read left to right, top to bottom) -> book index
ORDER = list(range(0, 36)) + [36, 37, 38, 39, 40, 41, 43, 42, 44]


def cuts(profile, n=3):
    """Return n (start, end) spans of non-gutter content along one axis."""
    L = len(profile)
    white = profile > 0.93
    spans, s = [], None
    for i, w in enumerate(white):
        if not w and s is None:
            s = i
        if w and s is not None:
            if i - s > L * 0.08:
                spans.append((s, i))
            s = None
    if s is not None and L - s > L * 0.08:
        spans.append((s, L))
    if len(spans) == n:
        return spans
    step = L / n
    pad = int(L * 0.006)
    return [(int(k * step) + pad, int((k + 1) * step) - pad) for k in range(n)]


def to_23(im):
    w, h = im.size
    if w / h > 2 / 3:
        nw = int(h * 2 / 3)
        im = im.crop(((w - nw) // 2, 0, (w - nw) // 2 + nw, h))
    else:
        nh = int(w * 3 / 2)
        im = im.crop((0, (h - nh) // 2, w, (h - nh) // 2 + nh))
    return im.resize((480, 720), Image.LANCZOS)


def main(src, out):
    src, out = Path(src), Path(out)
    out.mkdir(parents=True, exist_ok=True)
    k = 0
    for g in range(1, 6):
        f = src / f'grid{g}.png'
        if not f.exists():
            f = src / f'grid{g}.jpg'
        im = Image.open(f).convert('RGB')
        a = np.asarray(im).astype(float) / 255
        lum = a.min(axis=2)                       # white gutter = all channels high
        cols = cuts(np.median(lum, axis=0))
        rows = cuts(np.median(lum, axis=1))
        print(f.name, im.size, 'cols', cols, 'rows', rows)
        for (y0, y1) in rows:
            for (x0, x1) in cols:
                inset = int((x1 - x0) * 0.035)
                tile = im.crop((x0 + inset, y0 + inset, x1 - inset, y1 - inset))
                to_23(tile).save(out / f'{ORDER[k]:02d}.jpg', quality=92)
                k += 1
    # 45 = Persuasion Collector's Edition: book 12's art, shifted hue
    base = Image.open(out / '12.jpg').convert('RGB')
    h, s, v = base.convert('HSV').split()
    h = h.point(lambda x: (x + 40) % 256)
    Image.merge('HSV', (h, s, v)).convert('RGB').save(out / '45.jpg', quality=92)
    print('tiles', k + 1)


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
