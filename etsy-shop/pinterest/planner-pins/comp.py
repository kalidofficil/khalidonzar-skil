# Puts a real planner page on the tablet screen of an AI scene (screen corners picked by hand: TL TR BR BL).
#   python3 comp.py SCENE PAGE OUT x1,y1 x2,y2 x3,y3 x4,y4
import sys, cv2, numpy as np
S = cv2.imread(sys.argv[1]); P = cv2.imread(sys.argv[2]); out = sys.argv[3]
C = np.float32([list(map(float, p.split(','))) for p in sys.argv[4:8]])
h, w = P.shape[:2]
M = cv2.getPerspectiveTransform(np.float32([[0, 0], [w, 0], [w, h], [0, h]]), C)
ss = 3  # supersample for clean edges
big = cv2.warpPerspective(P, M @ np.diag([1, 1, 1]), (S.shape[1], S.shape[0]), flags=cv2.INTER_AREA)
# rounded-corner mask, softened
m = np.zeros((h * ss, w * ss), np.uint8); r = int(0.025 * w * ss)
cv2.rectangle(m, (r, 0), (w * ss - r, h * ss), 255, -1); cv2.rectangle(m, (0, r), (w * ss, h * ss - r), 255, -1)
for cx, cy in [(r, r), (w * ss - r, r), (w * ss - r, h * ss - r), (r, h * ss - r)]: cv2.circle(m, (cx, cy), r, 255, -1)
m = cv2.resize(m, (w, h), interpolation=cv2.INTER_AREA)
mask = cv2.warpPerspective(m, M, (S.shape[1], S.shape[0])).astype(np.float32) / 255
mask = cv2.GaussianBlur(mask, (0, 0), 0.8)[..., None]
# match the scene's light: a soft gradient of the scene's own brightness over the screen, plus faint glare
g = cv2.GaussianBlur(cv2.cvtColor(S, cv2.COLOR_BGR2GRAY).astype(np.float32), (0, 0), 60) / 255
shade = np.clip(0.9 + 0.12 * (g - g[mask[..., 0] > .5].mean()) / max(g.std(), 1e-3) * 0.25, 0.86, 1.02)[..., None]
R = big.astype(np.float32) * shade * 0.97 + 8
yy, xx = np.mgrid[0:S.shape[0], 0:S.shape[1]]
gl = np.clip(1 - np.abs((xx - yy * 0.6) - (C[:, 0].mean() - C[:, 1].mean() * 0.6) + 180) / 260, 0, 1)[..., None] * 18
R = R + gl
O = S.astype(np.float32) * (1 - mask) + np.clip(R, 0, 255) * mask
cv2.imwrite(out, O.astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 93]); print(out)
