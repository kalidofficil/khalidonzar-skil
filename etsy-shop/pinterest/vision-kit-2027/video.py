#!/usr/bin/env python3
"""Stop-motion video pins out of the frames of stop.sh: python3 video.py <frames-dir> <end-card.png> <out.mp4>
Frames: NN-0.png = piece NN is in the air, NN-1.png = piece NN is down. First a blink of the finished board, then it is built, then the end card."""
import glob, os, subprocess, sys
from PIL import Image
D, END, OUT = sys.argv[1:]; F = 24; W, H = 1080, 1620
im = lambda p: Image.open(p).convert('RGB').resize((W, H), Image.LANCZOS)
down = sorted(glob.glob(f'{D}/*-1.png')); last = im(down[-1]); end = Image.open(END).convert('RGBA').resize((W, H), Image.LANCZOS)
p = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(F), '-i', '-', '-c:v', 'libx264', '-crf', '17', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', OUT], stdin=subprocess.PIPE)
n = 0
def put(i, k):
    global n; b = i.tobytes()
    for _ in range(k): p.stdin.write(b); n += 1
def zoom(i, z):
    w, h = W / z, H / z; return i.resize((W, H), Image.BICUBIC, box=((W - w) / 2, (H - h) / 2, (W + w) / 2, (H + h) / 2))
put(last, 20); put(im(down[0]), 7); N = len(down) - 1
for k in range(1, N + 1):
    a = f'{D}/{k:02d}-0.png'; hold = 7 if k < 4 else 5 if k < N - 6 else 6      # a little slower at the start and at the end
    if os.path.exists(a): put(im(a), 3)
    put(im(down[k]), hold)
E_ = 78
for k in range(E_):                                                          # slow push in, the end card fades in
    f = zoom(last, 1 + .035 * (k / E_)); a = min(1, max(0, (k - 14) / 12))
    if a: c = end.copy(); c.putalpha(end.getchannel('A').point(lambda v: int(v * a))); f.paste(c, (0, 0), c)
    put(f, 1)
p.stdin.close(); p.wait(); print(OUT, round(n / F, 1), 's', os.path.getsize(OUT) // 1024, 'KB')
