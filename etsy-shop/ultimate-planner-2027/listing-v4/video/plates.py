# Path-traced layers for the two 3D listing videos (Blender Cycles, no AI pictures).
#   python plates.py <assets-dir> <out-dir> [width] [samples] [plate names...]
# The room is the one from ../world.py. Every layer (wall, tablet, vase, moon lamp, each sticker, each wall text) is rendered
# once on its own with the light split into groups, so film.js can move the camera, fly the stickers and change day into night.
import sys, os, json, time
VID = os.path.dirname(os.path.abspath(__file__)); W4 = os.path.dirname(VID)
A, OUT = sys.argv[1], sys.argv[2]; WPX, SPP = int(sys.argv[3]), int(sys.argv[4]); ONLY = sys.argv[5:]
argv = sys.argv; sys.argv = ['world.py', A, 'none', OUT, str(WPX), str(SPP)]
exec(compile(open(os.path.join(W4, 'world.py')).read().split("exec(open(HERE")[0].replace('os.path.abspath(__file__)', repr(os.path.join(W4, 'world.py'))), 'world.py', 'exec')); exec(open(os.path.join(W4, 'scenes.py')).read()); sys.argv = argv
os.makedirs(OUT, exist_ok=True)
import numpy as np
from bpy_extras.object_utils import world_to_camera_view
F = json.load(open(os.path.join(VID, 'films.json')))

# ---------- the set ----------
WY = 1.3; WHITE = '#EDEDED'
def made(fn):
    a = set(col.objects); r = fn(); bpy.context.view_layer.update(); return r, [o for o in col.objects if o not in a]
_, bg = made(lambda: room(F['wall'], F['shelf'], wy=WY, sf=.5, sh=.34)); bg = [o for o in bg if o.type == 'MESH']
light(WY)
tab, tablet_ = made(lambda: tablet('lilac-L-home', (0, 0, 0), F['tablet'], 0, 5)); tablet_ = [o for o in tablet_ if o.type == 'MESH']; scr = next(o for o in tablet_ if o.name.startswith('screen'))
_, vase_ = made(lambda: vase(-2.12, .3, s=1.0, seed=5)); vase_ = [o for o in vase_ if o.type != 'EMPTY']
_, moon_ = made(lambda: moonlamp(2.1, .32, .35)); mlight = next(o for o in moon_ if o.type == 'LIGHT'); moon_ = [o for o in moon_ if o.type == 'MESH']
STK = []
for n, x, y, z, h, a in F['stickers']:
    c, o = made(lambda: sticker(n, (x, y, z), h, (-6, 0, a) if y < 1 else (0, a, 0))); STK.append((n, c, [q for q in o if q.type == 'MESH'], h))
stk = [q for s in STK for q in s[2]]
# wall texts are rendered white; film.js gives them their colour, so one plate works by day and by night
TEXTS = {}
for name, lines in F['texts'].items(): TEXTS[name] = [text(s, f, size, WHITE, x, z, y, e, b, 1.0, fit=w) for s, f, size, x, z, y, e, b, w in lines]
texts = [x for v in TEXTS.values() for x in v]

# ---------- light groups ----------
vl = S.view_layers[0]; GROUPS = ('sun', 'room', 'candle', 'screen', 'lamp')
for g in GROUPS: vl.lightgroups.add(name=g)
S.world.lightgroup = 'room'
night_ = area((-4.4, -2.4, 4.6), (.3, .6, 1.2), 1.2, 210, (.62, .72, 1))   # cool light from the window, for the evening
for o in col.objects:
    if o.type == 'LIGHT': o.lightgroup = 'sun' if o.name.startswith('sun') else 'candle' if o is mlight else 'lamp' if o is night_ else 'room'
    if o.name.startswith('gobo'): o.hide_render = True          # leaf shadows are added live
for o in stk: o.lightgroup = 'room'
for o in moon_: o.lightgroup = 'candle'
scr.lightgroup = 'screen'
m = bpy.data.materials.new('light'); m.use_nodes = True; e = m.node_tree.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value = (1, .96, 1, 1); e.inputs[1].default_value = 1; m.node_tree.links.new(e.outputs[0], m.node_tree.nodes['Material Output'].inputs[0]); scr.data.materials[0] = m

# ---------- master camera: pinhole, a little wider than any shot ----------
FW, CZ, MID, D = 5.8, 2.05, 1.34, 8.9
c = bpy.data.cameras.new('c'); c.sensor_width = 36; c.lens = 36 * D / FW; c.shift_y = (MID - CZ) / FW
co = bpy.data.objects.new('c', c); col.objects.link(co); co.location = (0, -D - .12, CZ); co.rotation_euler = (math.pi / 2, 0, 0); S.camera = co
S.render.engine = 'CYCLES'; S.cycles.device = 'CPU'; S.cycles.use_denoising = False
S.cycles.max_bounces = 6; S.cycles.use_adaptive_sampling = True; S.cycles.adaptive_threshold = .04; S.cycles.sample_clamp_indirect = 4
S.render.film_transparent = True; S.render.use_persistent_data = True; S.view_settings.view_transform = 'Raw'; vl.cycles.denoising_store_passes = True
bpy.context.view_layer.update()

# ---------- compositor: denoise every light group ----------
ng = bpy.data.node_groups.new('comp', 'CompositorNodeTree'); S.compositing_node_group = ng; N_, L_ = ng.nodes, ng.links
rl = N_.new('CompositorNodeRLayers'); fo = N_.new('CompositorNodeOutputFile'); fo.directory = OUT
fo.format.media_type = 'MULTI_LAYER_IMAGE'; fo.format.file_format = 'OPEN_EXR_MULTILAYER'; fo.format.color_depth = '16'; fo.format.exr_codec = 'ZIP'
S.view_layers.update()
for g in GROUPS:
    dn = N_.new('CompositorNodeDenoise'); sock = next(x for x in rl.outputs if x.name.lower() in (f'combined_{g}', f'combined {g}'))
    L_.new(sock, dn.inputs['Image']); L_.new(rl.outputs['Denoising Albedo'], dn.inputs['Albedo']); L_.new(rl.outputs['Denoising Normal'], dn.inputs['Normal'])
    fo.file_output_items.new('RGBA', g); L_.new(dn.outputs[0], fo.inputs[g])
fo.file_output_items.new('FLOAT', 'alpha'); L_.new(rl.outputs['Alpha'], fo.inputs['alpha'])

# ---------- layers ----------
solid = bg + tablet_ + vase_ + moon_ + stk
def setup(show, hide=(), txt=()):
    for x in solid + texts: x.visible_camera = x in show or x in txt; x.hide_render = x in hide or (x in texts and x not in txt)
def bounds(objs, pad):
    p = [world_to_camera_view(S, co, x.matrix_world @ Vector(k)) for x in objs for k in x.bound_box]
    return [max(0, min(v.x for v in p) - pad), max(0, min(v.y for v in p) - pad), min(1, max(v.x for v in p) + pad), min(1, max(v.y for v in p) + pad)]
PL = {'bg': (bg, [], (), None), 'bg0': (bg, stk, (), None), 'tab': (tablet_, [], (), tablet_), 'vase': (vase_, [], (), vase_), 'moon': (moon_, [], (), moon_)}
for i, s in enumerate(STK): PL[f'b{i}'] = (s[2], [], (), s[2])
for k, v in TEXTS.items(): PL['t_' + k] = (bg, [], v, v); PL['t_' + k + '_m'] = ([], [], v, v)      # _m: the shape of the letters
meta = {'cam': list(co.location), 'D': D, 'FW': FW, 'MID': MID, 'CZ': CZ, 'plates': {}}; mf = os.path.join(OUT, 'meta.json')
if os.path.exists(mf): meta['plates'] = json.load(open(mf))['plates']

# ---------- geometry for the browser ----------
def geo():
    dg = bpy.context.evaluated_depsgraph_get(); parts, blob = [], b''
    def add(name, objs):
        nonlocal blob
        P, N, U = [], [], []
        for x in objs:
            e = x.evaluated_get(dg); me = e.to_mesh(); me.calc_loop_triangles(); mw = np.array(x.matrix_world); nm = np.linalg.inv(mw[:3, :3]).T
            v = np.empty(len(me.vertices) * 3, 'f4'); me.vertices.foreach_get('co', v); v = v.reshape(-1, 3) @ mw[:3, :3].T + mw[:3, 3]
            t = np.empty(len(me.loop_triangles) * 3, 'i4'); me.loop_triangles.foreach_get('vertices', t); lo = np.empty(len(t), 'i4'); me.loop_triangles.foreach_get('loops', lo)
            cn = np.empty(len(me.loops) * 3, 'f4'); me.corner_normals.foreach_get('vector', cn); cn = cn.reshape(-1, 3) @ nm.T; cn /= np.maximum(np.linalg.norm(cn, axis=1, keepdims=True), 1e-6)
            uv = np.zeros(len(me.loops) * 2, 'f4')
            if me.uv_layers: me.uv_layers[0].data.foreach_get('uv', uv)
            P.append(v[t]); N.append(cn[lo]); U.append(uv.reshape(-1, 2)[lo]); e.to_mesh_clear()
        P, N, U = (np.concatenate(k).astype('f4') for k in (P, N, U)); parts.append({'name': name, 'count': len(P), 'offset': len(blob)}); blob += P.tobytes() + N.tobytes() + U.tobytes()
    add('wall', [bg[0]]); add('shelf', [bg[1]]); add('body', [x for x in tablet_ if x is not scr]); add('screen', [scr]); add('vase', vase_); add('moon', moon_)
    for i, s in enumerate(STK): add(f'stk{i}', s[2])
    open(os.path.join(OUT, 'geo.bin'), 'wb').write(blob); w, h = tab['wh']; sw, sh = (w - .136) / 2, (h - .136) / 2; mw = scr.matrix_world
    json.dump({'parts': parts, 'screen': [list(mw @ Vector(p)) for p in ((-sw, -.0035, sh), (sw, -.0035, sh), (sw, -.0035, -sh), (-sw, -.0035, -sh))], 'moon': [2.1, .32, .4], 'wallY': WY,
               'sun': list(Vector((.62, .66, -.42)).normalized()), 'stk': [{'n': s[0], 'h': s[3], 'pos': list(s[1].location)} for s in STK]}, open(os.path.join(OUT, 'geo.json'), 'w'))
geo()

# soft layers need fewer pixels than edges and letters: (share of the full width, share of the samples)
def QUAL(k): return (1, .3) if k.endswith('_m') else (.6, .8) if k in ('bg', 'bg0') else (.85, .8) if k[0] == 'b' else (1, .8)
for name in ONLY or list(PL):
    qw, qs = QUAL(name); PW = round(WPX * qw / 8) * 8; r = S.render; r.resolution_x = PW; r.resolution_y = PW * 3 // 4; S.cycles.samples = max(8, round(SPP * qs))
    show, hide, txt, crop = PL[name]; setup(show, hide, txt); t0 = time.time(); bpy.context.view_layer.update(); w_, h_ = PW, PW * 3 // 4; bb = bounds(crop, .03 if name[:2] == 't_' else .012) if crop else [0, 0, 1, 1]
    if name.endswith('_m'): bb = meta['plates'][name[:-2]]
    bb = [math.floor(bb[0] * w_ + .001) / w_, math.floor(bb[1] * h_ + .001) / h_, math.ceil(bb[2] * w_ - .001) / w_, math.ceil(bb[3] * h_ - .001) / h_]
    r.use_border = bool(crop); r.use_crop_to_border = bool(crop); r.border_min_x, r.border_min_y, r.border_max_x, r.border_max_y = bb
    fo.file_name = name; r.filepath = os.path.join(OUT, '_' + name); bpy.ops.render.render(write_still=False)
    meta['plates'][name] = bb; json.dump(meta, open(mf, 'w')); print('PLATE', name, [round(x, 3) for x in bb], f'{time.time() - t0:.0f}s', flush=True)
