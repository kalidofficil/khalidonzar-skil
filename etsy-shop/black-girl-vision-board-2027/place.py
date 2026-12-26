#!/usr/bin/env python3
"""Crop the chosen Higgsfield pictures to the shape of their page and save them in photos/ at about 280 dpi.
python3 place.py <folder with waves/ and cells/> [ids...]   waves: w1/ w2/ w3/, cells: c2/ c3/ (made by cut_grids.py)"""
import sys, os
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
# id: (source, left, top, right) as shares of the source. The height follows from the shape.
WIDE, PAIR = 7.3 / 4.6, 3.6 / 4.7
W = lambda f, top: (f, 0, top, 1, WIDE, 2044)
P = lambda f, top, l=0, r=1: (f, l, top, r, PAIR, 1040)
C = {
 '01-3': W('w2/01', .05), '02-3': W('w2/05', .03), '03-3': W('w2/07', .13), '04-3': W('w2/09', .1), '05-3': W('w2/12', .16), '07-3': W('w2/14', .05),
 '08-3': W('w2/16', .07), '09-3': W('w2/18', .11), '10-3': W('w2/20', .06), '11-3': W('w2/22', .13), '12-3': W('w2/24', .14),
 '03-4': P('c2/03P-1', .14), '03-5': P('c2/03P-2', .1), '04-4': P('c2/04Pb-1', .03), '04-5': P('c2/04Pa-2', .08), '05-4': P('c2/05P-1', .04), '05-5': P('c2/05P-2', .05),
 '07-4': P('c2/07P-1', .11), '07-5': P('c2/07P-2', .08), '08-4': P('c2/08P-1', 0, .095, .897), '08-5': P('c2/08P-2', .07), '09-4': P('c2/09P-1', .1), '09-5': P('c2/09P-2', 0),
 '10-4': P('c2/10P-1', .126, 0, .79), '10-5': P('c2/10P-2', .1), '11-4': P('c2/11P-1', .09), '11-5': P('c2/11P-2', .1), '12-4': P('c2/12P-1', .12), '12-5': P('c2/12P-2', .06),
}
for n, v in enumerate(['b', 'a', 'b', 'a', 'a', 'b', 'a', 'b', 'b'], 1): C[f'01-{n + 9}'] = (f'c2/01D{v}-{n}', 0, 0, 1, None, 1010)
for n in range(1, 10): C[f'02-{n + 9}'] = (f'c2/02D-{n}', 0, 0, 1, None, 1010)
if __name__ == '__main__':
    src, only = sys.argv[1], set(sys.argv[2:]); total = 0
    for k, (f, l, t, r, shape, px) in C.items():
        if only and k not in only: continue
        big = f'{src}/big/{os.path.basename(f)}.jpg'; m = Image.open(big if f[0] == 'c' and os.path.exists(big) else f'{src}/{f}.jpg').convert('RGB')
        w = (r - l) * m.width; h = w / shape if shape else m.height; y = min(t * m.height, m.height - h)
        if y < -1: raise SystemExit(f'{k}: the crop is higher than the picture')
        m = m.crop((round(l * m.width), round(max(y, 0)), round(r * m.width), round(max(y, 0) + h)))
        if m.width > px: m = m.resize((px, round(px * m.height / m.width)), Image.LANCZOS)
        o = f'{HERE}/photos/{k}.jpg'; m.save(o, quality=82, optimize=True); total += os.path.getsize(o)
    print(len(only or C), 'pictures', round(total / 1e6, 1), 'MB')
