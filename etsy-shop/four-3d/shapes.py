# Soft shapes for the four listings: foil letters, clouds, a brain, a sleeping cat.   python3 shapes.py <assets> [names]   -> <assets>/bal/*.npz
import sys, os, numpy as np; from skimage import measure
A = sys.argv[1]; HERE = os.path.dirname(os.path.abspath(__file__)); WHAT = sys.argv[2:] or ['DEFRTB', 'cloud', 'brain', 'cat']
_s = open(HERE + '/../money-3d/shapes.py').read().split("if __name__ == '__main__':")[0]; exec(compile(_s, 'shapes', 'exec'))
def grid(lo, hi, n): k = max(b - a for a, b in zip(lo, hi)) / n; ax = [np.arange(a, b, k, dtype='f4') for a, b in zip(lo, hi)]; return ax, np.meshgrid(*ax, indexing='ij')
def save(name, d, ax):
    V, F, _, _ = measure.marching_cubes(d.astype('f4'), 0); V = np.stack([ax[i][0] + V[:, i] * (ax[i][1] - ax[i][0]) for i in range(3)], 1); np.savez(f'{A}/bal/{name}.npz', v=V.astype('f4'), f=F[:, ::-1].astype('i4')); print(name, len(V), np.round(V.max(0) - V.min(0), 2))
def cloud(name, balls, k=.09):
    ax, p = grid((-1.05, -.45, -.12), (1.05, .45, .85), 190); d = None
    for x, y, z, r in balls: e = np.sqrt((p[0] - x) ** 2 + (p[1] - y) ** 2 + (p[2] - z) ** 2) - r; d = e if d is None else smin(d, e, k)
    save(name, smax(d, -p[2], .10), ax)
def cat():
    """A cat asleep in a loaf, looking to the left; about 1.2 units long, stands on z = 0."""
    ax, p = grid((-.80, -.50, -.01), (.80, .52, .92), 230); x, y, z = p
    d = ell(p, (.12, .02, .27), (.50, .32, .285)); d = smin(d, ell(p, (.34, .04, .25), (.32, .34, .27)), .10); d = smin(d, ell(p, (-.16, 0, .30), (.28, .27, .26)), .10)
    h = ell(p, (-.40, -.10, .385), (.245, .235, .205)); h = smin(h, ell(p, (-.44, -.27, .33), (.115, .085, .075)), .07); d = smin(d, h, .07)
    for sx in (-1, 1):
        ex, ez = -.40 + sx * .135, .60; t = np.clip((z - .50) / .20, 0, 1); w = .098 * (1 - t); ear = np.maximum(np.maximum(np.abs(x - ex - sx * .02 * t) - w, np.abs(y + .08) - .040 * (1 - .55 * t)), np.maximum(z - .70, .48 - z)); d = smin(d, ear - .012, .035)
    for sx in (-1, 1): d = smin(d, cap(p, (-.36 + sx * .12, -.30, .065), (-.24 + sx * .12, -.10, .10), .062, .08), .05)
    T = [(.62, .10, .12), (.66, -.12, .085), (.52, -.30, .075), (.30, -.375, .07), (.08, -.39, .068), (-.06, -.38, .066)]; tl = None
    for a, b in zip(T, T[1:]): e = cap(p, a, b, .072, .070); tl = e if tl is None else smin(tl, e, .02)
    d = smin(d, tl, .02); save('cat', smax(d, -z, .02), ax)
if 'cloud' in WHAT:
    cloud('cloud1', [(-.55, 0, .16, .22), (-.22, .02, .34, .33), (.18, -.03, .27, .30), (.52, .02, .15, .22), (.80, 0, .07, .13), (-.82, 0, .07, .13)]); cloud('cloud2', [(-.42, 0, .14, .20), (-.08, .02, .30, .28), (.26, -.02, .20, .24), (.52, 0, .08, .15), (-.64, 0, .06, .12)]); cloud('cloud3', [(-.30, 0, .12, .18), (.02, .02, .22, .24), (.30, -.02, .11, .18)])
if 'cat' in WHAT: cat()
L = [c for w in WHAT if w not in ('cloud', 'cat') for c in w]
if L:
    sys.argv = ['balloons.py', A]; src = open(HERE + '/../vision-planner-2027/listing-v2/balloons.py').read().split("if __name__ == '__main__':")[0]; exec(compile(src, 'balloons', 'exec'))
    for c in L: sd, big = digit(c); bulge(c, sd, big, .23, crease=.028, seed=ord(c) % 7 + 2)       # smoother than the digits: letters must stay easy to read
