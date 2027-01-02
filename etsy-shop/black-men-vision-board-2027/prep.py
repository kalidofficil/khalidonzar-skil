"""Print copies of the pictures at 300 dpi for their size on the page, so that every PDF stays under Etsy's 20 MB. python3 -B prep.py  ->  dist/img/<id>.jpg (3.6 in wide), l-<id>.jpg (7.4 in wide) and s-<id>.jpg (small copies)"""
import os, glob
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); O = H + '/dist/img'; os.makedirs(O, exist_ok=True)
def one(f):
    n = os.path.basename(f); im = Image.open(f).convert('RGB')
    for pre, w, q in (('', 1090, 78), ('l-', 1752, 80), ('s-', 560 if n[0].isdigit() else 400, 72)):
        o = f'{O}/{pre}{n}'
        if not os.path.exists(o) or os.path.getmtime(o) < os.path.getmtime(f): m = im.copy(); m.thumbnail((w, 9999), Image.LANCZOS); m.save(o, quality=q, optimize=True, progressive=False)
with ThreadPoolExecutor(3) as T: list(T.map(one, sorted(glob.glob(H + '/photos/*.jpg'))))
print(len(os.listdir(O)))
