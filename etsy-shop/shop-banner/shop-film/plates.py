# Path-traced layers of the cabinet for the shop film (Blender Cycles, no AI pictures).
#   python plates.py <assets> <out> <width> <samples> geo | <view>:<layer,layer,...> ...        views: wide, 1..6
# Every layer is rendered once on its own from the camera of its view, with the light split into groups (one per room, one for the evening, one for the
# title). film.js puts them back on the real shapes, so the camera can travel, the lights can go on one by one and things can fly in.
import sys, os, json, time
HERE_ = os.path.dirname(os.path.abspath(__file__)); A, OUT = sys.argv[1:3]; WPX, SPP = int(sys.argv[3]), int(sys.argv[4]); JOBS = sys.argv[5:]
_v = sys.argv; W_ = os.path.join(HERE_, 'world.py'); sys.argv = ['world.py', A, 'plates']; exec(compile(open(W_).read().replace('os.path.abspath(__file__)', repr(W_), 1), 'world.py', 'exec')); sys.argv = _v
A, OUT = _v[1:3]; WPX, SPP = int(_v[3]), int(_v[4]); JOBS = _v[5:]                                    # the older worlds use the same names
from bpy_extras.object_utils import world_to_camera_view
os.makedirs(OUT, exist_ok=True); B = build(); _, coin_ = made(token_); coin_ = solid(coin_)
for o in coin_: o.hide_render = True

# ---------- screens: white light in the picture, the real pages are drawn by film.js ----------
m = bpy.data.materials.new('white'); m.use_nodes = True; e = m.node_tree.nodes.new('ShaderNodeEmission'); e.inputs[1].default_value = .55; m.node_tree.links.new(e.outputs[0], m.node_tree.nodes['Material Output'].inputs[0]); SCREENS = []
for i, r in enumerate(B['rooms']):
    for o in [q for q in r['dev'] + r['props'] if q.name.startswith('screen')]:
        mw = o.matrix_world; xs = [v.co.x for v in o.data.vertices]; zs = [v.co.z for v in o.data.vertices]; a, b, c, d = min(xs), max(xs), min(zs), max(zs); y = o.data.vertices[0].co.y
        SCREENS.append(dict(room=i + 1, page=o.data.materials[0].node_tree.nodes['Image Texture'].image.filepath.split('/')[-1][:-4], q=[list(mw @ Vector(p)) for p in ((a, y, d), (b, y, d), (b, y, c), (a, y, c))], o=o)); o.data.materials[0] = m; o['scr'] = len(SCREENS) - 1

# ---------- which things make up a layer ----------
ROOM = {str(i + 1): r for i, r in enumerate(B['rooms'])}; TI = {n: o for n, _, o in B['titles']}; MOV = [q for r in B['rooms'] for mv in r['mov'] for q in mv[2]]
THINGS = [q for r in B['rooms'] for q in r['dev'] + r['props']] + MOV + B['tops']; ALL = B['bg'] + THINGS + [q for o in TI.values() for q in o]
def layer(v, l):
    """(what the camera sees, what is taken away)"""
    if l == 'bg': return B['bg'], TI['base1'] if v == 'wide' else []                                                              # the words on the plinth change, so they leave no shadow
    if l == 'bg0': return B['bg'], [q for x in (ROOM.values() if v == 'wide' else [ROOM[v]]) for mv in x['mov'] for q in mv[2]] + (TI['base1'] if v == 'wide' else [])
    if v == 'wide': return (THINGS, []) if l == 'obj' else (TI[l], B['tops'] + [q for q in B['bg'] if q.name.startswith('cap')] if l == 'title2' else [])                                  # the longer title stands in front: no shadow from the plants, and the tail of the Q stays free
    if l == 'dev0': return ROOM[v]['dev'], [q for mv in ROOM[v]['mov'] for q in mv[2]]                                            # the pin board before anything is on it
    if l in ('dev', 'props'): return ROOM[v][l], []
    names = [m_[0] for m_ in ROOM[v]['mov']]; names = [f'pc{i}' for i in PINS] if v == '3' else names; later = names[names.index(l) + 1:]     # what arrives later leaves no shadow yet
    return [q for n, _, o in ROOM[v]['mov'] if n == l for q in o], [q for n, _, o in ROOM[v]['mov'] if n in later for q in o]
PINS = [0, 1, 2, 3, 4, 6, 7, 8, 9, 5, 10, 11, 12]                               # the order in which the pictures land (shots.js)
def layers(v): return ['bg', 'bg0', 'obj', 'title1', 'title2', 'base1', 'base2'] if v == 'wide' else ['bg', 'bg0', 'dev'] + ['dev0'] * (v == '3') + ['props'] + [m_[0] for m_ in ROOM[v]['mov']]
NEAR = {str(i + 1): ['amb', 'top'] + [f'r{j + 1}' for j, (c, r) in enumerate(ORDER) if abs(c - ORDER[i][0]) + abs(r - ORDER[i][1]) <= 1] for i in range(6)}; NEAR['wide'] = GROUPS

# ---------- geometry for the browser ----------
def home(o):
    """The room a piece of the cabinet belongs to; None for the frame and the wall behind it."""
    if o.name.startswith(('wall', 'board', 'post', 'cap', 'plinth')): return None
    c = sum((o.matrix_world @ Vector(k) for k in o.bound_box), Vector()) / 8; return min(range(6), key=lambda i: abs(ORG[i][0] - c.x) + abs(ORG[i][1] + RH / 2 - c.z))
def geo():
    parts, blob = [], [b'']; n = [0]
    for o in ALL + coin_:                                                      # lighter curves: nobody sees the difference, the browser does
        if o.type == 'FONT': o.data.resolution_u = 6; o.data.bevel_resolution = 1
        for q in o.modifiers:
            if q.type == 'BEVEL': q.segments = min(q.segments, 1 if o.name.startswith(('key', 'piece', 'pages', 'cover', 'spine')) else 3)
        if o.type == 'CURVE': o.data.bevel_resolution = 1 if o.name.startswith('stem') else 2
        if o.name.startswith(('petal', 'leaf')): d = o.modifiers.new('dec', 'DECIMATE'); d.ratio = .3
        if o.type == 'MESH' and len(o.data.polygons) > 12000: d = o.modifiers.new('dec', 'DECIMATE'); d.ratio = 12000 / len(o.data.polygons)
    bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get()
    def add(objs, **k):
        P, N, U = [], [], []
        for x in objs:
            e = x.evaluated_get(dg); me = e.to_mesh(); me.calc_loop_triangles()
            if not len(me.loop_triangles): e.to_mesh_clear(); continue
            mw = np.array(x.matrix_world); nm = np.linalg.inv(mw[:3, :3]).T; v = np.empty(len(me.vertices) * 3, 'f4'); me.vertices.foreach_get('co', v); v = v.reshape(-1, 3) @ mw[:3, :3].T + mw[:3, 3]
            t = np.empty(len(me.loop_triangles) * 3, 'i4'); me.loop_triangles.foreach_get('vertices', t); lo = np.empty(len(t), 'i4'); me.loop_triangles.foreach_get('loops', lo)
            cn = np.empty(len(me.loops) * 3, 'f4'); me.corner_normals.foreach_get('vector', cn); cn = cn.reshape(-1, 3) @ nm.T; cn /= np.maximum(np.linalg.norm(cn, axis=1, keepdims=True), 1e-6); uv = np.zeros(len(me.loops) * 2, 'f4')
            if me.uv_layers: me.uv_layers[0].data.foreach_get('uv', uv)
            P.append(v[t]); N.append(cn[lo]); U.append(uv.reshape(-1, 2)[lo]); e.to_mesh_clear()
        P, N, U = (np.concatenate(k_).astype('f4') for k_ in (P, N, U)); parts.append(dict(k, count=len(P), offset=n[0], c=[float(x) for x in (P.min(0) + P.max(0)) / 2], lo=[float(x) for x in P.min(0)], hi=[float(x) for x in P.max(0)])); b = P.tobytes() + N.tobytes() + U.tobytes(); blob.append(b); n[0] += len(b)
    for i in range(6): x, z = ORG[i]; add([o for o in B['bg'] if home(o) == i], name=f'bg{i + 1}', kind='bg', room=i + 1)
    add([o for o in B['bg'] if home(o) is None], name='bg', kind='bg'); add(B['tops'], name='tops', kind='wide', layer='obj')
    for n_, o in TI.items(): add(o, name=n_, kind='wide', layer=n_)
    for v, r in ROOM.items():
        for l in ('dev', 'props'): add([q for q in r[l] if 'scr' not in q], name=f'{v}/{l}', kind='room', room=int(v), layer=l)
        for n_, c, o in r['mov']: add([q for q in o if not (q.type == 'FONT' and q.data.size < .1 and not n_.startswith('bar'))], name=f'{v}/{n_}', kind='mov', room=int(v), layer=n_)
    for i, s in enumerate(SCREENS): add([s['o']], name=f'scr{i}', kind='screen', room=s['room'], page=s['page'], q=s['q'])
    add([o for o in coin_ if not o.name.startswith('tube')], name='coin', kind='coin'); add([o for o in coin_ if o.name.startswith('tube')], name='tick', kind='coin')
    for x in parts: print(x['name'], x['count'] // 3)
    open(os.path.join(OUT, 'geo.bin'), 'wb').write(b''.join(blob))
    json.dump(dict(parts=parts, views={k: dict(v, y=FY) for k, v in VIEWS.items()}, org=ORG, coin=COIN, room=[RW, RH, DV, BD, FY, BY], top=TOP), open(os.path.join(OUT, 'geo.json'), 'w')); print('geo', round(n[0] / 1e6), 'MB')

# ---------- render settings and compositor: every light group is cleaned on its own ----------
vl = S.view_layers[0]; r_ = S.render; r_.engine = 'CYCLES'; S.cycles.device = 'CPU'; S.cycles.use_denoising = False; S.cycles.max_bounces = 6; S.cycles.use_adaptive_sampling = True; S.cycles.adaptive_threshold = .035; S.cycles.sample_clamp_indirect = 4
r_.film_transparent = True; r_.use_persistent_data = True; S.view_settings.view_transform = 'Raw'; vl.cycles.denoising_store_passes = True; bpy.context.view_layer.update()
def comp(groups):
    ng = bpy.data.node_groups.new('comp', 'CompositorNodeTree'); S.compositing_node_group = ng; N_, L_ = ng.nodes, ng.links; rl = N_.new('CompositorNodeRLayers'); fo = N_.new('CompositorNodeOutputFile'); fo.directory = OUT
    fo.format.media_type = 'MULTI_LAYER_IMAGE'; fo.format.file_format = 'OPEN_EXR_MULTILAYER'; fo.format.color_depth = '16'; fo.format.exr_codec = 'ZIP'; S.view_layers.update()
    for g in groups:
        dn = N_.new('CompositorNodeDenoise'); sock = next(x for x in rl.outputs if x.name.lower() in (f'combined_{g}', f'combined {g}')); L_.new(sock, dn.inputs['Image']); L_.new(rl.outputs['Denoising Albedo'], dn.inputs['Albedo']); L_.new(rl.outputs['Denoising Normal'], dn.inputs['Normal'])
        fo.file_output_items.new('RGBA', g); L_.new(dn.outputs[0], fo.inputs[g])
    fo.file_output_items.new('FLOAT', 'alpha'); L_.new(rl.outputs['Alpha'], fo.inputs['alpha']); return fo
def bounds(objs, co, pad=.01):
    p = [world_to_camera_view(S, co, x.matrix_world @ Vector(k)) for x in objs for k in x.bound_box]; q = [min(v.x for v in p) - pad, min(v.y for v in p) - pad, max(v.x for v in p) + pad, max(v.y for v in p) + pad]; return [min(1, max(0, a)) for a in q]
SCALE = {'bg': .85, 'bg0': .5, 'dev0': .6}; cams = {}
if 'geo' in JOBS: geo(); JOBS = [j for j in JOBS if j != 'geo']
for j in JOBS:
    v, ls = (j.split(':') + [''])[:2]; fo = comp(NEAR[v]); co = cams.get(v) or camera_(v); cams[v] = co; S.camera = co; bpy.context.view_layer.update(); big = WPX if v != 'wide' else round(WPX * 1.28 / 32) * 32
    if ls == 'env':                                                            # what the gold tick mirrors: a small panorama from its place
        x, z = ORG[int(v) - 1] if v != 'wide' else (0, 2.0); c = bpy.data.cameras.new('p'); c.type = 'PANO'; c.panorama_type = 'EQUIRECTANGULAR'; o = bpy.data.objects.new('p', c); col.objects.link(o); o.location = (x + COIN[0], COIN[1], z + .3) if v != 'wide' else (0, -3, 3.4); o.rotation_euler = (math.pi / 2, 0, 0); S.camera = o
        for q in ALL: q.visible_camera = True; q.hide_render = q in TI['title2'] + TI['base2']
        r_.use_border = False; r_.resolution_x, r_.resolution_y = 256, 128; S.cycles.samples = 96; fo.file_name = f'{v}-env'; t0 = time.time(); bpy.ops.render.render(write_still=False); print('ENV', v, f'{time.time() - t0:.0f}s', flush=True); continue
    for l in ls.split(',') if ls else layers(v):
        show, hide = layer(v, l); show, hide = set(show), set(hide); off = {q for n_ in ('title2', 'base2') for q in TI[n_]}; t0 = time.time()
        if l in ('title2', 'base2'): off = {q for n_ in ('title1', 'base1') for q in TI[n_]}
        for q in ALL: q.visible_camera = q in show; q.hide_render = q in hide or q in off
        PW = round(big * SCALE.get(l, 1) / 32) * 32; PH = PW * 9 // 16; bb = bounds(show, co) if l not in ('bg', 'bg0') else [0, 0, 1, 1]
        bb = [math.floor(bb[0] * PW + .001) / PW, math.floor(bb[1] * PH + .001) / PH, math.ceil(bb[2] * PW - .001) / PW, math.ceil(bb[3] * PH - .001) / PH]; r_.resolution_x, r_.resolution_y = PW, PH; S.cycles.samples = SPP
        r_.use_border = r_.use_crop_to_border = l not in ('bg', 'bg0'); r_.border_min_x, r_.border_min_y, r_.border_max_x, r_.border_max_y = bb; fo.file_name = f'{v}-{l}'; bpy.ops.render.render(write_still=False)
        json.dump(bb, open(os.path.join(OUT, f'{v}-{l}.json'), 'w')); print('PLATE', v, l, [round(x, 3) for x in bb], f'{time.time() - t0:.0f}s', flush=True)
