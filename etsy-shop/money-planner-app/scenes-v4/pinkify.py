"""Gradient-map a pale scene onto the v5 candy-pink ramp (bg #FBD7E6), keeping greens and lavender."""
import sys
import numpy as np
from PIL import Image, ImageFilter
STOPS = [(0.0, '#3A0A20'), (0.3, '#9C3561'), (0.5, '#E07AA6'), (0.7, '#F5B3CF'), (0.86, '#FBD7E6'), (1.0, '#FFF4F9')]
def hx(c): return np.array([int(c[i:i + 2], 16) for i in (1, 3, 5)], float)
def run(src, out, strength=0.88, lift=0.0):
    rgb = np.asarray(Image.open(src).convert('RGB')).astype(float)
    L = (0.2126 * rgb[..., 0] + 0.7152 * rgb[..., 1] + 0.0722 * rgb[..., 2]) / 255
    L = np.clip(L + lift, 0, 1)
    xs = [s[0] for s in STOPS]; cs = np.stack([hx(s[1]) for s in STOPS])
    mapped = np.stack([np.interp(L, xs, cs[:, k]) for k in range(3)], -1)
    hsv = np.asarray(Image.open(src).convert('HSV')).astype(float)
    h, s = hsv[..., 0] / 255 * 360, hsv[..., 1] / 255
    keep = ((h > 60) & (h < 300) & (s > 0.10)).astype(float)   # greens, blues, lavender
    keep = np.asarray(Image.fromarray((keep * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(2))) / 255
    w = strength * (1 - keep)
    res = rgb * (1 - w[..., None]) + mapped * w[..., None]
    Image.fromarray(res.clip(0, 255).astype('uint8')).save(out, quality=94)
if __name__ == '__main__':
    run(sys.argv[1], sys.argv[2], *(float(x) for x in sys.argv[3:]))
