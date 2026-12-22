"""Shrink transparent sticker PNGs: 256-colour palette with alpha (looks the same, about half the size).
Usage: python3 quantize_png.py DIR [DIR ...]   (recursive, in place)"""
import sys, glob, os
from PIL import Image

for d in sys.argv[1:]:
    for f in glob.glob(os.path.join(d, '**', '*.png'), recursive=True):
        im = Image.open(f)
        if im.mode == 'P':
            continue
        q = im.convert('RGBA').quantize(256, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE)
        q.save(f, optimize=True)
