"""Frames for the v3 listing video (called by make_video_v3.mjs).
    python3 video_v3.py ASSET_DIR PROJECT_DIR OUT.mp4"""
import sys, json, subprocess
from PIL import Image, ImageDraw, ImageFilter

D, P, OUT = sys.argv[1:4]
W, H, FPS = 1920, 1440, 30
ease = lambda t: t * t * (3 - 2 * t)

def load(f):
    return Image.open(f).convert('RGB')

def kenburns(img, t, z0=1.0, z1=1.08, cx=0.5, cy=0.5):
    """Slow zoom: crop a shrinking 4:3 window around (cx, cy)."""
    z = z0 + (z1 - z0) * ease(t)
    iw, ih = img.size
    cw, ch = iw / z, ih / z
    x = min(max(cx * iw - cw / 2, 0), iw - cw)
    y = min(max(cy * ih - ch / 2, 0), ih - ch)
    return img.resize((W, H), Image.BICUBIC, box=(x, y, x + cw, y + ch))

# tap demo: the screen sits in the tablet drawn on demo-bg (x 1000..1860, y 110..1330)
taps = json.load(open(D + 'taps.json'))
pages = [load(f'{D}page{i}.png') for i in range(len(taps))]
bgs = [load(f'{D}demo-bg{i}.png') for i in range(4)]
SX, SY, SW = 1038, 160, 784  # screen box inside the tablet
SH = round(SW * 1080 / 810)
scaled = [p.resize((SW, SH), Image.LANCZOS) for p in pages]

def demo(t):
    """t in seconds within the demo (4 steps of 1.25 s): show page, tap ripple, slide to next page."""
    step = min(int(t / 1.25), 3)
    u = t - step * 1.25
    f = bgs[step].copy()
    cur, nxt = scaled[step], scaled[step + 1]
    if u < 0.85:
        f.paste(cur, (SX, SY))
        if u > 0.35:  # tap ripple on the real link
            k = (u - 0.35) / 0.5
            tp = taps[step]
            x, y = SX + tp['x'] * SW / 810, SY + tp['y'] * SH / 1080
            ov = Image.new('RGBA', (W, H), (0, 0, 0, 0))
            d = ImageDraw.Draw(ov)
            r = 18 + 46 * k
            d.ellipse((x - r, y - r, x + r, y + r), fill=(216, 111, 150, int(110 * (1 - k))), outline=(255, 255, 255, int(230 * (1 - k))), width=5)
            d.ellipse((x - 16, y - 16, x + 16, y + 16), fill=(216, 111, 150, 210))
            f = Image.alpha_composite(f.convert('RGBA'), ov).convert('RGB')
    else:  # slide the next page in from the right
        k = ease(min((u - 0.85) / 0.4, 1))
        off = round(SW * k)
        scr = Image.new('RGB', (SW, SH))
        scr.paste(cur.crop((off, 0, SW, SH)), (0, 0))
        scr.paste(nxt.crop((0, 0, off, SH)), (SW - off, 0)) if off else None
        f.paste(scr, (SX, SY))
    return f

def fade(a, b, k):
    return Image.blend(a, b, ease(k))

shots = {k: load(P + f) for k, f in {
    'hero': 'listing-photos-v3/01-v3-hero.jpg',
    'sections': 'listing-photos/00b-v3-sections.jpg',
    'stickers': 'listing-photos/00c-v3-stickers.jpg',
    'cozy': 'listing-photos-v3/04-v3-cozy.jpg',
    'night': 'listing-photos-v3/05-v3-vanity.jpg',
    'covers': 'listing-photos-v3/10-v3-covers.jpg',
}.items()}
end = load(D + 'end.png')

# timeline (seconds): each clip is (length, function of local t in 0..1)
clips = [
    (2.0, lambda t: kenburns(shots['hero'], t, 1.0, 1.06, .5, .45)),
    (5.0, lambda t: demo(t * 5.0)),
    (1.3, lambda t: kenburns(shots['sections'], t, 1.0, 1.05)),
    (1.2, lambda t: kenburns(shots['cozy'], t, 1.0, 1.05, .5, .5)),
    (1.3, lambda t: kenburns(shots['stickers'], t, 1.0, 1.06, .3, .55)),
    (1.2, lambda t: kenburns(shots['night'], t, 1.02, 1.08, .3, .5)),
    (1.2, lambda t: kenburns(shots['covers'], t, 1.0, 1.05)),
    (1.3, lambda t: kenburns(end, t, 1.0, 1.03)),
]
XF = 0.3  # crossfade length
ff = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                       '-c:v', 'libx264', '-preset', 'slow', '-crf', '20', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', OUT], stdin=subprocess.PIPE)
n = 0
for i, (ln, fn) in enumerate(clips):
    frames = round(ln * FPS)
    for j in range(frames):
        t = j / frames
        img = fn(t)
        if i + 1 < len(clips) and j >= frames - round(XF * FPS):  # crossfade into the next clip
            k = (j - (frames - round(XF * FPS))) / round(XF * FPS)
            img = fade(img, clips[i + 1][1](0), k)
        ff.stdin.write(img.tobytes())
        n += 1
ff.stdin.close()
ff.wait()
print(f'{n} frames, {n / FPS:.1f} s')
