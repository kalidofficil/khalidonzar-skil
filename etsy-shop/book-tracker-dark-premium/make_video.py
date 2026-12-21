#!/usr/bin/env python3
"""
make_video.py: the Etsy listing video (4:3, 1440x1080, about 14 s, no sound) for the Moonlit Library Book Tracker.

  python3 make_video.py                       -> listing-video/moonlit-book-tracker.mp4
  LIFESTYLE=clip.mp4 python3 make_video.py    -> adds a lifestyle clip (e.g. made on Higgsfield) before the end card

Every screen is the real spreadsheet (shots/ and listing-photos/). Title cards are rendered with Playwright.
Storyboard: see 03-video/storyboard.md.
"""
import os
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
SH, PH = os.path.join(HERE, 'shots'), os.path.join(HERE, 'listing-photos')
OUT = os.path.join(HERE, 'listing-video')
TMP = os.path.join(OUT, 'tmp')
W, H, FPS, XF = 1440, 1080, 30, 0.45
os.makedirs(TMP, exist_ok=True)


def ff(*a):
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', *a], check=True)


CARD = """<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:Corm;font-weight:600;src:url(file://%(f)s/cormorant-garamond-latin-600-normal.woff2)}
@font-face{font-family:Corm;font-weight:500;font-style:italic;src:url(file://%(f)s/cormorant-garamond-latin-500-italic.woff2)}
*{margin:0;padding:0}body{width:1440px;height:1080px;overflow:hidden;font-family:Inter,sans-serif;color:#F3EEE4;
background:radial-gradient(700px 520px at 78%% 12%%,rgba(143,169,216,.22),transparent 65%%),radial-gradient(900px 700px at 8%% 105%%,rgba(230,194,122,.2),transparent 60%%),linear-gradient(165deg,#151826,#0E1018 70%%);
display:grid;place-items:center;text-align:center}
.moon{position:absolute;left:%(mx)spx;top:%(my)spx;width:%(md)spx;height:%(md)spx;border-radius:50%%;background:radial-gradient(circle at 38%% 35%%,#FFF6DE,#F2D9A0 45%%,#CDAA66);box-shadow:0 0 90px 24px rgba(242,217,160,.3)}
h1{font-family:Corm,serif;font-weight:600;font-size:%(size)spx;line-height:1}h1 em{font-style:italic;font-weight:500;color:#E6C27A}
p{margin-top:28px;font-size:26px;letter-spacing:5px;text-transform:uppercase;color:#E6C27A}
</style></head><body><div class="moon"></div><div><h1>%(t)s</h1><p>%(s)s</p></div></body></html>"""


def card(name, t, s, size=96, moon=(1150, 120, 130)):
    html = os.path.join(TMP, name + '.html')
    png = os.path.join(TMP, name + '.png')
    open(html, 'w').write(CARD % dict(f=os.path.join(HERE, '..', 'book-tracker', 'fonts'), t=t, s=s, size=size, mx=moon[0], my=moon[1], md=moon[2]))
    subprocess.run(['node', '-e', f"""const {{chromium}}=require('playwright');(async()=>{{const b=await chromium.launch();const p=await b.newPage({{viewport:{{width:{W},height:{H}}}}});
await p.goto('file://{html}');await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(200);await p.screenshot({{path:'{png}'}});await b.close();}})()"""], check=True)
    return png


def still_zoom(src, dur, out, z0=1.0, z1=1.08):
    """Slow push-in on a still (Ken Burns), smooth via a big upscale first."""
    n = int(dur * FPS)
    ff('-loop', '1', '-i', src, '-t', str(dur), '-vf',
       f"scale={W * 3}:{H * 3},zoompan=z='{z0}+({z1}-{z0})*on/{n}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d={n}:s={W}x{H}:fps={FPS},format=yuv420p",
       '-r', str(FPS), out)


def scroll(src, dur, out, y0=0.0, y1=0.4, width=W):
    """Real screen, slow vertical glide (y0..y1 = fraction of the scrollable height)."""
    ff('-loop', '1', '-i', src, '-t', str(dur), '-vf',
       f"scale={width}:-2,crop={W}:{H}:0:'(ih-{H})*({y0}+({y1}-{y0})*(t/{dur})*(t/{dur})*(3-2*t/{dur}))',format=yuv420p",
       '-r', str(FPS), out)


# 1 Hook
hook = card('hook', 'Your books deserve<br>a <em>beautiful</em> home', 'Book tracker · dark mode')
still_zoom(hook, 2.2, os.path.join(TMP, 'c0.mp4'), 1.0, 1.05)
# 2 Reveal: the real dashboard on a laptop (photo 01)
still_zoom(os.path.join(PH, '01-cover.jpg'), 2.4, os.path.join(TMP, 'c1.mp4'), 1.0, 1.1)
# 3 Dashboard overview: glide down the real dashboard
scroll(os.path.join(SH, 'm-dashboard.png'), 2.8, os.path.join(TMP, 'c2.mp4'), 0.0, 0.55)
# 4 Feature: bookshelves
scroll(os.path.join(SH, 'm-shelves.png'), 2.4, os.path.join(TMP, 'c3.mp4'), 0.0, 0.5)
# 5 Feature: monthly goals (moons)
still_zoom(os.path.join(PH, '05-monthly-goals.jpg'), 2.2, os.path.join(TMP, 'c4.mp4'), 1.02, 1.12)
# 6 Feature: cover gallery
scroll(os.path.join(SH, 'm-gallery.png'), 2.2, os.path.join(TMP, 'c5.mp4'), 0.0, 0.45)
seq = [('c0', 2.2), ('c1', 2.4), ('c2', 2.8), ('c3', 2.4), ('c4', 2.2), ('c5', 2.2)]
# 7 Lifestyle (optional, from Higgsfield): trimmed to 2.4 s, scaled/cropped to 4:3
life = os.environ.get('LIFESTYLE')
if life:
    ff('-i', life, '-t', '2.4', '-vf', f'scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},fps={FPS},format=yuv420p', '-an', os.path.join(TMP, 'c6.mp4'))
    seq.append(('c6', 2.4))
# 8 Final showcase
end = card('end', 'The Moonlit <em>Library</em>', 'Google Sheets + Excel · instant download', 104, (660, 150, 120))
still_zoom(end, 2.6, os.path.join(TMP, 'c9.mp4'), 1.06, 1.0)
seq.append(('c9', 2.6))

# Crossfade chain
inputs, filt, last, t = [], [], '[0:v]', 0.0
for i, (c, d) in enumerate(seq):
    inputs += ['-i', os.path.join(TMP, c + '.mp4')]
for i in range(1, len(seq)):
    t += seq[i - 1][1] - XF
    lab = f'[v{i}]'
    filt.append(f"{last}[{i}:v]xfade=transition={'fadeblack' if i == len(seq) - 1 else 'fade'}:duration={XF}:offset={t:.2f}{lab}")
    last = lab
total = sum(d for _, d in seq) - XF * (len(seq) - 1)
out = os.path.join(OUT, 'moonlit-book-tracker.mp4')
ff(*inputs, '-filter_complex', ';'.join(filt), '-map', last, '-c:v', 'libx264', '-crf', '18', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out)
for f in os.listdir(TMP):
    os.remove(os.path.join(TMP, f))
os.rmdir(TMP)
print(f'wrote {out} ({total:.1f} s)')
