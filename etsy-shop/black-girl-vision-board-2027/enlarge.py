"""Sharp enlargement for small pictures: Real-ESRGAN general x4v3 (BSD-3) on the CPU. No credits, no upload.
Weights: g.pth = realesr-general-x4v3.pth, w.pth = realesr-general-wdn-x4v3.pth (github.com/xinntao/Real-ESRGAN, release v0.2.5.0),
in the folder named by SR_WEIGHTS. They are read without running any code from the file. Needs: pip install onnx onnxruntime numpy pillow
enlarge.py <scale> <strength 0-1> <out-dir> <files...>: sharp enlargement, mixed with plain Lanczos so that skin keeps its texture"""
import sys, os, zipfile, pickle, collections, time
import numpy as np, onnx, onnxruntime as ort
from onnx import helper as h, numpy_helper as nh, TensorProto as T
from PIL import Image
D = os.environ.get('SR_WEIGHTS', '.')
def load(p):
    z = zipfile.ZipFile(p); r = z.namelist()[0].split('/')[0]
    class U(pickle.Unpickler):
        def find_class(s, m, n):
            if (m, n) == ('collections', 'OrderedDict'): return collections.OrderedDict
            if n == '_rebuild_tensor_v2': return lambda st, off, size, stride, *a: np.frombuffer(st, '<f4', count=int(np.prod(size)), offset=off * 4).reshape(size)
            if n == 'FloatStorage': return 'f4'
            raise ValueError((m, n))
        def persistent_load(s, x): assert x[1] == 'f4'; return z.read(f'{r}/data/{x[2]}')
    d = U(z.open(f'{r}/data.pkl')).load(); return d.get('params', d)
def model():
    a, b = load(D + '/g.pth'), load(D + '/w.pth'); sd = {k: a[k] * .5 + b[k] * .5 for k in a}
    n, ini, x = [], [], 'x'; ks = sorted({int(k.split('.')[1]) for k in sd})
    for i in ks:
        w = sd[f'body.{i}.weight']
        if w.ndim == 4:
            ini += [nh.from_array(w.astype('f4'), f'w{i}'), nh.from_array(sd[f'body.{i}.bias'].astype('f4'), f'b{i}')]; n.append(h.make_node('Conv', [x, f'w{i}', f'b{i}'], [f'o{i}'], pads=[1] * 4))
        else: ini.append(nh.from_array(w.astype('f4').reshape(-1, 1, 1), f'w{i}')); n.append(h.make_node('PRelu', [x, f'w{i}'], [f'o{i}']))
        x = f'o{i}'
    ini.append(nh.from_array(np.array([1, 1, 4, 4], 'f4'), 'sc'))
    n += [h.make_node('DepthToSpace', [x], ['ps'], blocksize=4, mode='CRD'), h.make_node('Resize', ['x', '', 'sc'], ['nn'], mode='nearest', coordinate_transformation_mode='asymmetric', nearest_mode='floor'), h.make_node('Add', ['ps', 'nn'], ['y'])]
    g = h.make_graph(n, 'g', [h.make_tensor_value_info('x', T.FLOAT, [1, 3, None, None])], [h.make_tensor_value_info('y', T.FLOAT, [1, 3, None, None])], ini)
    m = h.make_model(g, opset_imports=[h.make_opsetid('', 13)]); m.ir_version = 8; o = ort.SessionOptions(); o.intra_op_num_threads = int(os.environ.get('SR_THREADS', 0)); return ort.InferenceSession(m.SerializeToString(), o, providers=['CPUExecutionProvider'])
def run(s, im, t=384, p=12):
    a = np.asarray(im, 'f4').transpose(2, 0, 1)[None] / 255; H, W = a.shape[2:]; o = np.zeros((3, H * 4, W * 4), 'f4')
    for y in range(0, H, t):
        for x in range(0, W, t):
            y0, x0, y1, x1 = max(0, y - p), max(0, x - p), min(H, y + t + p), min(W, x + t + p); r = s.run(None, {'x': a[:, :, y0:y1, x0:x1]})[0][0]
            ye, xe = min(H, y + t), min(W, x + t); o[:, y * 4:ye * 4, x * 4:xe * 4] = r[:, (y - y0) * 4:(ye - y0) * 4, (x - x0) * 4:(xe - x0) * 4]
    return Image.fromarray((o.clip(0, 1).transpose(1, 2, 0) * 255).round().astype('u1'))
if __name__ == '__main__':
    sc, st, out = float(sys.argv[1]), float(sys.argv[2]), sys.argv[3]; os.makedirs(out, exist_ok=True); s = model()
    for f in sys.argv[4:]:
        t0 = time.time(); im = Image.open(f).convert('RGB'); z = (round(im.width * sc), round(im.height * sc))
        Image.blend(im.resize(z, Image.LANCZOS), run(s, im).resize(z, Image.LANCZOS), st).save(f'{out}/{os.path.basename(f)}', quality=94); print(os.path.basename(f), z, round(time.time() - t0, 1), 's', flush=True)
