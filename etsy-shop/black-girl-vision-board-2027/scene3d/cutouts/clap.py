#!/usr/bin/env python3
"""The clapping woman for thumbnail B: python3 clap.py <BiRefNet .onnx> <big picture 2336x1752> <out clap3.png>
Mask from the model, a clean edge without the dark theatre behind her, and a small colour gain so that her skin in the
warm light of the 3D room is the same as in the picture (measured: cheek 211 138 100). Do not lift it: her skin must not get lighter."""
import sys, numpy as np, onnxruntime as ort, cv2
from PIL import Image
model, src, out = sys.argv[1:4]
pic = Image.open(src).convert('RGB').crop((1150, 330, 2230, 1752)); a = np.asarray(pic.resize((1024, 1024), Image.LANCZOS)).astype('f4') / 255; a = (a - [.485, .456, .406]) / [.229, .224, .225]
o = ort.SessionOptions(); o.enable_cpu_mem_arena = False; o.enable_mem_pattern = False; o.intra_op_num_threads = 4
s = ort.InferenceSession(model, o, providers=['CPUExecutionProvider']); p = s.run(None, {s.get_inputs()[0].name: a.transpose(2, 0, 1)[None].astype('f4')})[-1][0, 0]; p = 1 / (1 + np.exp(-p))
A = cv2.resize(p.astype('f4'), pic.size, interpolation=cv2.INTER_CUBIC).clip(0, 1); im = np.asarray(pic).astype('f4')
# only her, not the hand of the woman next to her
n, l, st, _ = cv2.connectedComponentsWithStats((A > .3).astype('u1'), 8); k = 1 + st[1:, 4].argmax(); A *= cv2.dilate((l == k).astype('u1'), np.ones((5, 5))).astype('f4')
# the edge a little further inside, colours at the edge taken from inside
B = np.clip((cv2.GaussianBlur(A, (0, 0), 1.6) - .62) / .3, 0, 1); B = B * B * (3 - 2 * B)
core = cv2.erode((A > .97).astype('u1'), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9))).astype('f4'); num = np.zeros_like(im); den = np.zeros(A.shape, 'f4')
for r in (2, 4, 8, 16): g = cv2.GaussianBlur(core, (0, 0), r); w = np.where(den < 1e-3, 1, 0) * (g > 1e-3); num += cv2.GaussianBlur(im * core[..., None], (0, 0), r) / np.maximum(g, 1e-4)[..., None] * w[..., None]; den += w
fg = np.where(den[..., None] > 0, num, im); t = cv2.GaussianBlur(core, (0, 0), 1.5)[..., None]; x = (im * t + (.45 * im + .55 * fg) * (1 - t)) / 255
lum = x.mean(2, keepdims=True); x = np.clip(x * (1 + .14 * np.exp(-lum * 3.2)), 0, 1); x = np.clip((x - .5) * 1.02 + .503, 0, 1) * np.array([1.0, .985, .965]); x = np.clip(x + .35 * (x - cv2.GaussianBlur(x.astype('f4'), (0, 0), 1.4)), 0, 1)
c = np.dstack([(x * 255).astype('u1') * np.array([.895, .958, 1.085]), B * 255]).clip(0, 255).astype('u1'); ys, xs = np.where(B > .02); Image.fromarray(c[ys.min():ys.max() + 1, xs.min():xs.max() + 1]).save(out)
