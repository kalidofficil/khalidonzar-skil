"""python finish.py <render.png> <out.jpg> [hex of the page under the banner]: melts the lower edge into the shop header, light sharpening, 3360 x 840."""
import sys, numpy as np
from PIL import Image, ImageFilter
a = Image.open(sys.argv[1]).convert('RGB'); a = a.resize((3360, 840), Image.LANCZOS) if a.size != (3360, 840) else a
a = np.asarray(a.filter(ImageFilter.UnsharpMask(1.2, 45, 2))).astype('f4')
if len(sys.argv) > 3:
    c = np.array([int(sys.argv[3].lstrip('#')[i:i + 2], 16) for i in (0, 2, 4)], 'f4'); n = 34; k = (np.linspace(0, 1, n) ** 1.6)[:, None, None]; a[-n:] = a[-n:] * (1 - k) + c * k
Image.fromarray(a.round().clip(0, 255).astype('u1')).save(sys.argv[2], quality=93, subsampling=0, optimize=True)
