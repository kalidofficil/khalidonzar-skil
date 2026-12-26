# Cut line of every sticker picture (a smooth outline), so Blender can make a thick die-cut sticker from it.   python outlines.py <dir> [extra.png ...]
import sys, glob, json, os, numpy as np, cv2
d = sys.argv[1]; fs = sorted(glob.glob(d + '/*.png')) + sys.argv[2:]; os.makedirs(d + '/cut', exist_ok=True)
for f in fs:
    im = cv2.imread(f, cv2.IMREAD_UNCHANGED); a = im[..., 3].astype(np.float32) / 255; h, w = a.shape; k = max(h, w)
    if k < 900: s = 900 / k; im = cv2.resize(im, None, fx=s, fy=s, interpolation=cv2.INTER_CUBIC); a = im[..., 3].astype(np.float32) / 255; h, w = a.shape; k = max(h, w)
    m = cv2.GaussianBlur(a, (0, 0), k / 220) > .5
    m = cv2.morphologyEx(m.astype(np.uint8), cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (k // 14 | 1,) * 2))
    cs, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); out = []
    for c in cs:
        if cv2.contourArea(c) < .004 * w * h: continue
        p = c[:, 0, :].astype(np.float32); n = len(p); L = max(48, min(220, n // 9)); r = max(2, n // 260)
        ker = np.ones(2 * r + 1) / (2 * r + 1); q = np.stack([np.convolve(np.r_[p[-r:, i], p[:, i], p[:r, i]], ker, 'valid') for i in (0, 1)], 1)
        seg = np.r_[0, np.cumsum(np.linalg.norm(np.diff(np.r_[q, q[:1]], axis=0), axis=1))]; t = np.linspace(0, seg[-1], L, endpoint=False); qq = np.r_[q, q[:1]]
        q = np.stack([np.interp(t, seg, qq[:, i]) for i in (0, 1)], 1); out.append([[round(float(x / w), 5), round(float(1 - y / h), 5)] for x, y in q])
    al = a[..., None]; rgb = im[..., :3] * al + 255 * (1 - al); n = os.path.basename(f)[:-4].replace('pastel-', '')
    cv2.imwrite(f'{d}/cut/{n}.png', rgb.astype(np.uint8)); json.dump(dict(w=w, h=h, c=out), open(f'{d}/cut/{n}.json', 'w'))
print(len(fs))
