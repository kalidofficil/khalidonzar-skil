"""Put real planner pages onto the green screens of an AI mockup scene.

    python3 composite.py scene.jpg out.jpg page1.png [page2.png ...]

The scene must show tablet screens filled with flat chroma green (#00FF00). Each green area
(largest first, then sorted left to right) gets the next page, warped to the screen's four
corners. The page is the real planner page, so the photo shows the real product.
"""
import sys
import cv2
import numpy as np


def green_mask(img):
    hsv = cv2.cvtColor(img, cv2.COLOR_BGR2HSV)
    m = cv2.inRange(hsv, (40, 90, 70), (85, 255, 255))
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))
    return cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))


def quad(cnt):
    hull = cv2.convexHull(cnt)
    peri = cv2.arcLength(hull, True)
    for eps in (0.01, 0.02, 0.03, 0.05):
        ap = cv2.approxPolyDP(hull, eps * peri, True)
        if len(ap) == 4:
            return ap.reshape(4, 2).astype(np.float32)
    return cv2.boxPoints(cv2.minAreaRect(cnt)).astype(np.float32)


def order(pts):
    """Corners as top-left, top-right, bottom-right, bottom-left, following the screen's long side."""
    c = pts.mean(0)
    ang = np.arctan2(pts[:, 1] - c[1], pts[:, 0] - c[0])
    p = pts[np.argsort(ang)]  # clockwise from left
    i = np.argmin(p.sum(1))  # top-left = smallest x+y
    return np.roll(p, -i, 0)


def place(scene, page, q):
    h, w = scene.shape[:2]
    q = order(q)
    c = q.mean(0)  # grow the quad a little so the page covers the green right up to the bezel
    q = c + (q - c) * 1.012
    e = lambda a, b: np.linalg.norm(q[a] - q[b])
    screen_landscape = (e(0, 1) + e(2, 3)) > (e(1, 2) + e(3, 0))
    ph, pw = page.shape[:2]
    if screen_landscape != (pw > ph):  # rotate the page if the screen is turned the other way
        page = cv2.rotate(page, cv2.ROTATE_90_CLOCKWISE)
        ph, pw = page.shape[:2]
    src = np.float32([[0, 0], [pw, 0], [pw, ph], [0, ph]])
    M = cv2.getPerspectiveTransform(src, q)
    warped = cv2.warpPerspective(page, M, (w, h), flags=cv2.INTER_LANCZOS4)
    mask = np.zeros((h, w), np.uint8)
    cv2.fillConvexPoly(mask, q.astype(np.int32), 255)
    mask = cv2.GaussianBlur(mask, (3, 3), 0).astype(np.float32)[..., None] / 255
    out = scene.astype(np.float32) * (1 - mask) + warped.astype(np.float32) * mask
    return out.clip(0, 255).astype(np.uint8)


def despill(img, region):
    """Remove the green fringe left around the screens."""
    ring = cv2.dilate(region, np.ones((25, 25), np.uint8))
    b, g, r = [c.astype(np.int16) for c in cv2.split(img)]
    lim = np.maximum(b, r)
    g2 = np.where((ring > 0) & (g > lim + 12), lim, g)
    return cv2.merge([b, g2, r]).clip(0, 255).astype(np.uint8)


def main():
    scene_p, out_p, *pages = sys.argv[1:]
    scene = cv2.imread(scene_p)
    m = green_mask(scene)
    cnts, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    cnts = [c for c in sorted(cnts, key=cv2.contourArea, reverse=True) if cv2.contourArea(c) > 0.01 * m.size][:len(pages)]
    if len(cnts) < len(pages):
        sys.exit(f'found {len(cnts)} green screens, need {len(pages)}')
    cnts.sort(key=lambda c: cv2.boundingRect(c)[0])
    for c, pg in zip(cnts, pages):
        scene = place(scene, cv2.imread(pg), quad(c))
    scene = despill(scene, m)
    cv2.imwrite(out_p, scene, [cv2.IMWRITE_JPEG_QUALITY, 92])
    print(out_p, f'{len(pages)} screen(s)')


if __name__ == '__main__':
    main()
