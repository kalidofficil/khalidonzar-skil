# Round shapes that boxes and lathes can't make: the piggy bank and the extra foil balloons.
#   python3 shapes.py <assets>     -> <assets>/bal/{pig,4,9,dollar,percent}.npz (needs scikit-image)
import sys, os, numpy as np
from skimage import measure
A = sys.argv[1]; HERE = os.path.dirname(os.path.abspath(__file__))
def smin(a, b, k): h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b + (a - b) * h - k * h * (1 - h)
def smax(a, b, k): return -smin(-a, -b, k)
def ell(p, c, r): q = [p[i] - c[i] for i in range(3)]; k0 = np.sqrt(sum((q[i] / r[i]) ** 2 for i in range(3))); k1 = np.sqrt(sum((q[i] / r[i] ** 2) ** 2 for i in range(3))) + 1e-9; return k0 * (k0 - 1) / k1
def cap(p, a, b, r0, r1): a, b = np.array(a), np.array(b); ab = b - a; t = np.clip(sum((p[i] - a[i]) * ab[i] for i in range(3)) / (ab @ ab), 0, 1); return np.sqrt(sum((p[i] - a[i] - ab[i] * t) ** 2 for i in range(3))) - (r0 + (r1 - r0) * t)
def pig():
    """Looks along -y (towards the viewer); stands on z = 0; about 1 unit long."""
    n = 210; ax = [np.linspace(-.56, .56, n, dtype='f4'), np.linspace(-.78, .72, int(n * 1.34), dtype='f4'), np.linspace(-.02, 1.02, int(n * .93), dtype='f4')]; p = np.meshgrid(*ax, indexing='ij'); x, y, z = p
    d = ell(p, (0, .06, .50), (.42, .52, .385)); d = smin(d, ell(p, (0, -.33, .53), (.30, .27, .29)), .12)
    for sx in (-1, 1):
        for yy in (-.20, .30): d = smin(d, cap(p, (sx * .235, yy, .08), (sx * .21, yy, .26), .098, .125), .06)
        # ears: a flat leaf that folds forward
        a = R(sx * 24); X = x - sx * .205; Z = z - .815; u = X * np.cos(a) - Z * np.sin(a); w = X * np.sin(a) + Z * np.cos(a); v = (y + .30) + .55 * (w + .02) ** 2 * 3 - w * .10
        ear = ell([u, v, w], (0, 0, 0), (.105, .040, .150)); d = smin(d, ear, .035)
    sn = np.sqrt(x ** 2 + ((z - .47) / .82) ** 2) - .158; sn = smax(sn, np.abs(y + .60) - .085, .05); d = smin(d, sn, .05)
    for sx in (-1, 1): d = smax(d, -ell(p, (sx * .062, -.69, .475), (.028, .035, .040)), .012)
    slot = np.maximum(np.maximum(np.abs(x) - .018, np.abs(y - .06) - .135), .76 - z); d = smax(d, -slot, .012); d = smax(d, -z, .02)
    V, F, _, _ = measure.marching_cubes(d.astype('f4'), 0, step_size=1); V = np.stack([ax[i][0] + V[:, i] * (ax[i][1] - ax[i][0]) for i in range(3)], 1); F = F[:, ::-1]; np.savez(A + '/bal/pig.npz', v=V.astype('f4'), f=F.astype('i4')); print('pig', len(V), len(F))
def R(a): return a * np.pi / 180
if __name__ == '__main__':
    what = sys.argv[2:] or ['pig', '4', '9', '$']
    if 'pig' in what: pig()
    sys.argv = ['balloons.py', A]; src = open(HERE + '/../vision-planner-2027/listing-v2/balloons.py').read().split("if __name__ == '__main__':")[0]; exec(compile(src, 'balloons', 'exec'))
    for c in [w for w in what if w != 'pig']: sd, big = digit(c); bulge('dollar' if c == '$' else c, sd, big, .2, seed=ord(c) % 7 + 2)
