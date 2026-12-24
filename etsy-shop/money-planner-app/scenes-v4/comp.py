"""Put REAL app screenshots on every green screen of an AI scene.
usage: python3 comp.py scene.jpg out.jpg shotA.png [shotB.png ...]
Green regions are found, sorted left to right, and each gets the next screenshot.
Only green pixels are replaced (keyed), so hands, fingers and pens over the screen stay on top.
"""
import sys
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage


def gmask(a):
    r, g, b = (a[..., i].astype(int) for i in range(3))
    return (g - np.maximum(r, b)).clip(0, 255)


def corners(ys, xs):
    s, d = xs + ys, xs - ys
    return [(xs[s.argmin()], ys[s.argmin()]), (xs[d.argmax()], ys[d.argmax()]),
            (xs[s.argmax()], ys[s.argmax()]), (xs[d.argmin()], ys[d.argmin()])]


def coeffs(dst, src):
    A, B = [], []
    for (x, y), (u, v) in zip(dst, src):
        A += [[x, y, 1, 0, 0, 0, -u * x, -u * y], [0, 0, 0, x, y, 1, -v * x, -v * y]]
        B += [u, v]
    return np.linalg.solve(np.array(A, float), np.array(B, float)).tolist()


def fit(shot, q):
    """crop the screenshot from the top so its w/h matches the quad's side lengths"""
    d = lambda p, r: np.hypot(p[0] - r[0], p[1] - r[1])
    w = (d(q[0], q[1]) + d(q[3], q[2])) / 2
    h = (d(q[0], q[3]) + d(q[1], q[2])) / 2
    return w / h


def run(scene, out, shots, grow=6, bbox=False):
    sc = Image.open(scene).convert('RGB')
    a = np.asarray(sc)
    gm = gmask(a)
    lab, n = ndimage.label(gm > 90)
    sizes = ndimage.sum(np.ones_like(lab), lab, range(1, n + 1))
    keep = [i + 1 for i in np.argsort(sizes)[::-1][:len(shots)] if sizes[i] > 5000]
    regs = []
    for k in keep:
        ys, xs = np.nonzero(lab == k)
        if bbox:  # front-on device: an axis-aligned box survives an object covering one corner
            x0, x1, y0, y1 = np.percentile(xs, .2), np.percentile(xs, 99.8), np.percentile(ys, .2), np.percentile(ys, 99.8)
            regs.append((xs.mean(), [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]))
        else:
            regs.append((xs.mean(), corners(ys, xs)))
    regs.sort()
    res = sc.copy()
    W, H = sc.size
    alpha_all = (gm.astype(float) - 25).clip(0, 60) / 60  # keyed alpha
    for (cx0, q), path in zip(regs, shots):
        shot = Image.open(path).convert('RGB')
        cx, cy = np.mean([p[0] for p in q]), np.mean([p[1] for p in q])
        q = [(x + np.sign(x - cx) * grow, y + np.sign(y - cy) * grow) for x, y in q]
        ratio = fit(None, q)
        sw, sh = shot.size
        if bbox:  # front-on: trim the screenshot (bottom or right) to the screen's real shape
            if sw / sh < ratio: shot = shot.crop((0, 0, sw, int(sw / ratio)))
            else: shot = shot.crop((0, 0, int(sh * ratio), sh))
            sw, sh = shot.size
        print(path, 'quad w/h %.3f  shot w/h %.3f' % (ratio, sw / sh))
        src = [(0, 0), (sw, 0), (sw, sh), (0, sh)]
        warped = shot.transform((W, H), Image.PERSPECTIVE, coeffs(q, src), Image.BICUBIC)
        quad = np.asarray(Image.new('L', shot.size, 255).transform((W, H), Image.PERSPECTIVE, coeffs(q, src), Image.BICUBIC)) / 255
        al = (alpha_all * quad)
        al = np.asarray(Image.fromarray((al * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(0.8))) / 255
        res = Image.fromarray((np.asarray(res) * (1 - al[..., None]) + np.asarray(warped) * al[..., None]).astype('uint8'))
    r = np.asarray(res).astype(int).copy()
    near = np.asarray(Image.fromarray((gm > 15).astype('uint8') * 255).filter(ImageFilter.MaxFilter(11))) > 0
    spill = near & (r[..., 1] > np.maximum(r[..., 0], r[..., 2]) + 4)
    r[..., 1][spill] = np.maximum(r[..., 0], r[..., 2])[spill]
    Image.fromarray(r.astype('uint8')).save(out, quality=94)


if __name__ == '__main__':
    args = [a for a in sys.argv[1:] if a != '--bbox']
    run(args[0], args[1], args[2:], bbox='--bbox' in sys.argv)
