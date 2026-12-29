"""Our own watercolors (../../book-tracker-dark-premium/covers-ai/art) in new, brighter colors:  python3 grade.py <tmp>"""
import os, sys, numpy as np
from PIL import Image, ImageOps
H = os.path.dirname(os.path.abspath(__file__)); A = H + '/../../book-tracker-dark-premium/covers-ai/art'; h = lambda s: [int(s[i:i + 2], 16) for i in (0, 2, 4)]
# number: (colors from dark to light, how much of them, top fade, bottom fade)
G = {7: ('2a0a4a c2185b ff7a3c ffe08a', .8, 0, .9), 14: ('04303a 0b8a8f 4fd1c5 fff0b8', .72, 0, .5), 15: ('2b0a52 8a2be2 ff5fa2 ffd9a0', .78, .9, .5), 18: ('10243a a02c6a f58fb0 fff0d8', .55, 0, 0), 20: ('1a1066 5b3df5 ff6fb5 ffe3f0', .78, .9, .6), 21: ('3c0a5a a3216b ff8f5c fff0c0', .72, 0, 0), 22: ('5a0010 d3122e ff6b6b fff1ea', .85, .95, .7), 23: ('0b3d5c 1b9aa0 8fe0b8 fff3cc', .62, 0, 0), 27: ('4a1a5c d1495b ffa53c ffe99a', .7, 0, .6), 29: ('052a6b 0f7fe0 4fd6f0 ffffff', .8, .85, .7), 32: ('2f6b3a 6fbf5a ffa3c4 fff3f0', .6, 0, 0), 33: ('4a1408 c8401a ffa02e ffeeb8', .72, 0, .6), 34: ('021a14 0b6b45 7bd13a f3ffb0', .85, .85, .6), 35: ('0c5c4a 3fa34d ffd23f fff9dc', .62, 0, 0), 41: ('120a4a 2b3fd6 21b6d6 ffe98a', .8, .8, .7)}
for i, (c, k, t, b) in G.items():
    m = Image.open(f'{A}/{i:02d}.jpg').convert('RGB'); L = np.asarray(ImageOps.autocontrast(m.convert('L'), 1), float) / 255; S = np.array([h(x) for x in c.split()], float); x = np.linspace(0, 1, len(S)); T = np.stack([np.interp(L, x, S[:, j]) for j in range(3)], -1); o = np.asarray(ImageOps.autocontrast(m, 1), float); r = o * (1 - k) + T * k; y = np.linspace(0, 1, r.shape[0])[:, None, None]; d = S[0]
    a = np.clip(1 - y / .42, 0, 1) * t; r = r * (1 - a) + d * a; a = np.clip((y - (.45 if i == 7 else .74)) / .3, 0, 1) * b; r = r * (1 - a) + d * a
    Image.fromarray(r.clip(0, 255).astype('uint8')).save(f'{sys.argv[1]}/{i:02d}.jpg', quality=95)
