"""Prepare spreadsheet screenshots for the laptop video: crop, scale to 1440 wide, pad under the sheet chrome.
python3 videos-v2/sheet.py <outdir> id=src[@x0:x1] ...   writes <outdir>/<id>.jpg and pages.json (scale, offsets, height)."""
import sys, json, os
from PIL import Image
TOP, BOT, W = 92, 40, 1440
out = sys.argv[1]; os.makedirs(out, exist_ok=True); meta = {}
for a in sys.argv[2:]:
    k, src = a.split('=', 1); x0 = 0; x1 = None
    if '@' in src: src, c = src.split('@'); x0, x1 = map(int, c.split(':'))
    im = Image.open(src).convert('RGB'); x1 = x1 or im.width
    im = im.crop((x0, 0, x1, im.height)); s = W / im.width
    im = im.resize((W, round(im.height * s)), Image.LANCZOS)
    bg = im.getpixel((4, im.height - 4))
    H = max(900, im.height + TOP + BOT)
    c = Image.new('RGB', (W, H), bg); c.paste(im, (0, TOP)); c.save(f'{out}/{k}.jpg', quality=92)
    meta[k] = {'src': src, 'x0': x0, 's': s, 'H': H}
json.dump(meta, open(f'{out}/pages.json', 'w'), indent=1)
print(json.dumps({k: (round(v['s'], 3), v['H']) for k, v in meta.items()}))
