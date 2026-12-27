"""Listing photos with people: the real pages and boards laid into pictures of the kit that had an empty wall, card or sheet of paper.
compose.py scene3d/plates/people <assets-dir> <out-dir>. The light of the room stays on the paper: result = page x (light of the plate)."""
import sys, numpy as np, cv2
P, A, O = sys.argv[1:4]; only = sys.argv[4:]
rd = lambda f: cv2.cvtColor(cv2.imread(f), cv2.COLOR_BGR2RGB).astype('f4') / 255
def wr(f, m): cv2.imwrite(f, cv2.cvtColor((m.clip(0, 1) * 255).round().astype('u1'), cv2.COLOR_RGB2BGR), [cv2.IMWRITE_JPEG_QUALITY, 95])
lin, srgb = lambda x: x ** 2.2, lambda x: np.clip(x, 0, 1) ** (1 / 2.2)
def warp(src, quad, shape, ss=2):
    """src laid on quad (TL, TR, BR, BL); returns picture and soft mask"""
    h, w = src.shape[:2]; H, W = shape[:2]; k = min(1, 1.6 * max(np.linalg.norm(np.subtract(quad[1], quad[0])), np.linalg.norm(np.subtract(quad[2], quad[1]))) * ss / max(w, h)); src = cv2.resize(src, None, fx=k, fy=k, interpolation=cv2.INTER_AREA) if k < 1 else src; h, w = src.shape[:2]
    M = cv2.getPerspectiveTransform(np.float32([[0, 0], [w, 0], [w, h], [0, h]]), np.float32(quad) * ss)
    im = cv2.warpPerspective(src, M, (W * ss, H * ss), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE); ma = cv2.warpPerspective(np.ones((h, w), 'f4'), M, (W * ss, H * ss), flags=cv2.INTER_LINEAR)
    return cv2.resize(im, (W, H), interpolation=cv2.INTER_AREA), cv2.resize(ma, (W, H), interpolation=cv2.INTER_AREA)[..., None]
def shadow(shape, quad, dx, dy, blur, a):
    m = np.zeros(shape[:2], 'f4'); cv2.fillPoly(m, [np.int32(np.float32(quad) + [dx, dy])], 1.0); return cv2.GaussianBlur(m, (0, 0), blur)[..., None] * a
def framed(im, f=.03, col=(.17, .1, .07), mat=0):
    """a thin wooden frame round the board"""
    h, w = im.shape[:2]; b = int(w * f); o = np.ones((h + 2 * b, w + 2 * b, 3), 'f4') * np.float32(col); rng = np.random.default_rng(1); g = cv2.GaussianBlur(rng.normal(0, 1, o.shape[:2]).astype('f4'), (0, 0), 2)[..., None]; o *= 1 + g * .5
    o[:b // 6] *= 1.8; o[:, :b // 6] *= 1.8; o[-b // 6:] *= .5; o[b - b // 7:b, b:-b] *= .45; o[b:b + h, b:b + w] = im
    s = np.zeros((h, w), 'f4'); s[:, :] = 1; t = int(w * .012); s[:t] *= np.linspace(.6, 1, t)[:, None]; s[:, :t] *= np.linspace(.6, 1, t)[None]; o[b:b + h, b:b + w] *= s[..., None]; return o
def wall():
    p = rd(P + '/wall.jpg'); k = p.shape[1] / 1660; q = [((x - 660) * k, (y - 282) * k) for x, y in ((1448, 372), (1900, 337), (1900, 762), (1448, 769))]
    L = lin(p).mean(-1); x0, y0, x1, y1 = [int(v) for v in (q[0][0], q[1][1], q[2][0], q[3][1])]; ref = np.percentile(L[y0:y1, x0:x1], 72); light = cv2.GaussianBlur(L, (0, 0), 3 * k)[..., None] / ref; tint = lin(p)[y0:y1, x0:x1].reshape(-1, 3).mean(0); tint = (tint / tint.max()) ** .55
    b = framed(rd(A + '/b1.jpg')); o = lin(p)
    for dx, dy, bl, a in ((9 * k, 7 * k, 9 * k, .42), (3 * k, 3 * k, 3 * k, .4)): o = o * (1 - shadow(p.shape, q, dx, dy, bl, a))
    im, m = warp(b, q, p.shape); im = lin(im) * light.clip(.35, 1.7) * tint * .86 + .006; o = o * (1 - m) + im * m; wr(O + '/wall.jpg', cv2.resize(srgb(o), (2700, round(2700 * p.shape[0] / p.shape[1])), interpolation=cv2.INTER_AREA))
def picture(id, border=.05, ar=None, py=.3):
    """a picture of the kit with a white edge, as it comes off the sheet"""
    im = rd(f'{A}/ph/{id}.jpg'); h, w = im.shape[:2]
    if ar: # crop to width / height
        if w / h > ar: c = int((w - h * ar) / 2); im = im[:, c:c + int(h * ar)]
        else: hh = int(w / ar); y = int((h - hh) * py); im = im[y:y + hh]
    b = int(max(im.shape[:2]) * border); return cv2.copyMakeBorder(im, b, b, b, b, cv2.BORDER_CONSTANT, value=(1, 1, 1))
def lay(o, src, quad, light=1, sh=((6, 8, 7, .45), (2, 2, 2, .4)), gain=.9, mask=None, tint=(1, .97, .93)):
    for dx, dy, bl, a in sh: o = o * (1 - shadow(o.shape, quad, dx, dy, bl, a) * (1 if mask is None else mask))
    im, m = warp(src, quad, o.shape); m = m if mask is None else m * mask; return o * (1 - m) + lin(im) * light * gain * np.float32(tint) * m
def cut():
    p = rd(P + '/cut.jpg'); o = lin(p); q = [(633, 720), (850, 633), (1034, 797), (818, 917)]; q = [(x * 2336 / 1500, y * 2336 / 1500) for x, y in q]
    hsv = cv2.cvtColor(p, cv2.COLOR_RGB2HSV); s, v = hsv[..., 1], hsv[..., 2]; paper = np.clip((v - .66) / .1, 0, 1) * np.clip((.36 - s) / .08, 0, 1); paper = cv2.GaussianBlur(cv2.morphologyEx(paper, cv2.MORPH_CLOSE, np.ones((5, 5))), (0, 0), 1)[..., None]
    L = o.mean(-1); light = (cv2.GaussianBlur(L, (0, 0), 1.2) / np.percentile(L[1000:1400, 1100:1500], 90))[..., None].clip(0, 1.1); o = lay(o, picture('04-11', .035, 1, .4), q, light, (), .95, paper)
    # what is already cut lies on the table round the bowl
    T = lambda x, y, w, d, r=0: [(x + a * w * np.cos(r) - b * d * 1.6 * np.sin(r) + (1 - b) * w * -.0 * a, y + b * d + a * w * np.sin(r) * .45) for a, b in ((-.42, -.5), (.42, -.5), (.5, .5), (-.5, .5))]
    for id, x, y, w, d, r in (('07-12', 400, 1440, 250, 105, .1), ('w:paid-in-full', 655, 1555, 440, 62, -.06), ('07-7', 285, 1585, 310, 140, -.12), ('w:my-girls-my-table', 1770, 1505, 500, 58, .05), ('08-3', 2110, 1625, 310, 140, .12), ('12-3', 1690, 1610, 290, 125, -.05)):
        src = rd(f'{A}/w/{id[2:]}.png') if id[1] == ':' else picture(id, .03, 1.25); o = lay(o, src, T(x, y, w, d, r), 1, gain=.62)
    wr(O + '/cut.jpg', srgb(o)[150:1686])
def talk():
    p = rd(P + '/talk.jpg'); o = lin(p); k = 2336 / 2212; hsv = cv2.cvtColor(p, cv2.COLOR_RGB2HSV); s, v = hsv[..., 1], hsv[..., 2]; paper = np.clip((v - .6) / .12, 0, 1) * np.clip((.26 - s) / .06, 0, 1); paper = cv2.GaussianBlur(paper, (0, 0), 1)[..., None]
    q = [(x * k, y * k) for x, y in ((955, 1182), (1322, 1153), (1508, 1297), (1076, 1332))]; L = o.mean(-1); light = (cv2.GaussianBlur(L, (0, 0), 1) / np.percentile(L[1240:1400, 1050:1500], 88))[..., None].clip(0, 1.08)
    o = lay(o, rd(f'{A}/p/1-13.jpg')[60:1980], q, light, (), .95, paper); wr(O + '/talk.jpg', srgb(o)[100:1636])
if __name__ == '__main__':
    for n in only or ['wall']: globals()[n](); print(n)
