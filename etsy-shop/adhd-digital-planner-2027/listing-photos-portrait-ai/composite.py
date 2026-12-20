import cv2, numpy as np, sys
import os
D = ''
def comp(scene, page, out, dim=1.0, glare=0.10):
    S = cv2.imread(D + scene); P = cv2.imread(D + page)
    hsv = cv2.cvtColor(S, cv2.COLOR_BGR2HSV)
    m = cv2.inRange(hsv, (35, 80, 60), (90, 255, 255))
    n, lab, st, _ = cv2.connectedComponentsWithStats(m)
    k = 1 + np.argmax(st[1:, cv2.CC_STAT_AREA]); m = np.where(lab == k, 255, 0).astype(np.uint8)
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))
    cnt = max(cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)[0], key=cv2.contourArea)
    hull = cv2.convexHull(cnt); peri = cv2.arcLength(hull, True)
    for e in np.linspace(.01, .1, 40):
        q = cv2.approxPolyDP(hull, e * peri, True)
        if len(q) == 4: break
    q = q[:, 0, :].astype(np.float64)
    q = q[np.argsort(np.arctan2(q[:, 1] - q[:, 1].mean(), q[:, 0] - q[:, 0].mean()))]  # clockwise on screen (y down)
    # top = the shorter (portrait) or longer (landscape) edge that is higher in the picture (the far edge); then TL, TR, BR, BL
    L = [np.linalg.norm(q[(i + 1) % 4] - q[i]) for i in range(4)]
    # a landscape page (wider than tall) sits on a landscape screen, so there the top is the LONGER edge
    land = P.shape[1] > P.shape[0]
    short = [i for i in range(4) if (L[i] >= L[(i + 1) % 4] if land else L[i] <= L[(i + 1) % 4])] or [0]
    i0 = min(short, key=lambda i: (q[i][1] + q[(i + 1) % 4][1]))
    c = [q[(i0 + k) % 4] for k in range(4)]
    cnt = cnt[:, 0, :].astype(np.float64)
    lines = []
    for i in range(4):
        a, b = c[i], c[(i + 1) % 4]; v = b - a; Ln = np.linalg.norm(v); u = v / Ln; nrm = np.array([-u[1], u[0]])
        t = (cnt - a) @ u; dist = np.abs((cnt - a) @ nrm)
        sel = cnt[(t > .15 * Ln) & (t < .85 * Ln) & (dist < 25)]
        vx, vy, x0, y0 = cv2.fitLine(sel.astype(np.float32), cv2.DIST_HUBER, 0, .01, .01).ravel()
        n2 = np.array([-vy, vx]); keep = np.abs((sel - [x0, y0]) @ n2) < 4
        if keep.sum() > 50: vx, vy, x0, y0 = cv2.fitLine(sel[keep].astype(np.float32), cv2.DIST_L2, 0, .01, .01).ravel()
        lines.append((np.array([x0, y0]), np.array([vx, vy])))
    def inter(l1, l2):
        (p, r), (q, s_) = l1, l2; A = np.array([r, -s_]).T; t = np.linalg.solve(A, q - p); return p + t[0] * r
    C = np.array([inter(lines[3], lines[0]), inter(lines[0], lines[1]), inter(lines[1], lines[2]), inter(lines[2], lines[3])], np.float32)
    h, w = P.shape[:2]
    M = cv2.getPerspectiveTransform(np.float32([[0, 0], [w, 0], [w, h], [0, h]]), C)
    W = cv2.warpPerspective(P, M, (S.shape[1], S.shape[0]), flags=cv2.INTER_AREA, borderMode=cv2.BORDER_REPLICATE)
    mm = cv2.dilate(m, np.ones((5, 5), np.uint8))
    alpha = cv2.GaussianBlur(mm, (5, 5), 0).astype(np.float32)[..., None] / 255
    Wf = W.astype(np.float32) * dim
    # soft diagonal glare across the screen
    yy, xx = np.mgrid[0:S.shape[0], 0:S.shape[1]].astype(np.float32)
    g = np.clip(1 - np.abs((xx - C[0][0]) * .6 + (yy - C[0][1]) - (C[2][1] - C[0][1]) * .35) / ((C[2][1] - C[0][1]) * .45), 0, 1)
    Wf = Wf + 255 * glare * g[..., None] * (1 - Wf / 255)
    R = S.astype(np.float32) * (1 - alpha) + Wf * alpha
    # remove green spill near the edge
    ring = (cv2.dilate(mm, np.ones((9, 9), np.uint8)) > 0) & (mm == 0)
    R[ring, 1] = np.minimum(R[ring, 1], (R[ring, 0] + R[ring, 2]) / 2)
    # remove green reflection on the desk under the screen (only below the screen, inside its width)
    x0, x1 = int(min(C[:, 0])) - 40, int(max(C[:, 0])) + 40; yb = int(max(C[:, 1])); y1 = min(S.shape[0], yb + int(.25 * S.shape[0]))
    reg = R[yb:y1, max(0, x0):x1]; outm = mm[yb:y1, max(0, x0):x1] == 0
    mx = np.maximum(reg[..., 0], reg[..., 2]); sp = (reg[..., 1] > mx + 6) & outm
    reg[sp, 1] = mx[sp] + 2
    cv2.imwrite(D + out, np.clip(R, 0, 255).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 92])
    print(out, C.round(1).tolist())
if __name__ == '__main__':
    # python3 composite.py SCENE.png PAGE.jpg OUT.jpg [dim 0-1] [glare 0-1]
    a = sys.argv[1:]
    comp(a[0], a[1], a[2], float(a[3]) if len(a) > 3 else 0.96, float(a[4]) if len(a) > 4 else 0.08)
