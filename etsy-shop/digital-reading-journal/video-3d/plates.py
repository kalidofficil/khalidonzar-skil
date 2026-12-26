# Path-traced plates for the 3D listing videos (Blender Cycles, no AI images).
#   python plates.py <assets-dir> <out-dir> <width> <samples> <film name in films.json> [plate names...]
# The scene is the one from thumb-3d/scene.py. Every layer (wall, tablet, candle, each book, each wall text) is rendered
# on its own, with the light split into groups (sun, room, candle, screen), so film.js can move the camera, fly the
# books, sway the leaf shadows and turn day into evening without rendering 900 full frames.
import sys, os, json, struct
HERE = os.path.dirname(os.path.abspath(__file__)); T3 = os.path.join(HERE, '..', 'thumb-3d')
A, OUT = sys.argv[1], sys.argv[2]; WPX, SPP = int(sys.argv[3]), int(sys.argv[4]); O = json.load(open(os.path.join(HERE, 'films.json')))[sys.argv[5]]; ONLY = sys.argv[6:] or O['plates']
src = open(os.path.join(T3, 'scene.py')).read().split('# ---------- camera: level')[0]
opt = dict(O.get('scene', {})); opt.update(pen=False, lines=[])
argv = sys.argv; sys.argv = ['scene.py', A, OUT, str(WPX), str(SPP), json.dumps(opt)]
exec(compile(src.replace('os.path.abspath(__file__)', repr(os.path.join(T3, 'scene.py'))), 'scene.py', 'exec')); sys.argv = argv
os.makedirs(OUT, exist_ok=True)
import numpy as np
from bpy_extras.object_utils import world_to_camera_view

# ---------- light groups ----------
vl = S.view_layers[0]; GROUPS = ('sun', 'room', 'candle', 'screen', 'lamp')
for g in GROUPS: vl.lightgroups.add(name=g)
W.lightgroup = 'room'
area('lamp', (-3.6, -1.5, 3.3), (.3, 1.2, 1.7), .7, 150, (1, .64, .44))   # a warm lamp, for the evening
for o in col.objects:
    if o.type == 'LIGHT': o.lightgroup = {'sun': 'sun', 'fl': 'candle', 'lamp': 'lamp'}.get(o.name, 'room')
    if o.name.startswith('gobo'): o.hide_render = True          # leaf shadows are added live
    if o.name.startswith('flame'): o.hide_render = True         # the flame is drawn live
    if o.name.startswith('screen'): o.lightgroup = 'screen'
pl.energy = 14; po.location.z -= .06
bpy.data.materials['wax'].node_tree.nodes['Principled BSDF'].inputs['Subsurface Weight'].default_value = .5
n = scr.node_tree.nodes; [n.remove(x) for x in list(n) if x.bl_idname == 'ShaderNodeTexImage']; em.inputs[0].default_value = (1, .9, .94, 1); em.inputs['Strength'].default_value = 1

# ---------- master camera: pinhole, a little wider than any shot ----------
FW, CZ, MID, D = O.get('fw', 5.8), 2.05, O.get('mid', 1.43), 8.9
c = bpy.data.cameras.new('c'); c.sensor_width = 36; c.lens = 36 * D / FW; c.shift_y = (MID - CZ) / FW
co = bpy.data.objects.new('c', c); col.objects.link(co); co.location = (0, -D - .12, CZ); co.rotation_euler = (math.pi / 2, 0, 0); S.camera = co
S.render.engine = 'CYCLES'; S.cycles.device = 'CPU'; S.cycles.samples = SPP; S.cycles.use_denoising = False
S.cycles.max_bounces = 6; S.cycles.use_adaptive_sampling = True; S.cycles.adaptive_threshold = .04; S.cycles.sample_clamp_indirect = 4
S.render.film_transparent = True; S.render.resolution_x = WPX; S.render.resolution_y = WPX * 3 // 4; S.render.use_persistent_data = True
S.view_settings.view_transform = 'Raw'; vl.cycles.denoising_store_passes = True
bpy.context.view_layer.update()

# ---------- wall texts (each is its own plate) ----------
tm = mat('title', TITLE, .62); sm = mat('sub', SUB, .6); ty = WY - .017; TEXTS = {}
for name, lines in O.get('texts', {}).items():
    TEXTS[name] = [text(s, f, size, tm if m == 't' else sm, x, z, ty, .012, .005, tr) for s, f, size, m, x, z, tr in lines]

# ---------- compositor: denoise every light group ----------
ng = bpy.data.node_groups.new('comp', 'CompositorNodeTree'); S.compositing_node_group = ng; N_, L_ = ng.nodes, ng.links
rl = N_.new('CompositorNodeRLayers'); fo = N_.new('CompositorNodeOutputFile'); fo.directory = OUT
fo.format.media_type = 'MULTI_LAYER_IMAGE'; fo.format.file_format = 'OPEN_EXR_MULTILAYER'; fo.format.color_depth = '16'; fo.format.exr_codec = 'ZIP'
S.view_layers.update()
names = [x.name for x in rl.outputs]
for g in GROUPS:
    dn = N_.new('CompositorNodeDenoise'); sock = next(x for x in rl.outputs if x.name.lower() in (f'combined_{g}', f'combined {g}'))
    L_.new(sock, dn.inputs['Image']); L_.new(rl.outputs['Denoising Albedo'], dn.inputs['Albedo']); L_.new(rl.outputs['Denoising Normal'], dn.inputs['Normal'])
    fo.file_output_items.new('RGBA', g); L_.new(dn.outputs[0], fo.inputs[g])
fo.file_output_items.new('FLOAT', 'alpha'); L_.new(rl.outputs['Alpha'], fo.inputs['alpha'])

# ---------- layers ----------
def tree(o): return [o] + [y for x in o.children for y in tree(x)]
books = [bpy.data.objects[f'book{i}'] for i in range(len(B))]; BOOK = [[x for x in tree(b) if x.type == 'MESH'] for b in books]
allbooks = [x for b in BOOK for x in b]
bg = [bpy.data.objects[k] for k in ('wall', 'shelf')] + [x for x in col.objects if x.type == 'FONT' and x.name.startswith('256')]; tablet = [x for x in tree(bpy.data.objects['tablet']) if x.type == 'MESH']; candle = [bpy.data.objects[k] for k in ('jar', 'wax', 'wick')]
texts = [x for v in TEXTS.values() for x in v]; solid = bg + tablet + candle + allbooks

def setup(show, hide=(), txt=()):
    for x in solid + texts: x.visible_camera = x in show or x in txt; x.hide_render = x in hide or (x in texts and x not in txt)

def bounds(objs, pad=.012):
    p = [world_to_camera_view(S, co, x.matrix_world @ Vector(k)) for x in objs for k in x.bound_box]
    return [max(0, min(v.x for v in p) - pad), max(0, min(v.y for v in p) - pad), min(1, max(v.x for v in p) + pad), min(1, max(v.y for v in p) + pad)]

PL = {'bg': (bg, [], (), None), 'bg0': (bg, allbooks, (), None), 'tab': (tablet, [], (), tablet), 'candle': (candle, [], (), candle), 'books': (allbooks, [], (), allbooks)}
for i, b in enumerate(BOOK): PL[f'b{i}'] = (b, [], (), b); PL[f'a{i}'] = (b, [x for x in allbooks if x not in b], (), b)
for k, v in TEXTS.items(): PL['t_' + k] = (bg, allbooks if O.get('nobooks', {}).get(k) else [], v, v)
meta = {'cam': [co.location.x, co.location.y, co.location.z], 'D': D, 'FW': FW, 'MID': MID, 'CZ': CZ, 'w': WPX, 'h': WPX * 3 // 4, 'plates': {}}
mf = os.path.join(OUT, 'meta.json')
if os.path.exists(mf): meta['plates'] = json.load(open(mf))['plates']

# ---------- geometry for the browser: world positions + normals, one block per part ----------
def geo():
    dg = bpy.context.evaluated_depsgraph_get(); parts, blob = [], b''
    def add(name, layer, objs):
        nonlocal blob
        P, N, U = [], [], []
        for x in objs:
            e = x.evaluated_get(dg); me = e.to_mesh(); me.calc_loop_triangles(); mw = np.array(x.matrix_world); nm = np.linalg.inv(mw[:3, :3]).T
            co_ = np.empty(len(me.vertices) * 3, 'f4'); me.vertices.foreach_get('co', co_); co_ = co_.reshape(-1, 3) @ mw[:3, :3].T + mw[:3, 3]
            t = np.empty(len(me.loop_triangles) * 3, 'i4'); me.loop_triangles.foreach_get('vertices', t); lo = np.empty(len(t), 'i4'); me.loop_triangles.foreach_get('loops', lo)
            cn = np.empty(len(me.loops) * 3, 'f4'); me.corner_normals.foreach_get('vector', cn); cn = cn.reshape(-1, 3) @ nm.T; cn /= np.maximum(np.linalg.norm(cn, axis=1, keepdims=True), 1e-6)
            uv = np.zeros(len(me.loops) * 2, 'f4')
            if me.uv_layers: me.uv_layers[0].data.foreach_get('uv', uv)
            P.append(co_[t]); N.append(cn[lo]); U.append(uv.reshape(-1, 2)[lo]); e.to_mesh_clear()
        P, N, U = (np.concatenate(k).astype('f4') for k in (P, N, U)); parts.append({'name': name, 'layer': layer, 'count': len(P), 'offset': len(blob), 'min': P.min(0).tolist(), 'max': P.max(0).tolist()})
        blob += P.tobytes() + N.tobytes() + U.tobytes()
    for o in tree(bpy.data.objects['tablet']): o.hide_render = False
    add('wall', 'bg', [bg[0]]); add('shelf', 'bg', [bg[1]]); add('body', 'tab', [x for x in tablet if not x.name.startswith('screen')]); add('screen', 'screen', [x for x in tablet if x.name.startswith('screen')])
    add('candle', 'candle', candle); fl_ = bpy.data.objects['flame']; add('flame', 'flame', [fl_])
    for i, b in enumerate(BOOK): add(f'book{i}', f'b{i}', b)
    open(os.path.join(OUT, 'geo.bin'), 'wb').write(blob)
    t = bpy.data.objects['tablet']; m = sc.matrix_world; sw, sh = (TW - 2 * BZ) / 2, (TH - 2 * BZ) / 2
    json.dump({'parts': parts, 'screen': [list(m @ Vector(p)) for p in ((-sw, -.0035, sh), (sw, -.0035, sh), (sw, -.0035, -sh), (-sw, -.0035, -sh))], 'flame': [cx, cy, h],
               'sun': list(Vector((.62, .66, -.42)).normalized()), 'wallY': WY, 'books': [{'t': k['t'], 'c': k['c'], 'w': k['w'], 'h': k['h'], 'pos': list(books[i].location)} for i, k in enumerate(B)]}, open(os.path.join(OUT, 'geo.json'), 'w'))
geo()

import time
# soft layers need fewer pixels than edges and letters: (share of the full width, share of the samples)
QUAL = lambda k: (.62, .7) if k in ('bg', 'bg0') else (.8, .8) if k == 'books' or k[0] in 'ba' else (1, .8)
for name in ONLY:
    qw, qs = QUAL(name); PW = round(WPX * qw / 8) * 8; S.render.resolution_x = PW; S.render.resolution_y = PW * 3 // 4; S.cycles.samples = max(8, round(SPP * qs))
    show, hide, txt, crop = PL[name]; setup(show, hide, txt); t0 = time.time(); bpy.context.view_layer.update()
    r = S.render; bb = [0, 0, 1, 1]
    if crop: bb = bounds(crop, .03 if name.startswith('t_') else .012)
    # whole pixels, so the crop lands exactly
    w_, h_ = PW, PW * 3 // 4; bb = [math.floor(bb[0] * w_) / w_, math.floor(bb[1] * h_) / h_, math.ceil(bb[2] * w_) / w_, math.ceil(bb[3] * h_) / h_]
    r.use_border = bool(crop); r.use_crop_to_border = bool(crop); r.border_min_x, r.border_min_y, r.border_max_x, r.border_max_y = bb
    fo.file_name = name; r.filepath = os.path.join(OUT, '_' + name); bpy.ops.render.render(write_still=False)
    meta['plates'][name] = bb; json.dump(meta, open(mf, 'w')); print('PLATE', name, [round(x, 4) for x in bb], f'{time.time() - t0:.0f}s', flush=True)
