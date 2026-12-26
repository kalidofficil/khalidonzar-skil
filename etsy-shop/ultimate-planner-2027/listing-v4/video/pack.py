# EXR plates -> half-float blobs the browser can load (5 light groups per plate, alpha in A).
#   python pack.py <plates-dir> [names...]
import sys, os, json, glob, numpy as np, OpenEXR
D = sys.argv[1]; names = sys.argv[2:] or [os.path.basename(f)[:-4] for f in glob.glob(D + '/*.exr') if not os.path.basename(f).startswith('_') and not f.endswith('_m.exr')]
G = ('room', 'sun', 'candle', 'screen', 'lamp'); mf = D + '/pack.json'; M = json.load(open(mf)) if os.path.exists(mf) else {}
meta = json.load(open(D + '/meta.json'))
for n in names:
    with OpenEXR.File(f'{D}/{n}.exr', separate_channels=True) as f:
        ch = {k: v.pixels for q in f.parts for k, v in q.channels.items()}; al = ch['alpha.V']; h, w = al.shape; out = np.empty((5, h, w, 4), 'f2')
        for i, g in enumerate(G):
            for j, c in enumerate('RGB'): out[i, ..., j] = np.clip(ch[f'{g}.{c}'], 0, 200)
            out[i, ..., 3] = al
    mask = None
    if n.startswith('t_'):   # the shape of the letters goes into alpha, so film.js can colour them
        with OpenEXR.File(f'{D}/{n}_m.exr', separate_channels=True) as f: mask = {k: v.pixels for q in f.parts for k, v in q.channels.items()}['alpha.V']
    # premultiplied colour is spread outwards, so edges never pick up black when the camera moves
    a = out[0, ..., 3].astype('f4')
    if a.min() < .5:
        a = np.where(a < .02, 0, a); rgb = out[..., :3].astype('f4'); k = a.copy(); 
        for _ in range(10):
            s = np.zeros_like(rgb); t = np.zeros_like(k)
            for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0), (1, 1), (-1, -1), (1, -1), (-1, 1)): s += np.roll(rgb, (dy, dx), (1, 2)); t += np.roll(k, (dy, dx), (0, 1))
            m = (k < .98); rgb = np.where(m[None, ..., None], rgb + s * (1 - k)[None, ..., None], rgb); k = np.where(m, k + t * (1 - k), k)
        out[..., :3] = np.clip(rgb / np.maximum(k, 1e-4)[None, ..., None], 0, 200)
    if mask is not None: out[..., 3] = np.clip(mask, 0, 1)
    out[:, ::-1].tofile(f'{D}/{n}.bin'); M[n] = {'w': w, 'h': h, 'box': meta['plates'][n]}; print(n, w, h)
json.dump(M, open(mf, 'w'))
