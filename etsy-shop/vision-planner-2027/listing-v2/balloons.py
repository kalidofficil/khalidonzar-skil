# Foil balloon shapes from flat outlines: solve how a film of foil bulges (Poisson), add creases along the seam, mesh it.
#   python3 balloons.py <assets-dir>     -> <assets>/bal/<name>.npz (vertices, faces, uv-free) for world.py
import sys, os, numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage as nd
from scipy.sparse import diags, csr_matrix
from scipy.sparse.linalg import cg
from skimage import measure
A = sys.argv[1]; os.makedirs(A + '/bal', exist_ok=True); N = 260        # pixels for one unit of height
def digit(ch, grow=.03):
    big = 4; f = ImageFont.truetype(A + '/nu.ttf', int(N * big * 1.38)); b = f.getbbox(ch); w, h = b[2] - b[0], b[3] - b[1]; p = int(N * big * .16)
    im = Image.new('L', (w + 2 * p, h + 2 * p), 0); ImageDraw.Draw(im).text((p - b[0], p - b[1]), ch, 255, font=f); a = np.array(im) > 127
    return grow_(a, grow * N * big)[::1], big
def grow_(a, px): return nd.distance_transform_edt(~a) - nd.distance_transform_edt(a) - px        # signed distance, negative inside
def heart():
    big = 4; s = N * big; n = int(s * 1.35); y, x = np.mgrid[0:n, 0:n]; X = (x - n / 2) / (s * .5); Y = -(y - n * .47) / (s * .5); t = np.linspace(0, 2 * np.pi, 900)
    P = [(n / 2 + 16 * np.sin(q) ** 3 / 17 * s * .5, n * .47 - (13 * np.cos(q) - 5 * np.cos(2 * q) - 2 * np.cos(3 * q) - np.cos(4 * q)) / 17 * s * .5) for q in t]
    im = Image.new('L', (n, n), 0); ImageDraw.Draw(im).polygon(P, 255); a = np.array(im) > 127; return grow_(a, s * .02), big
def bulge(name, sd, big, fat, crease=.10, seed=1):
    sd = nd.gaussian_filter(sd, 2)[::big, ::big] / big; H, W = sd.shape; inside = sd < 0; idx = -np.ones((H, W), int); idx[inside] = np.arange(inside.sum()); n = inside.sum()
    r, c, v = [], [], []; yy, xx = np.nonzero(inside)
    for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0)):
        k = idx[yy + dy, xx + dx]; m = k >= 0; r.append(np.arange(n)[m]); c.append(k[m]); v.append(-np.ones(m.sum()))
    M = csr_matrix((np.concatenate(v), (np.concatenate(r), np.concatenate(c))), (n, n)) + diags([4.0] * n); u, _ = cg(M, np.ones(n), rtol=1e-5, maxiter=4000); U = np.zeros((H, W)); U[inside] = u; U /= U.max()
    # creases: ripples across the seam, fading inwards
    d, (iy, ix) = nd.distance_transform_edt(inside, return_indices=True); rng = np.random.default_rng(seed); arc = np.zeros((H, W)); off = 0
    for q in measure.find_contours(sd, 0):
        L = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(q, axis=0).T))]); j = np.round(q).astype(int); arc[np.clip(j[:, 0], 0, H - 1), np.clip(j[:, 1], 0, W - 1)] = L + off; off += L[-1] + 97
    has = arc > 0; _, (jy, jx) = nd.distance_transform_edt(~has, return_indices=True); s = arc[jy, jx][iy, ix]
    lam = N * .062; ph = np.interp(s, np.linspace(0, off, 400), np.cumsum(rng.uniform(-1.1, 1.1, 400))); amp = np.interp(s, np.linspace(0, off, 260), rng.uniform(.25, 1.25, 260)); rip = np.cos(2 * np.pi * s / lam + ph) * amp * np.exp(-d / (N * .055)) * (1 - np.exp(-d / (N * .012)))
    U = np.clip(U, 0, None) * (1 + crease * 5.0 * nd.gaussian_filter(rip, 1.1)); edge = np.where(inside, 0, -sd / N * .5)
    Z = N * fat; f = np.where(inside, U, edge); nz = int(Z * 1.25) + 3; z = np.arange(-nz, nz + 1)
    vol = f[..., None] - (z / Z) ** 2 * 1.0; vol += np.where(np.abs(z) <= 1, .0035, 0)        # a hair-thin seam
    V, F, _, _ = measure.marching_cubes(vol.astype('f4'), 0, step_size=1); V = np.stack([V[:, 1] - W / 2, V[:, 2] - nz, H / 2 - V[:, 0]], 1) / N
    b = V.max(0) - V.min(0); V[:, 0] -= (V[:, 0].max() + V[:, 0].min()) / 2; V[:, 2] -= (V[:, 2].max() + V[:, 2].min()) / 2; np.savez(f'{A}/bal/{name}.npz', v=V.astype('f4'), f=F.astype('i4')); print(name, len(V), len(F), np.round(b, 2))
import concurrent.futures as cf
def one(ch):
    sd, big = digit(ch); bulge(ch, sd, big, .2, seed=int(ch) + 1)
if __name__ == '__main__':
    with cf.ProcessPoolExecutor(3) as ex: list(ex.map(one, '0123568' + '7'))
    sd, big = heart(); bulge('heart', sd, big, .3, crease=.07, seed=9)
