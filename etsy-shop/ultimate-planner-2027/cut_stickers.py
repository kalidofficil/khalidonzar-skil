"""Cut die-cut stickers out of an AI sticker sheet on a chroma-green background.
    python3 cut_stickers.py sheet.jpg outdir prefix"""
import sys, os, cv2, numpy as np
src, outdir, prefix = sys.argv[1:4]
os.makedirs(outdir, exist_ok=True)
img = cv2.imread(src)
hsv = cv2.cvtColor(img, cv2.COLOR_BGR2HSV)
green = cv2.inRange(hsv, (40, 80, 60), (85, 255, 255))
fg = cv2.morphologyEx(255 - green, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
n, lab, st, _ = cv2.connectedComponentsWithStats(fg)
items = [i for i in range(1, n) if st[i, 4] > 0.005 * fg.size]
items.sort(key=lambda i: (round(st[i, 1] / (img.shape[0] / 3)), st[i, 0]))
b, g, r = [c.astype(np.int16) for c in cv2.split(img)]
g = np.minimum(g, np.maximum(b, r) + 6)  # remove green spill on the white border
clean = cv2.merge([b, g, r]).clip(0, 255).astype(np.uint8)
for k, i in enumerate(items, 1):
    x, y, w, h, _ = st[i]
    m = (lab == i).astype(np.uint8) * 255
    m = cv2.GaussianBlur(cv2.erode(m, np.ones((3, 3), np.uint8)), (3, 3), 0)
    rgba = cv2.cvtColor(clean, cv2.COLOR_BGR2BGRA); rgba[..., 3] = m
    p = 6
    crop = rgba[max(0, y - p):y + h + p, max(0, x - p):x + w + p]
    cv2.imwrite(f'{outdir}/{prefix}-{k:02d}.png', crop)
print(len(items), 'stickers')
