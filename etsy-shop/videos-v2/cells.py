"""Find coloured-in cells: compare a blank page with its filled copy and print the cell boxes as JSON.
python3 videos-v2/cells.py blank.png filled.png   ->  [[x,y,w,h], ...] in reading order"""
import sys, json
import numpy as np
from PIL import Image, ImageChops
a = Image.open(sys.argv[1]).convert('L'); b = Image.open(sys.argv[2]).convert('L')
m = np.array(ImageChops.difference(a, b)) > 18
def bands(v, gap=6):
    out = []; on = None; last = -99
    for i, x in enumerate(v):
        if x:
            if on is None or i - last > gap: (out.append([on, last]) if on is not None else None); on = i
            last = i
    if on is not None: out.append([on, last])
    return out
boxes = []
for y0, y1 in bands(m.any(1)):
    for x0, x1 in bands(m[y0:y1 + 1].any(0)):
        boxes.append([int(x0) - 3, int(y0) - 3, int(x1 - x0) + 7, int(y1 - y0) + 7])
print(json.dumps(boxes))
