"""Packs stickers close together without overlap, so that the 3D scene looks like a full table.
python3 pack.py <png-dir,png-dir> <out.json> <width> <height> <top-margin> <names.json>   names.json: [[file, size in units], ...], biggest first"""
import sys, json, os, random
import numpy as np, cv2
from PIL import Image
dirs, out, W, H, top, names = sys.argv[1].split(','), sys.argv[2], *map(float, sys.argv[3:6]), sys.argv[6]; U = 42; rnd = random.Random(7)
free = np.zeros((int(H * U), int(W * U)), 'f4'); free[:int(top * U)] = 1; res = []
yy, xx = np.mgrid[0:free.shape[0], 0:free.shape[1]]
for n, size in json.load(open(names)):
    f = next(os.path.join(d, n + '.png') for d in dirs if os.path.exists(os.path.join(d, n + '.png'))); im = Image.open(f).convert('RGBA'); k = size * U / max(im.size); w = size * im.width / max(im.size); best = None
    for t in range(3):
        r = rnd.uniform(-13, 13); a = np.asarray(im.resize((max(3, round(im.width * k)), max(3, round(im.height * k)))).rotate(r, expand=True).getchannel('A')).astype('f4') / 255; m = cv2.copyMakeBorder((a > .4).astype('f4'), 2, 2, 2, 2, cv2.BORDER_CONSTANT); m = cv2.dilate(m, np.ones((3, 3)))
        if m.shape[0] >= free.shape[0] or m.shape[1] >= free.shape[1]: continue
        hit = cv2.matchTemplate(free, m, cv2.TM_CCORR); ok = hit < 1.5
        if not ok.any(): continue
        # as close as possible to what lies there already, corners and edges first
        near = cv2.matchTemplate(cv2.GaussianBlur(np.pad(free, 12, constant_values=1), (0, 0), 7)[12:-12, 12:-12], m, cv2.TM_CCORR) / m.sum(); near = np.where(ok, near + np.random.RandomState(t).rand(*ok.shape) * .004, -1); y, x = np.unravel_index(near.argmax(), near.shape)
        if best is None or near[y, x] > best[0]: best = (near[y, x], x, y, m, r)
    if best is None: continue
    _, x, y, m, r = best; free[y:y + m.shape[0], x:x + m.shape[1]] = np.maximum(free[y:y + m.shape[0], x:x + m.shape[1]], m)
    res.append([n, round((x + m.shape[1] / 2) / U - W / 2, 3), round(H / 2 - (y + m.shape[0] / 2) / U, 3), round(w, 3), round(r, 1)])
json.dump(res, open(out, 'w')); print(len(res), 'placed,', f'{free[int(top * U):].mean():.0%} covered')
