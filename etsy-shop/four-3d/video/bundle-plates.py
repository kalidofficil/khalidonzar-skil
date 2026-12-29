# The plates of the Reading Bundle film.   python bundle-plates.py <assets> <out> <type|moon|write|print|all> <width> <samples> [threads]      (FILM_KEY=moon for the Moonlit Library app: home|lib|stats|rooms|add|jar|candle|rate|end)
# type/moon/write: a room with one white screen + a map that says which point of the screen each pixel shows (uv) + the depth, so the film can play the real pages on it.
# print/all: the empty room, then one plate for every thing that lands, each with its own cut-out mask, + the depth of the full picture.
import sys, os, inspect
VID = os.path.dirname(os.path.abspath(__file__)); F4D = os.path.dirname(VID); A, OUT, FILM_ = sys.argv[1:4]; WPX_, SPP_ = int(sys.argv[4]), int(sys.argv[5]); TH = int(sys.argv[6]) if len(sys.argv) > 6 else 0; os.makedirs(OUT, exist_ok=True)
from PIL import Image as PI
KEY_ = os.environ.get('FILM_KEY', 'bundle')   # which scene file: bundle.py or moon.py
for n in ('B-L-white', 'M-L-white', 'J-white', 'W-L-white', 'W-P-white'): PI.new('RGB', (64, 64), 'white').save(f'{A}/pages/{n}.png')
sys.argv = ['world.py', A, KEY_, 'none', OUT, str(WPX_), str(SPP_)] + (['{"threads": %d}' % TH] if TH else []); W3 = os.path.join(F4D, 'world.py')
exec(compile(open(W3).read().replace('os.path.abspath(__file__)', repr(W3), 1), 'four.py', 'exec'))
def shot(name, exr=False, **k):
    global OUT_; exec(compile(_b.replace('bpy.ops.render.render(write_still=True)', ''), 'render', 'exec'), globals())
    S.render.filepath = f'{OUTD}/{FILM_}-{name}'; [setattr(S.cycles if h in ('samples', 'use_denoising', 'use_adaptive_sampling', 'filter_width') else S.render, h, v) for h, v in k.items()]
    if exr: S.view_settings.view_transform = 'Raw'; S.render.image_settings.file_format = 'OPEN_EXR'; S.render.image_settings.color_depth = '32'
    bpy.ops.render.render(write_still=True); print('plate', name, flush=True)
    if exr: im = bpy.data.images.load(S.render.filepath + '.exr'); im.colorspace_settings.name = 'Non-Color'; w, h = im.size; a = np.empty(w * h * 4, 'f4'); im.pixels.foreach_get(a); np.save(f'{OUTD}/{FILM_}-{name}.npy', a.reshape(h, w, 4)[::-1, :, :3]); bpy.data.images.remove(im)
OUTD = OUT
def flat(name, f):
    """A material that is only light: f(nodes, links) gives the socket with the value."""
    m = bpy.data.materials.new(name); m.use_nodes = True; n, l = m.node_tree.nodes, m.node_tree.links; n.clear(); o = n.new('ShaderNodeOutputMaterial'); e = n.new('ShaderNodeEmission'); s = f(n, l)
    if s: l.new(s, e.inputs[0])
    else: e.inputs[0].default_value = (0, 0, 0, 1)
    l.new(e.outputs[0], o.inputs[0]); return m
def depth():
    def f(n, l): c = n.new('ShaderNodeCameraData'); d = n.new('ShaderNodeMath'); d.operation = 'DIVIDE'; d.inputs[1].default_value = 20; l.new(c.outputs['View Z Depth'], d.inputs[0]); return d.outputs[0]
    V = S.view_layers[0]; V.material_override = flat('dep', f); shot('depth', True, samples=8, use_denoising=False, use_adaptive_sampling=False); V.material_override = None
fn = FILM[FILM_]
if not inspect.isgeneratorfunction(fn):
    fn(); shot('room')
    white = [m for m in bpy.data.materials if m.use_nodes and any(x.type == 'TEX_IMAGE' and x.image and 'white' in x.image.name for x in m.node_tree.nodes)]; assert white, 'no white screen'
    def uvf(n, l): t = n.new('ShaderNodeTexCoord'); s = n.new('ShaderNodeSeparateXYZ'); c = n.new('ShaderNodeCombineXYZ'); l.new(t.outputs['UV'], s.inputs[0]); l.new(s.outputs[0], c.inputs[0]); l.new(s.outputs[1], c.inputs[1]); c.inputs[2].default_value = 1; return c.outputs[0]
    U, K = flat('uvm', uvf), flat('blk', lambda n, l: None); old = []
    for o in col.objects:
        for sl in getattr(o, 'material_slots', []): old.append((sl, sl.material)); sl.material = U if sl.material in white else K
    w = S.world; bg = [x for x in w.node_tree.nodes if x.type == 'BACKGROUND'] if w and w.use_nodes else []; st = [b.inputs[1].default_value for b in bg]; [setattr(b.inputs[1], 'default_value', 0) for b in bg]
    shot('uv', True, samples=48, use_denoising=False, use_adaptive_sampling=False)
    for sl, m in old: sl.material = m
    depth()
else:
    g = fn(); step = next(g); shot('0'); things = []
    while step:
        a = set(col.objects); step(); bpy.context.view_layer.update(); things.append([o for o in col.objects if o not in a]); step = next(g, None)
    for t in things: [setattr(o, 'hide_render', True) for o in t]
    for i, t in enumerate(things, 1): [setattr(o, 'hide_render', False) for o in t]; shot(str(i))
    depth(); allo = [o for o in col.objects if o.type != 'CAMERA']; W = flat('wht', lambda n, l: None); S.view_layers[0].material_override = W
    for i, t in enumerate(things, 1):
        for o in allo: o.hide_render = o not in t
        S.render.film_transparent = True; shot(f'm{i}', film_transparent=True, samples=24, use_denoising=False, use_adaptive_sampling=False)
