"""The strongest color of every cover, for the book spines:  python3 tints.py"""
import colorsys, glob, json, os
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)) + '/../src/'; o = []
for f in sorted(glob.glob(H + 'covers/*.jpg')):
    q = Image.open(f).convert('RGB').resize((60, 90)).quantize(8).convert('RGB'); c = max(q.getcolors(9999), key=lambda n: n[0] ** .6 * (lambda h, s, v: s * v + .04)(*colorsys.rgb_to_hsv(*[x / 255 for x in n[1]])))[1]
    h, s, v = colorsys.rgb_to_hsv(*[x / 255 for x in c]); o.append('#%02x%02x%02x' % tuple(round(x * 255) for x in colorsys.hsv_to_rgb(h, min(s, .72), max(v, .78))))
json.dump(o, open(H + 'tints.json', 'w')); print(o)
