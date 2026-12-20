# Keys out the green tablet screen in a clip frame by frame and puts a real journal page on it.
# Frames are upscaled to 1920x1080 first so the page stays sharp. Hands and pencil stay on top.
#   python3 comp_video.py CLIP.mp4 PAGE.jpg OUT.mp4 [static]
import sys, subprocess, cv2, numpy as np
clip, page, out = sys.argv[1:4]; static = len(sys.argv) > 4
W, H = 1920, 1080
cap = cv2.VideoCapture(clip); fps = cap.get(cv2.CAP_PROP_FPS); frames = []
while True:
    ok, f = cap.read()
    if not ok: break
    frames.append(cv2.resize(f, (W, H), interpolation=cv2.INTER_LANCZOS4))
def green(f):
    hsv = cv2.cvtColor(f, cv2.COLOR_BGR2HSV)
    return cv2.inRange(hsv, (35, 70, 50), (90, 255, 255))
def order(p):
    s, d = p.sum(1), np.diff(p, axis=1)[:, 0]
    return np.float32([p[np.argmin(s)], p[np.argmin(d)], p[np.argmax(s)], p[np.argmax(d)]])
def quad(f):
    m = cv2.morphologyEx(green(f), cv2.MORPH_CLOSE, np.ones((15, 15), np.uint8))
    cs, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    h = cv2.convexHull(max(cs, key=cv2.contourArea))
    for e in np.linspace(.005, .08, 40):
        a = cv2.approxPolyDP(h, e * cv2.arcLength(h, True), True)
        if len(a) == 4: return order(a.reshape(4, 2).astype(np.float32))
    return order(cv2.boxPoints(cv2.minAreaRect(h)).astype(np.float32))
Q = np.array([quad(f) for f in frames])
if static: Q[:] = np.median(Q, axis=0)
else:  # smooth corner jitter over time
    k = 5; pad = np.pad(Q, ((k, k), (0, 0), (0, 0)), mode='edge')
    Q = np.array([np.median(pad[i:i + 2 * k + 1], axis=0) for i in range(len(Q))])
P = cv2.imread(page); ph, pw = P.shape[:2]
src = np.float32([[0, 0], [pw, 0], [pw, ph], [0, ph]])
ff = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', str(fps), '-i', '-',
                       '-c:v', 'libx264', '-crf', '16', '-pix_fmt', 'yuv420p', out], stdin=subprocess.PIPE)
for f, q in zip(frames, Q):
    c = q.mean(0); qq = c + (q - c) * 1.02          # reach just under the bezel edge
    M = cv2.getPerspectiveTransform(src, qq)
    warp = cv2.warpPerspective(P, M, (W, H), flags=cv2.INTER_AREA).astype(np.float32) * 0.94
    area = cv2.fillConvexPoly(np.zeros((H, W), np.uint8), qq.astype(np.int32), 255)
    area = cv2.dilate(area, np.ones((7, 7), np.uint8))
    F = f.astype(np.float32); b, g, r = F[..., 0], F[..., 1], F[..., 2]
    key = np.clip((g - np.maximum(r, b) - 12) / 40, 0, 1)          # 1 = green screen
    key = cv2.dilate(key, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7)))  # eat the green fringe on hand edges
    key = cv2.GaussianBlur(key, (0, 0), 1.6) * (area / 255)
    A = key[..., None]
    O = F * (1 - A) + warp * A
    o = O.copy(); mx = np.maximum(o[..., 0], o[..., 2]); sp = (o[..., 1] > mx) & (area > 0)
    o[..., 1][sp] = mx[sp]                                        # remove green fringe on hands
    ff.stdin.write(np.clip(o, 0, 255).astype(np.uint8).tobytes())
ff.stdin.close(); ff.wait(); print(out, len(frames), 'frames')
