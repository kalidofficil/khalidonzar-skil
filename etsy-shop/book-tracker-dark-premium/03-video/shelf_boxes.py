#!/usr/bin/env python3
"""Find every book spine and display cover in shots/m-shelves.png (the real screenshot), for the shelf-filling video."""
import json, os, sys
import numpy as np
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, '..', 'shots', 'm-shelves.png')
BG = np.array([24, 32, 74])
SPINES = ['FF9EC4', '8EC5FF', 'C3A8FF', 'FFE08F', '86E8C8', 'FFB49E', '9DAEFF', 'F5B0EA',
          'E86A9C', '5A9EEB', '9C79F0', 'E8BE4F', '4FC9A2', 'EE8466', '6C7FE8', 'D97ACB']
PAL = np.array([[int(h[i:i + 2], 16) for i in (0, 2, 4)] for h in SPINES])


def rows(a):
    """Shelf interiors: runs of the interior colour in a column at the far right."""
    col = a[:, a.shape[1] - 240]
    inside = np.abs(col - BG).sum(1) < 12
    out, y = [], 0
    while y < len(inside):
        if inside[y]:
            y0 = y
            while y < len(inside) and (inside[y] or (y - y0 > 5 and np.abs(col[y] - BG).sum() > 12 and not (np.abs(col[y] - [80, 88, 160]).sum() < 10))):
                y += 1
            if y - y0 > 250: out.append((y0, y))
        y += 1
    return out


def segments(mask_cols):
    segs, x = [], 0
    while x < len(mask_cols):
        if mask_cols[x]:
            x0 = x
            while x < len(mask_cols) and mask_cols[x]: x += 1
            segs.append((x0, x))
        x += 1
    return segs


def find(a):
    R = rows(a)
    books = []
    for ri, (y0, y1) in enumerate(R):
        bottom = y1 - 6
        sub = a[y0 + 100:bottom]
        nonbg = np.abs(sub - BG).sum(2) > 30
        if ri == 0:   # covers: rectangular image blocks with an aligned top
            colfrac = nonbg.mean(0)
            for x0, x1 in segments(colfrac > 0.45):
                if x1 - x0 < 120: continue
                blk = nonbg[:, x0:x1]
                tops = np.argmax(blk, 0)
                if np.std(tops) > 6: continue
                t = int(np.median(tops)) + y0 + 100
                books.append(dict(row=ri, kind='cover', x0=x0, x1=x1, y0=t, y1=bottom))
            continue
        # spines: columns whose pixels mostly match a spine colour
        d = np.abs(sub[:, :, None, :] - PAL[None, None]).sum(3).min(2) < 40
        frac = d.mean(0)
        cand = frac > 0.12
        # split a run where the dominant colour changes
        for x0, x1 in segments(cand):
            # dominant palette index per column
            idx = []
            for x in range(x0, x1):
                c = sub[:, x][d[:, x]]
                idx.append(int(np.argmin(np.abs(PAL - np.median(c, 0)).sum(1))) if len(c) else -1)
            s = x0
            for x in range(x0 + 1, x1 + 1):
                if x == x1 or idx[x - x0] != idx[x - 1 - x0]:
                    if x - s >= 20:
                        top = int(np.argmax(nonbg[:, s + (x - s) // 2])) + y0 + 100
                        books.append(dict(row=ri, kind='spine', x0=s, x1=x, y0=top, y1=bottom))
                    s = x
    # drop anything in the cover row whose top is not aligned with the covers (a sticker)
    cov = [b for b in books if b['kind'] == 'cover']
    if cov:
        t = sorted(b['y0'] for b in cov)[len(cov) // 2]
        books = [b for b in books if b['kind'] != 'cover' or abs(b['y0'] - t) < 12]
    return R, books


if __name__ == '__main__':
    im = Image.open(SRC).convert('RGB')
    a = np.asarray(im).astype(int)
    R, books = find(a)
    print('rows', R)
    from collections import Counter
    print(Counter((b['row'], b['kind']) for b in books))
    json.dump(dict(rows=R, books=books), open(os.path.join(HERE, 'shelf_boxes.json'), 'w'), indent=0)
    if len(sys.argv) > 1:
        dr = ImageDraw.Draw(im)
        for b in books: dr.rectangle([b['x0'], b['y0'], b['x1'] - 1, b['y1']], outline=(0, 255, 0), width=4)
        im.resize((im.width // 3, im.height // 3)).save(sys.argv[1])
