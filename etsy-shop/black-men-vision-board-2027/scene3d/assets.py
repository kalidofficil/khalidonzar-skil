# Collects what the rooms need. python assets.py <assets> <previews-dir> <boards-dir> <fonts-ttf-dir>
import sys, os, glob, json, shutil, re
from PIL import Image
A, PV, BD, TT = sys.argv[1:5]; H = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); [os.makedirs(f'{A}/{d}', exist_ok=True) for d in ('p', 'c', 'ph', 's')]
for f in glob.glob(f'{PV}/*.jpg'): shutil.copy(f, f'{A}/p/')
for f in glob.glob(f'{H}/stickers/png/*.png'): shutil.copy(f, f'{A}/c/')
for i in range(4): shutil.copy(f'{BD}/b{i}.jpg', A)
b = Image.open(f'{A}/b3.jpg'); w, h = b.size
for i in range(6): c, r = i % 3, i // 3; b.crop((w * c // 3, h * r // 2, w * (c + 1) // 3, h * (r + 1) // 2)).save(f'{A}/b3s{i}.jpg', quality=92)
ids = []
for f in sorted(glob.glob(f'{H}/dist/img/*.jpg')):
    n = os.path.basename(f)
    if re.fullmatch(r'(\d\d-\d|L\d\d-\d|H\d\d)\.jpg', n): ids.append(n[:-4]); shutil.copy(f, f'{A}/ph/{n}')
    if n.startswith('s-'): shutil.copy(f, f'{A}/s/{n[2:]}')
lux = [i for i in ids if i[0] in 'LH']; life = [i for i in ids if i[0] not in 'LH']
# the first thing you see are the 13 pictures of the thumbnail, then luxury and life mixed
first = 'H01 L01-1 L05-1 H02 H04 L12-1 L13-1 H11 H06 H08 L21-4 L20-4 L06-2 L01-3 L21-3 L16-1 L07-3 L18-2 L13-3 H03 L10-2 L12-2 H09 L14-4'.split(); first = [i for i in first if i in ids]
rest = [i for i in lux if i not in first]; rest = [rest[i * 37 % len(rest)] for i in range(len(rest))]; lf = [life[i * 55 % len(life)] for i in range(len(life))]; mix = []
while rest or lf: mix += rest[:2] + lf[:3]; rest, lf = rest[2:], lf[3:]
allp = first + mix; assert len(allp) == len(set(allp)) == len(ids); print(len(ids), 'pictures', len(lux), 'luxury'); json.dump(allp, open(f'{A}/all.json', 'w'))
for s, d in (('alfa-slab-one-latin-400-normal', 'alfa'), ('big-shoulders-display-latin-800-normal', 'big'), ('zilla-slab-latin-700-normal', 'zil')):
    g = glob.glob(f'{TT}/{s}.ttf') or glob.glob(f'{TT}/{s[:9]}*.ttf'); shutil.copy(g[0], f'{A}/{d}.ttf')
