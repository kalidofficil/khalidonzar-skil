"""Put a REAL screenshot of the sheet on the green screen of an AI scene.

usage: python3 composite.py scene.png screen.png out.png [--crop x0,y0,x1,y1] [--rot]
The green area is found by colour, its 4 corners by extreme points, and the screenshot is
perspective-warped onto it. The mask is soft so the bezel edges stay clean; green spill is removed.
"""
import argparse
import numpy as np
from PIL import Image, ImageFilter


def green_mask(a):
    r, g, b = a[..., 0].astype(int), a[..., 1].astype(int), a[..., 2].astype(int)
    return (g - np.maximum(r, b)).clip(0, 255)


def corners(m):
    ys, xs = np.nonzero(m > 90)
    s, d = xs + ys, xs - ys
    tl = (xs[s.argmin()], ys[s.argmin()])
    br = (xs[s.argmax()], ys[s.argmax()])
    tr = (xs[d.argmax()], ys[d.argmax()])
    bl = (xs[d.argmin()], ys[d.argmin()])
    return [tl, tr, br, bl]


def coeffs(dst, src):
    """PIL PERSPECTIVE coefficients mapping output (dst) points to input (src) points."""
    A, B = [], []
    for (x, y), (u, v) in zip(dst, src):
        A += [[x, y, 1, 0, 0, 0, -u * x, -u * y], [0, 0, 0, x, y, 1, -v * x, -v * y]]
        B += [u, v]
    return np.linalg.solve(np.array(A, float), np.array(B, float)).tolist()


def composite(scene, screen, out, grow=3):
    sc = Image.open(scene).convert('RGB')
    a = np.asarray(sc)
    gm = green_mask(a)
    q = corners(gm)
    # push corners out a little so no green fringe survives at the rim
    cx, cy = np.mean([p[0] for p in q]), np.mean([p[1] for p in q])
    q = [(x + np.sign(x - cx) * grow, y + np.sign(y - cy) * grow) for x, y in q]
    W, H = sc.size
    sw, sh = screen.size
    src = [(0, 0), (sw, 0), (sw, sh), (0, sh)]
    warped = screen.transform((W, H), Image.PERSPECTIVE, coeffs(q, src), Image.BICUBIC)
    # mask: the warped quad, softened, unioned with every green pixel
    quad = Image.new('L', screen.size, 255).transform((W, H), Image.PERSPECTIVE, coeffs(q, src), Image.BICUBIC)
    soft = np.maximum(np.asarray(quad.filter(ImageFilter.GaussianBlur(1.2))).astype(int),
                      (gm * 3).clip(0, 255))
    alpha = Image.fromarray(soft.astype('uint8'))
    res = Image.composite(warped, sc, alpha)
    # despill: any leftover greenish pixel near the screen gets its green pulled down to max(r,b)
    r = np.asarray(res).astype(int).copy()
    near = np.asarray(Image.fromarray((gm > 20).astype('uint8') * 255).filter(ImageFilter.MaxFilter(9))) > 0
    spill = near & (r[..., 1] > np.maximum(r[..., 0], r[..., 2]))
    r[..., 1][spill] = np.maximum(r[..., 0], r[..., 2])[spill]
    Image.fromarray(r.astype('uint8')).save(out, quality=94)
    return q


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('scene'); ap.add_argument('screen'); ap.add_argument('out')
    ap.add_argument('--crop', help='x0,y0,x1,y1 of the screenshot to show')
    ap.add_argument('--aspect', type=float, help='crop the screenshot to this w/h ratio from the top')
    a = ap.parse_args()
    s = Image.open(a.screen).convert('RGB')
    if a.crop:
        s = s.crop(tuple(int(v) for v in a.crop.split(',')))
    if a.aspect:
        w = s.width
        s = s.crop((0, 0, w, min(s.height, int(w / a.aspect))))
    print(composite(a.scene, s, a.out))
