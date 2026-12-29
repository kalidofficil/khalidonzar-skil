# Makes the blurred room ready to stand behind the desk: calmer and darker where the title is.   python3 moonlib-bg.py <folder with room_*.png> <assets>
import sys, os, numpy as np; from PIL import Image
O, A = sys.argv[1:3]
for k in ('night', 'plum', 'forest'):
    p = f'{O}/room_{k}.png'
    if not os.path.exists(p): continue
    im = np.asarray(Image.open(p).convert('RGB'), 'f4') / 255; H, W = im.shape[:2]; y, x = np.mgrid[0:H, 0:W]; u, v = x / W, y / H
    s = 1 - .35 * np.clip(np.hypot((u - .5) / .75, (v - .5) / .75) - .55, 0, 1); m = 1 - .74 * np.exp(-(((u - .5) / .30) ** 4 + ((v - .22) / .20) ** 4)); m *= s; Image.fromarray((im * m[..., None] * 255).clip(0, 255).astype('u1')).save(f'{A}/cut/_bg_{k}.png')
    m = (1 - .55 * (1 / (1 + np.exp((u - .47) / .04)))) * (1 - .6 * np.exp(-((v - .12) / .13) ** 4)); Image.fromarray((im * (m * s)[..., None] * 255).clip(0, 255).astype('u1')).save(f'{A}/cut/_bg_{k}-l.png'); print(k)   # -l: a quiet left side for a list
