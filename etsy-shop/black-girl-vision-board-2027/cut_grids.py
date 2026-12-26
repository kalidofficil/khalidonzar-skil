#!/usr/bin/env python3
"""Cut a 3x3 contact sheet into single pictures. Finds the white gutters; falls back to equal thirds.
python3 cut_grids.py <sheet.jpg> <out-dir> <name> [--cols 3 --rows 3]"""
import argparse, os
import numpy as np
from PIL import Image
def bands(white, n, size):
    """white: share of near-white pixels per line. Returns n (start, end) cells."""
    g = white > .97
    a = 0
    while a < size * .06 and g[a]: a += 1
    b = size
    while b > size * .94 and g[b - 1]: b -= 1
    cuts, found = [], 0
    for k in range(1, n):
        c = a + (b - a) * k / n; lo, hi = int(c - size * .06), int(c + size * .06)
        idx = [i for i in range(lo, hi) if g[i]]
        if idx:
            mid = min(idx, key=lambda i: abs(i - c)); s = e = mid
            while g[s - 1]: s -= 1
            while g[e + 1]: e += 1
            cuts.append((s, e + 1)); found += 1
        else: cuts.append((int(c), int(c)))
    st = [a] + [e for _, e in cuts]; en = [s for s, _ in cuts] + [b]
    return list(zip(st, en)), found
def cut(path, cols=3, rows=3, inset=.006):
    im = Image.open(path).convert('RGB'); a = np.asarray(im); w = (a.min(axis=2) > 236)
    xs, fx = bands(w.mean(axis=0), cols, im.width); ys, fy = bands(w.mean(axis=1), rows, im.height)
    d = max(2, round(im.width * inset / cols))
    return [im.crop((x0 + d, y0 + d, x1 - d, y1 - d)) for y0, y1 in ys for x0, x1 in xs], fx == cols - 1 and fy == rows - 1
if __name__ == '__main__':
    p = argparse.ArgumentParser(); p.add_argument('sheet'); p.add_argument('out'); p.add_argument('name'); p.add_argument('--cols', type=int, default=3); p.add_argument('--rows', type=int, default=3)
    q = p.parse_args(); os.makedirs(q.out, exist_ok=True); c, ok = cut(q.sheet, q.cols, q.rows)
    for i, m in enumerate(c, 1): m.save(f'{q.out}/{q.name}-{i}.jpg', quality=95)
    s = sorted({m.size for m in c}); print(len(c), 'pictures', s[0], 'to', s[-1], '' if ok else 'CHECK BY EYE: gutters not found')
