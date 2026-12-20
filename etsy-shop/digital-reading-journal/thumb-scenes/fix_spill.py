# Removes the green screen's glow from the desk below the tablet. Wood is red > green > blue; the glow
# pushes green up towards red. Below Y_TOP (outside the screen) green is capped at the clean wood's
# green/red ratio, faded in over 80 px so no edge shows.
#   python3 fix_spill.py SCENE_3K.jpg COMPOSITE.jpg OUT.jpg Y_TOP
import sys, cv2, numpy as np
scene, comp, out, ytop = sys.argv[1], sys.argv[2], sys.argv[3], int(sys.argv[4])
S = cv2.imread(scene); R = cv2.imread(comp).astype(np.float32)
b, g, r = R[..., 0], R[..., 1], R[..., 2]
screen = cv2.inRange(cv2.cvtColor(S, cv2.COLOR_BGR2HSV), (35, 80, 60), (90, 255, 255))
screen = cv2.dilate(screen, np.ones((25, 25), np.uint8)) > 0
low = np.zeros(r.shape, bool); low[ytop:] = True
ratio = g[low] / np.maximum(r[low], 1)
k = float(np.percentile(ratio[r[low] > 40], 50))          # clean wood's green/red
cap = np.minimum(g, r * k)
w = np.zeros(r.shape, np.float32); w[ytop:] = np.clip(np.arange(r.shape[0] - ytop) / 80, 0, 1)[:, None]
w[screen] = 0; w = cv2.GaussianBlur(w, (0, 0), 6)
R[..., 1] = g * (1 - w) + cap * w
cv2.imwrite(out, np.clip(R, 0, 255).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 92]); print(out, 'k', round(k, 3))
