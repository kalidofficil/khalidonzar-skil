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
# The four-picture pages: S = 7.3 x 4.6 wide, 3.6 x 4.7 upright, 3.6 x 2.3 landscape. N = 7.3 x 5.3, 2.36 x 3.95. M = 4.5 and 2.7 in columns. U = 3.6 x 4.6.
Q = lambda f, shape, px, l=0, top=0, w=None: (f'c3/{f}', l, top, 1 if w is None else l + w, shape, px)
S1 = lambda f, top: Q(f, WIDE, 2044, 0, top)
S2 = lambda f, l: Q(f, PAIR, 1010, l, 0, .557)
S3 = lambda f, top: Q(f, 3.6 / 2.3, 1010, 0, top)
N3 = lambda f, l: Q(f, 2.36 / 3.95, 680, l, 0, .435)
U4 = lambda f, l: Q(f, 3.6 / 4.6, 1010, l, 0, .569)
C.update({
 '01-7': S1('01Q-2', .03), '01-8': S2('01Q-3', .2), '01-6': S3('01Q-1', .09), '01-9': S3('01Q-4', .11),
 '02-7': S1('02Q-2', .13), '02-9': S2('02Q-4', .215), '02-6': S3('02Q-1', .06), '02-8': S3('02Q-3', .125),
 '04-6': U4('04Q-1', .17), '04-7': U4('04Q-2', .21), '04-8': U4('04Q-3', .2), '04-9': U4('04Q-4', .285),
 '05-9': Q('05Q-4', None, 2044), '05-8': N3('05Q-3', .295), '05-6': N3('05Q-1', .33), '05-7': N3('05Q-2', .22),
 '07-7': Q('07Q-2', .968, 1260, .02, 0, .978), '07-9': Q('07Q-4', .968, 1260, .02, 0, .978), '07-6': Q('07Q-1', .58, 756, .195, 0, .585), '07-8': Q('07Q-3', .58, 756, .225, 0, .585),
 '08-6': S1('08Q-1', .13), '08-7': S2('08Q-2', .19), '08-8': S3('08Q-3', .05), '08-9': S3('08Q-4', .11),
 '09-6': Q('09Q-1', 3.6 / 4.6, 1010, 0, .13), '09-7': Q('09Q-2', 3.6 / 4.6, 1010, 0, .15), '09-8': Q('09Q-3', 3.6 / 4.6, 1010, 0, .15), '09-9': Q('09Q-4', 3.6 / 4.6, 1010, 0, .12),
 '10-9': S1('10Q-4', .08), '10-6': S2('10Q-1', .27), '10-7': S3('10Q-2', .08), '10-8': S3('10Q-3', .04),
 '11-6': S1('11Q-1', .05), '11-9': S2('11Q-4', .225), '11-7': S3('11Q-2', .04), '11-8': S3('11Q-3', 0),
 '12-9': Q('12Q-4', 4.5 / 3.4, 1260, .04, 0, .96), '12-8': Q('12Q-3', 4.5 / 5.9, 1260, .224, 0, .552), '12-6': Q('12Q-1', .587, 756, .3, 0, .427), '12-7': Q('12Q-2', .587, 756, .345, 0, .427),
})
# full page pictures and two doors, already cropped upright (bc/)
for r in ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12']: C[f'{r}-2'] = ('bc/07-2a' if r == '07' else f'bc/{r}-2', 0, 0, 1, None, 1900)
# the doors: 3:4, left edge as a share of the picture (1314 of 2336 px wide)
for k, (f, l) in {'00-1': ('a2', 130), '01-1': ('c1', 183), '02-1': ('d1', 137), '03-1': ('e1', 137), '04-1': ('f2', 88), '05-1': ('g1', 140), '06-1': ('h1', 142), '08-1': ('i1', 100), '09-1': ('j2', 138), '11-1': ('k2', 92), '12-1': ('l1', 118)}.items(): C[k] = (f'w1/{f}', l / 637, 0, min(1, l / 637 + .5625), .75, 1314)
C['00-2'] = ('w1/b1', 0, 0, 1, None, 2200)
C['07-1'], C['10-1'] = ('bc/07-1', 0, 0, 1, None, 1314), ('bc/10-1', 0, 0, 1, None, 1314)
for r in ['03', '04', '05', '08', '09', '10', '11', '12']:
    for n in range(1, 10): C[f'{r}-{n + 9}'] = (f'c3/{r}D-{n}', 0, 0, 1, None, 1010)
for n, v in enumerate(['b', 'a', 'b', 'a', 'a', 'b', 'a', 'b', 'b'], 1): C[f'01-{n + 9}'] = (f'c2/01D{v}-{n}', 0, 0, 1, None, 1010)
for n in range(1, 10): C[f'02-{n + 9}'] = (f'c2/02D-{n}', 0, 0, 1, None, 1010)
# the last eight sheets, and two single pictures that replace smaller ones (07-4, 07-9)
C.update({
 '01-4': P('c3/01P-1', .1), '01-5': P('c3/01P-2', .085), '02-4': P('c3/02P-1', .14), '02-5': P('c3/02P-2', .13), '06-3': W('w4/12', .1), '06-4': P('c3/06P-1', .07), '06-5': P('c3/06P-2', .02),
 '03-7': S1('03Q-2', .11), '03-8': S2('03Q-3', .215), '03-6': S3('03Q-1', .1), '03-9': S3('03Q-4', .1),
 '06-7': Q('06Q-2', .968, 1260, .2, 0, .705), '06-6': Q('06Q-1', .968, 1260, .155, 0, .705), '06-9': Q('06Q-4', .58, 756, .578, 0, .422), '06-8': Q('06Q-3', .58, 756, .29, 0, .422),
 '07-4': ('w4/01', .21, 0, .7845, PAIR, 1040), '07-9': ('w4/06', .11, 0, .836, .968, 1260),
})
for r in ['06', '07']:
    for n in range(1, 10): C[f'{r}-{n + 9}'] = (f'c3/{r}D-{n}', 0, 0, 1, None, 1010)
if __name__ == '__main__':
    src, only = sys.argv[1], set(sys.argv[2:]); total = 0
    for k, (f, l, t, r, shape, px) in C.items():
        if only and k not in only: continue
        big = f"{src}/{'big' if f[1] == '2' else 'big3'}/{os.path.basename(f)}.jpg"; m = Image.open(big if f[0] != 'w' and os.path.exists(big) else f'{src}/{f}.jpg').convert('RGB')
        w = (r - l) * m.width; h = w / shape if shape else m.height; y = min(t * m.height, m.height - h)
        if y < -1: raise SystemExit(f'{k}: the crop is higher than the picture')
        m = m.crop((round(l * m.width), round(max(y, 0)), round(r * m.width), round(max(y, 0) + h)))
        if m.width > px: m = m.resize((px, round(px * m.height / m.width)), Image.LANCZOS)
        o = f'{HERE}/photos/{k}.jpg'; m.save(o, quality=74, optimize=True, progressive=True); total += os.path.getsize(o)
    print(len(set(only) or C), 'pictures', round(total / 1e6, 1), 'MB')
