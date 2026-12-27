# cells.py <model> <sheet-dir> <out>: every sheet = 4 x 3 objects; four cells go through the model together
import sys, os, glob, numpy as np, onnxruntime as ort, cv2
from PIL import Image
m, sd, out = sys.argv[1:4]; os.makedirs(out, exist_ok=True)
o = ort.SessionOptions(); o.enable_cpu_mem_arena = False; o.enable_mem_pattern = False; o.intra_op_num_threads = 4; s = ort.InferenceSession(m, o, providers=['CPUExecutionProvider']); inp = s.get_inputs()[0].name
C = [(f, r, c) for f in sorted(glob.glob(sd + '/*.jpg')) for r in range(3) for c in range(4)]
nm = lambda t: f"{os.path.basename(t[0])[:-4]}-{t[1] * 4 + t[2] + 1:02d}"; C = [t for t in C if not os.path.exists(f'{out}/{nm(t)}.png')]
cache = {}
def cell(t):
    if t[0] not in cache: cache[t[0]] = Image.open(t[0]).convert('RGB')
    I = cache[t[0]]; w, h = I.width / 4, I.height / 3; return np.asarray(I.crop((round(t[2] * w), round(t[1] * h), round(t[2] * w) + 584, round(t[1] * h) + 584)))
for q in range(0, len(C), 4):
    T = C[q:q + 4]; X = [cell(t) for t in T]; X += [np.full((584, 584, 3), 222, 'u1')] * (4 - len(X)); M = np.vstack([np.hstack(X[:2]), np.hstack(X[2:])])
    a = np.asarray(Image.fromarray(M).resize((1024, 1024), Image.LANCZOS)).astype('f4') / 255; a = (a - [.485, .456, .406]) / [.229, .224, .225]
    p = 1 / (1 + np.exp(-s.run(None, {inp: a.transpose(2, 0, 1)[None].astype('f4')})[-1][0, 0])); P = cv2.resize(p.astype('f4'), (1168, 1168), interpolation=cv2.INTER_CUBIC).clip(0, 1)
    for i, t in enumerate(T):
        y, x = i // 2 * 584, i % 2 * 584; A = P[y:y + 584, x:x + 584]; I = X[i].astype('f4'); A = np.where(A > .97, 1, np.where(A < .03, 0, A))
        w = cv2.GaussianBlur((A > .95).astype('f4'), (0, 0), 4)[..., None]; fg = cv2.GaussianBlur(I * (A > .95)[..., None].astype('f4'), (0, 0), 4) / np.maximum(w, 1e-3); k = np.clip((A[..., None] - .5) / .45, 0, 1); I = np.where(w > 1e-2, I * k + fg * (1 - k), I)
        Image.fromarray(np.dstack([I.clip(0, 255), A * 255]).astype('u1')).save(f'{out}/{nm(t)}.png')
    print(q + len(T), 'of', len(C), flush=True)
print('ALLDONE')
