"""Luxury pictures into photos/. python3 -B install-luxury.py <folder with the enlarged L01-1.jpg ...> <folder with H01.jpg ...>"""
import sys, glob, os
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); big, cut = sys.argv[1:3]
def one(a):
    f, w = a; o = f'{H}/photos/{os.path.basename(f)}'
    if os.path.exists(o): return
    m = Image.open(f).convert('RGB'); m.thumbnail((w, 9999), Image.LANCZOS); m.save(o, quality=86, optimize=True)
L = [(f, 1320) for f in glob.glob(big + '/L??-?.jpg')] + [(f, 2100 if f[-7:-4] in ('H03', 'H04') else 1752) for f in glob.glob(cut + '/H??.jpg')]
with ThreadPoolExecutor(2) as T: list(T.map(one, L))
print(len(glob.glob(H + '/photos/[LH]*.jpg')))
