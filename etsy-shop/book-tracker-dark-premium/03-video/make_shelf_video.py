#!/usr/bin/env python3
"""
make_shelf_video.py: "watch your shelves fill" video (1440x1080, 30 fps, about 14.5 s, no sound).

Every book on screen is a pixel crop of the REAL Bookshelves screenshot (shots/m-shelves.png): the shelves start empty,
a cursor picks what each shelf shows, and the real spines and covers drop into place. The room is our AI scene (A5).

  python3 03-video/shelf_boxes.py          # finds the spines/covers -> 03-video/shelf_boxes.json
  python3 03-video/make_shelf_video.py     # -> listing-video/moonlit-shelves-fill.mp4
"""
import json
import math
import os
import subprocess

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(HERE, '..')
OUTD = os.path.join(ROOT, 'listing-video')
TMP = os.path.join(OUTD, 'tmp')
os.makedirs(TMP, exist_ok=True)
W, H, FPS = 1440, 1080, 30
BG = (24, 32, 74)

shot = Image.open(os.path.join(ROOT, 'shots', 'm-shelves.png')).convert('RGB')
SW, SH = shot.size
data = json.load(open(os.path.join(HERE, 'shelf_boxes.json')))
ROWS, BOOKS = data['rows'], data['books']

# ---- background: room + title + monitor with a green screen hole (rendered once with Playwright) ----
FONTS = os.path.join(ROOT, '..', 'book-tracker', 'fonts')
ROOM = os.path.join(ROOT, 'scenes', 'src', 'a5-library-desk.jpg')
SCR_W = 1200
SCR_H = round(SCR_W * 0.6)
HTML = f"""<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{{font-family:Corm;font-weight:600;src:url(file://{FONTS}/cormorant-garamond-latin-600-normal.woff2)}}
@font-face{{font-family:Corm;font-weight:500;font-style:italic;src:url(file://{FONTS}/cormorant-garamond-latin-500-italic.woff2)}}
*{{margin:0;padding:0;box-sizing:border-box}}
body{{width:{W}px;height:{H}px;overflow:hidden;position:relative;font-family:Inter,sans-serif;color:#FBF6EE;
  background:#131A33 url(file://{ROOM}) 0 -560px/{W}px auto no-repeat}}
.abs{{position:absolute}}
h1{{font-family:Corm,serif;font-weight:600;font-size:84px;line-height:1;text-shadow:0 6px 30px rgba(0,0,0,.7)}}
h1 em{{font-style:italic;font-weight:500;color:#FF9EC4}}
</style></head><body>
<div class="abs" style="left:0;right:0;top:0;height:300px;background:linear-gradient(rgba(12,16,34,.85),rgba(12,16,34,.5) 65%,rgba(12,16,34,0))"></div>
<div class="abs" style="inset:0;background:radial-gradient(ellipse at 50% 50%,rgba(19,26,51,0) 55%,rgba(10,12,28,.5) 100%)"></div>
<div class="abs" style="left:0;right:0;top:26px;text-align:center">
  <div style="display:inline-block;padding:7px 20px;border-radius:99px;background:#FFE09A;color:#131A33;font-weight:800;font-size:15px;letter-spacing:4px">SEE IT FILL ITSELF</div>
  <h1 style="margin-top:12px">Watch your <em>shelves</em> fill up</h1></div>
<div class="abs" id="mon" style="left:{(W - SCR_W - 24) // 2}px;top:178px;width:{SCR_W + 24}px">
  <div style="padding:12px 12px 16px;border-radius:16px;background:linear-gradient(#20243A,#151828);box-shadow:0 0 0 1.5px #3A3F5A inset,0 44px 80px -24px rgba(0,0,0,.9)">
    <div id="scr" style="width:{SCR_W}px;height:{SCR_H}px;background:#00FF00;border-radius:5px"></div></div>
  <div style="margin:0 auto;width:110px;height:70px;background:linear-gradient(90deg,#2A2E44,#3C4160,#2A2E44)"></div>
  <div style="margin:0 auto;width:400px;height:12px;border-radius:8px;background:#2E3350;box-shadow:0 18px 28px -8px rgba(0,0,0,.8)"></div></div>
<div class="abs" style="right:22px;bottom:14px;font-size:13px;color:rgba(255,255,255,.55)">Screen is the real spreadsheet · room scene made with AI · example covers are illustrations</div>
</body></html>"""


def render_bg():
    html, png = os.path.join(TMP, 'shelf-bg.html'), os.path.join(TMP, 'shelf-bg.png')
    open(html, 'w').write(HTML)
    out = subprocess.run(['node', '-e', f"""const {{chromium}}=require('playwright');(async()=>{{const b=await chromium.launch();
const p=await b.newPage({{viewport:{{width:{W},height:{H}}}}});await p.goto('file://{html}');await p.evaluate(()=>document.fonts.ready);
await p.waitForTimeout(300);await p.screenshot({{path:'{png}'}});
const r=await p.evaluate(()=>{{const q=document.getElementById('scr').getBoundingClientRect();return [q.x,q.y,q.width,q.height]}});
console.log(JSON.stringify(r));await b.close();}})()"""], check=True, capture_output=True, text=True)
    return Image.open(png).convert('RGB'), [round(v) for v in json.loads(out.stdout.strip())]


# ---- timeline ------------------------------------------------------------------------------------
def ease(t):  # ease-in-out
    t = min(max(t, 0), 1)
    return t * t * (3 - 2 * t)


def drop(t):  # 0..1 -> fall with a small bounce, returns offset fraction (1 = fully above, 0 = landed)
    t = min(max(t, 0), 1)
    if t < 0.7:
        u = t / 0.7
        return 1 - u * u
    u = (t - 0.7) / 0.3
    return -0.06 * math.sin(u * math.pi)


VIEW_H = round(SW * 0.6)          # the screen shows the full width of the sheet
MAXY = SH - VIEW_H
# (time, view top) keyframes for the scroll
SCROLL = [(0, 0), (4.6, 0), (6.0, 1250), (8.2, 1250), (9.0, MAXY), (14.5, MAXY)]


def view_top(t):
    for (t0, y0), (t1, y1) in zip(SCROLL, SCROLL[1:]):
        if t0 <= t <= t1:
            return y0 + (y1 - y0) * ease((t - t0) / (t1 - t0)) if t1 > t0 else y1
    return SCROLL[-1][1]


def dd_point(row, which='shows'):
    """The dropdown a cursor clicks: 'shows' (what the shelf shows) or 'genre'."""
    y0 = ROWS[row][0]
    return (1335 if which == 'shows' else 2010, y0 + 52)


# shelf schedule: row -> (click time, first book time, stagger)
SCHED = {0: (0.75, 0.95, 0.1), 1: (2.35, 2.55, 0.075), 2: (5.75, 5.95, 0.09), 3: (6.9, 7.1, 0.08), 4: (8.25, 8.95, 0.09)}
CLICK_WHICH = {4: 'genre'}
FALL = 0.42
by_row = {}
for b in BOOKS:
    by_row.setdefault(b['row'], []).append(b)
for r in by_row:
    by_row[r].sort(key=lambda b: b['x0'])
    _, t0, st = SCHED[r]
    for i, b in enumerate(by_row[r]):
        b['t'] = t0 + i * st
ROW_DONE = {r: max(b['t'] for b in by_row[r]) + FALL for r in by_row}

# empty shelves: books and the "n books" counters painted over with the shelf colour
empty = shot.copy()
de = ImageDraw.Draw(empty)
for b in BOOKS:
    if b['kind'] == 'spine':
        b['y1'] = ROWS[b['row']][1]      # include the last rows of the spine down to the shelf board
        cx = (b['x0'] + b['x1']) // 2      # and any part of a tall spine above the search window
        while b['y0'] > ROWS[b['row']][0] and sum(abs(v - w) for v, w in zip(shot.getpixel((cx, b['y0'] - 1)), BG)) > 30:
            b['y0'] -= 1
        de.rectangle([b['x0'], b['y0'], b['x1'] - 1, b['y1'] - 1], fill=BG)
    else:
        de.rectangle([b['x0'] - 3, b['y0'] - 3, b['x1'] + 2, b['y1'] + 2], fill=BG)
for b in BOOKS:
    b['img'] = shot.crop((b['x0'], b['y0'], b['x1'], b['y1']))
COUNT_BOX = [(2250, y0 + 12, 2780, y0 + 95) for y0, _ in ROWS]
counts = [shot.crop(c) for c in COUNT_BOX]
for c in COUNT_BOX:
    de.rectangle(c, fill=BG)
# the cursor path: rest -> each dropdown just before its click
CURSOR = [(0, (2000, 900))]
for r in sorted(SCHED):
    ct = SCHED[r][0]
    CURSOR += [(ct - 0.05, dd_point(r, CLICK_WHICH.get(r, 'shows'))), (ct + 0.35, dd_point(r, CLICK_WHICH.get(r, 'shows')))]
CURSOR += [(10.2, (2300, 2900))]
CLICKS = [(SCHED[r][0], dd_point(r, CLICK_WHICH.get(r, 'shows'))) for r in SCHED]


def cursor_at(t):
    for (t0, p0), (t1, p1) in zip(CURSOR, CURSOR[1:]):
        if t0 <= t <= t1:
            k = ease((t - t0) / (t1 - t0)) if t1 > t0 else 1
            return (p0[0] + (p1[0] - p0[0]) * k, p0[1] + (p1[1] - p0[1]) * k)
    return CURSOR[-1][1]


def sheet_frame(t):
    im = empty.copy()
    for r, books in by_row.items():
        clip_top = ROWS[r][0] + 70
        for b in books:
            u = (t - b['t']) / FALL
            if u <= 0:
                continue
            h = b['y1'] - b['y0']
            if b['kind'] == 'cover':   # covers pop in (scale + fade)
                k = min(u, 1)
                s = 0.7 + 0.3 * (1 - (1 - k) ** 3) + 0.04 * math.sin(min(k, 1) * math.pi)
                bw, bh = max(1, round(b['img'].width * s)), max(1, round(h * s))
                img = b['img'].resize((bw, bh))
                cx, cy = (b['x0'] + b['x1']) / 2, (b['y0'] + b['y1']) / 2
                mask = Image.new('L', img.size, round(255 * min(1, k * 2)))
                im.paste(img, (round(cx - bw / 2), round(cy - bh / 2)), mask)
                continue
            dy = round(drop(u) * (b['y1'] - clip_top + 40))
            y = b['y0'] - dy
            img = b['img']
            if y < clip_top:
                cut = clip_top - y
                if cut >= h:
                    continue
                img, y = img.crop((0, cut, img.width, h)), clip_top
            im.paste(img, (b['x0'], y))
    for r, done in ROW_DONE.items():   # counter fades in when the shelf is full
        k = min(max((t - done) / 0.3, 0), 1)
        if k > 0:
            c = COUNT_BOX[r]
            im.paste(counts[r], c[:2], Image.new('L', counts[r].size, round(255 * k)))
    return im


def draw_cursor(img, x, y, s=1.0):
    d = ImageDraw.Draw(img)
    pts = [(0, 0), (0, 25), (6, 19), (11, 30), (15, 28), (10, 18), (18, 18)]
    pts = [(x + px * s, y + py * s) for px, py in pts]
    d.polygon([(px + 2, py + 2) for px, py in pts], fill=(0, 0, 0))
    d.polygon(pts, fill=(255, 255, 255), outline=(20, 20, 30))


def main():
    bg, (sx, sy, sw, sh) = render_bg()
    print('screen rect', sx, sy, sw, sh)
    sc = sw / SW
    n = int(14.5 * FPS)
    out = os.path.join(OUTD, 'moonlit-shelves-fill.mp4')
    p = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                          '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out], stdin=subprocess.PIPE)
    end_card = Image.open(os.path.join(ROOT, 'listing-photos', '01-cover.jpg')).convert('RGB').resize((W, H), Image.LANCZOS)
    for i in range(n):
        t = i / FPS
        frame = bg.copy()
        vt = view_top(t)
        full = sheet_frame(t)
        scr = full.crop((0, round(vt), SW, round(vt) + VIEW_H)).resize((sw, sh), Image.LANCZOS)
        # click ripple + cursor (sheet coords -> screen coords)
        d = ImageDraw.Draw(scr, 'RGBA')
        for ct, (cx, cy) in CLICKS:
            u = (t - ct) / 0.45
            if 0 <= u <= 1:
                rr = 10 + 34 * u
                X, Y = cx * sc, (cy - vt) * sc
                d.ellipse([X - rr, Y - rr, X + rr, Y + rr], outline=(255, 158, 196, round(230 * (1 - u))), width=4)
        cx, cy = cursor_at(t)
        press = any(0 <= t - ct < 0.12 for ct, _ in CLICKS)
        draw_cursor(scr, cx * sc, (cy - vt) * sc, 1.35 if press else 1.55)
        frame.paste(scr, (sx, sy))
        # end card: cross-fade to the thumbnail
        if t > 11.6:
            frame = Image.blend(frame, end_card, min((t - 11.6) / 0.6, 1))
        p.stdin.write(frame.tobytes())
        if i % 60 == 0:
            print(f'  {t:4.1f}s')
    p.stdin.close()
    p.wait()
    print('wrote', out)


if __name__ == '__main__':
    main()
