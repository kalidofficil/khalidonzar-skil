# EXR layers -> half-float files the browser can load. Light groups that give (almost) nothing to a layer are left out.
#   python pack.py <plates-dir> [names...]
import sys, os, json, glob, numpy as np, OpenEXR
D = sys.argv[1]; names = sys.argv[2:] or sorted(os.path.basename(f)[:-4] for f in glob.glob(D + '/*.exr')); mf = D + '/pack.json'; M = json.load(open(mf)) if os.path.exists(mf) else {}
G = ['amb', 'top', 'r1', 'r2', 'r3', 'r4', 'r5', 'r6']
def blur_out(rgb, a, n=10):
    """Colour spreads a little past the edge of a thing, so its outline never picks up black."""
    k = np.where(a < .02, 0, a).astype('f4'); rgb = rgb.astype('f4')
    for _ in range(n):
        s = np.zeros_like(rgb); t = np.zeros_like(k)
        for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0), (1, 1), (-1, -1), (1, -1), (-1, 1)): s += np.roll(rgb, (dy, dx), (1, 2)); t += np.roll(k, (dy, dx), (0, 1))
        m = k < .98; rgb = np.where(m[None, ..., None], rgb + s * (1 - k)[None, ..., None], rgb); k = np.where(m, k + t * (1 - k), k)
    return rgb / np.maximum(k, 1e-4)[None, ..., None]
for n in names:
    with OpenEXR.File(f'{D}/{n}.exr', separate_channels=True) as f: ch = {k: v.pixels for q in f.parts for k, v in q.channels.items()}
    al = ch['alpha.V']; h, w = al.shape; gs = [g for g in G if f'{g}.R' in ch]; X = np.stack([np.stack([np.clip(np.nan_to_num(ch[f'{g}.{c}']), 0, 200) for c in 'RGB'], -1) for g in gs])
    pw = X.max(-1); keep = [i for i in range(len(gs)) if np.percentile(pw[i], 99.7) > .012 or 'env' in n]
    if not keep: keep = [0]
    X = X[keep]; gs = [gs[i] for i in keep]
    if al.min() < .5 and 'env' not in n: X = blur_out(X, al)
    out = np.empty((len(gs), h, w, 4), 'f2'); out[..., :3] = np.clip(X, 0, 200); out[..., 3] = al; out[:, ::-1].tofile(f'{D}/{n}.bin'); bx = f'{D}/{n}.json'
    M[n] = dict(w=w, h=h, g=gs, box=json.load(open(bx)) if os.path.exists(bx) else [0, 0, 1, 1]); print(n, w, h, gs, flush=True)
json.dump(M, open(mf, 'w'))
