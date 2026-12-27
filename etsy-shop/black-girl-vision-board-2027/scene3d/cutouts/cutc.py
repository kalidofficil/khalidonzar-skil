import sys, numpy as np, onnxruntime as ort, cv2
from PIL import Image
# cut.py <model.onnx> <out-dir> <files...>  soft alpha at full size + foreground colours without the old background
m, out, files = sys.argv[1], sys.argv[2], sys.argv[3:]
o = ort.SessionOptions(); o.enable_cpu_mem_arena = False; o.enable_mem_pattern = False; o.intra_op_num_threads = 4; s = ort.InferenceSession(m, o, providers=['CPUExecutionProvider']); inp = s.get_inputs()[0].name
import os
for f in files:
    if os.path.exists(f"{out}/{f.split(chr(47))[-1][:-4]}.png"): continue
    im = Image.open(f).convert('RGB'); a = np.asarray(im.resize((1024, 1024), Image.LANCZOS)).astype('f4') / 255
    if 'isnet' in m: a = (a - .5)
    else: a = (a - [.485, .456, .406]) / [.229, .224, .225]
    p = s.run(None, {inp: a.transpose(2, 0, 1)[None].astype('f4')})[0 if 'isnet' in m else -1][0, 0]
    if 'isnet' not in m: p = 1 / (1 + np.exp(-p))
    p = (p - p.min()) / (p.max() - p.min()); A = cv2.resize(p.astype('f4'), im.size, interpolation=cv2.INTER_CUBIC).clip(0, 1)
    g = cv2.cvtColor(np.asarray(im), cv2.COLOR_RGB2GRAY).astype('f4') / 255; r = 14; e = 1e-4; bx = lambda x: cv2.boxFilter(x, -1, (2 * r + 1,) * 2)  # guided filter: hair follows the photo
    mg, mp = bx(g), bx(A); cov = bx(g * A) - mg * mp; var = bx(g * g) - mg * mg; k = cov / (var + e); b = mp - k * mg; G = (bx(k) * g + bx(b)).clip(0, 1); edge = ((A > .02) & (A < .98)).astype('f4'); edge = cv2.GaussianBlur(cv2.dilate(edge, np.ones((9, 9))), (0, 0), 4); A = A * (1 - edge) + G * edge
    I = np.asarray(im).astype('f4'); solid = (A > .95).astype('f4'); w = cv2.GaussianBlur(solid, (0, 0), 9)[..., None]; fg = cv2.GaussianBlur(I * solid[..., None], (0, 0), 9) / np.maximum(w, 1e-3); t = np.clip((A[..., None] - .5) / .45, 0, 1); C = np.where(w > 1e-3, I * t + fg * (1 - t), I)
    n = f.split('/')[-1][:-4]; Image.fromarray(np.dstack([C.clip(0, 255), A * 255]).astype('u1')).save(f'{out}/{n}.png'); print(n, im.size, flush=True)
