# Path-traced layers for the four videos of the two money listings (Blender Cycles, no AI pictures).
#   python plates.py <assets> <out> <budget|app|phone> [width] [samples] [geo | plate names...]
# Same idea and same browser engine as ../../vision-planner-2027/listing-v2/video: every layer of the room is rendered once,
# with its light split into groups, so film.js can move the camera, fly cards and coins and turn the day into evening.
import sys, os, json, time
VID = os.path.dirname(os.path.abspath(__file__)); M3D = os.path.dirname(VID)
A, OUT, SET = sys.argv[1:4]; WPX, SPP = int(sys.argv[4]), int(sys.argv[5]); ONLY = [a for a in sys.argv[6:] if a != 'geo']; GEO_ONLY = 'geo' in sys.argv[6:]
argv = sys.argv; sys.argv = ['world.py', A, 'budget' if SET == 'budget' else 'app', 'none', OUT, str(WPX), str(SPP)]; W3 = os.path.join(M3D, 'world.py')
exec(compile(open(W3).read().replace('os.path.abspath(__file__)', repr(W3), 1), 'money.py', 'exec')); sys.argv = argv; os.makedirs(OUT, exist_ok=True)
from bpy_extras.object_utils import world_to_camera_view
WY = 1.3; WHITE = '#EDEDED'
def made(fn):
    a = set(col.objects); r = fn(); bpy.context.view_layer.update(); return r, [o for o in col.objects if o not in a]
def T(s, f, size, x, z, w, y=1.285, e=.012, b=.004): return (s, f, size, x, z, y, e, b, w)
FLY0 = (0, -.85, 1.3)      # where flying cards are photographed: nothing in front of them

# ---------- the three sets: device, still props, things that fly (name, home, size, state, how to make it), wall texts ----------
if SET == 'budget':
    def room_(): room(WALLG, '#FBF8EF', wy=WY, sf=.95, sh=.34); fluted(WY, 0, 1.42, '#A0BB95')
    TINT = (.97, 1, .93); PANEL = 'flute'; dev_ = lambda: book('dash', 0, 2.5, 0); PHONE = False
    def props(): pilea(-2.02, .12, 0, .92); bars3(2.0, .16, list(NET.values())[1:], .12, .03, 1.12, GRADE[1:]); stack(-1.56, -.66, 2, .15, seed=8)
    B4 = [('2', -1.0875, 2.78, 3), ('0', -.3625, 2.745, -3), ('2', .3625, 2.775, 2), ('7', 1.0875, 2.75, -3)]
    STK = [('num', (x, 1.0, z), .8, 'A', lambda k=k, x=x, z=z, a=a: balloon(k, (x, 1.0, z), .8, GOLD3, (4, a, 0))) for k, x, z, a in B4]
    STK += [('card', FLY0, 1.05, 'fly', lambda n=n: pop(n, FLY0, 1.9, (0, 0, 0), t=.05)) for n in ('s-big', 's-big-after')]
    STK += [('coin', (1.62, -.62, .17), .34, 'S', lambda: coin((1.62, -.62, .17), .17, (86, 0, -10))), ('coin', (2.12, -.52, .15), .30, 'S', lambda: coin((2.12, -.52, .15), .15, (86, 0, 12)))]
    STK += [('month', ((i % 6 - 2.5) * .74, 1.21, 3.04 - (i // 6) * .57), .55, '2', lambda m=m, i=i: tile(m, ((i % 6 - 2.5) * .74, 1.21, 3.04 - (i // 6) * .57), .58, GRADE[1:5][i // 3], m.title(), lc='#23563F')) for i, m in enumerate(MONTHS)]
    STK += [('seal', (1.26, -.3, 1.56), .72, 'fly', lambda: seal((1.26, -.3, 1.56), .72, '2029', 'NOVEMBER', '#C8485E', '#FFFFFF', (-3, 0, 6), 'DEBT-FREE'))]
    TEXTS = {'edge': ('A', [T('GOOGLE SHEETS & EXCEL  •  BILLS  •  DEBT  •  SAVINGS', 'nu', .125, 0, -.167, 3.7, -.951, .002, .001)]), 'sub': ('A', [T('Budget Spreadsheet', 'fr', .5, 0, 1.95, 3.7, 1.28, .016, .005)])}
    for k, s, w in (('line', 'Type one line', 2.5), ('all', 'Every page updates', 2.7), ('charts', '13 charts draw themselves', 2.9), ('cal', 'Every bill on its day', 2.8), ('debt', 'See your debt-free date', 2.85), ('once', 'Type your bills once', 2.8), ('year', 'Your year on one page', 2.85), ('worth', 'Watch your net worth climb', 2.9), ('night', 'Light or dark', 2.4)): TEXTS[k] = ('0', [T(s, 'fr', .34, 0, 2.0, w)])
    TEXTS['months'] = ('2', [T('and 12 months fill in', 'fr', .33, 0, 1.855, 3.4, 1.28, .012, .004)])
elif SET == 'app':
    def room_(): room('#F6C6C2', '#FFF7F1', wy=WY, sf=.95, sh=.34); arch(0, 1.22, 3.5, 2.5, '#FBE0D8')
    TINT = (1, .93, .92); PANEL = 'arch'; dev_ = lambda: book('home', 0, 2.44, 0); PHONE = False
    def props(): piggy(1.96, -.02, 0, .88, -14, PIG, coin_=False); envelope((-2.04, .30, .005), .86, '#A9DCC6', '#1F5B49', 'Groceries', None, (-8, 0, 10), 2); envelope((-1.92, -.16, .005), .74, '#F8DF9A', '#7A4B10', 'Fun', None, (-10, 0, 4), 2); stack(1.52, -.70, 2, .14, seed=3)
    STK = [('card', FLY0, .82, 'fly', lambda n=n: pop(n, FLY0, 1.9, (0, 0, 0), t=.05, pad=.03)) for n in ('a-big', 'a-big2')]
    STK += [('coin', (-.75 + i * .5, -.85, 1.3), .30, 'fly', lambda i=i: coin((-.75 + i * .5, -.85, 1.3), .15, (90, 0, 0))) for i in range(4)]
    STK += [('seal', (1.86, 1.0, 2.46), .84, 'A', lambda: seal((1.86, 1.0, 2.46), .84, 'Free', 'DEMO', '#C8385F', '#FFFFFF', (4, 0, 8))), ('seal', (1.20, -.3, 1.58), .72, 'fly', lambda: seal((1.20, -.3, 1.58), .72, '2030', 'MAY', '#C8385F', '#FFFFFF', (-3, 0, 6), 'DEBT-FREE'))]
    TEXTS = {'edge': ('A', [T(FOOT, 'nu', .125, 0, -.167, 3.7, -.951, .002, .001)]), 'sub': ('A', [T('Budget', 'fr', .86, -.10, 2.50, 3.0, 1.21, .022, .0065), T('Planner App', 'fr', .52, -.10, 2.0, 3.0, 1.21, .016, .005)])}
    for k, s, w in (('safe', "Know what's safe to spend", 2.9), ('log', 'Log it in a few taps', 2.7), ('bill', 'Tick a bill, done', 2.4), ('env', 'Give every dollar a job', 2.8), ('debt', 'See your debt-free date', 2.8), ('cols', '5 themes to pick from', 2.7)): TEXTS[k] = ('0', [T(s, 'fr', .34, 0, 1.98, w, 1.205)])
else:
    def room_(): room('#F6C6C2', '#FFF7F1', wy=WY, sf=.95, sh=.34); arch(0, 1.22, 3.3, 2.34, '#FBE0D8')
    TINT = (1, .93, .92); PANEL = 'arch'; dev_ = lambda: cell('home', (0, -.1, 0), 2.02, 0, 6); PHONE = True
    def props(): piggy(-1.56, -.12, 0, 1.12, 16, PIG, coin_=False); stack(1.34, -.30, 6, .19, seed=5); stack(1.80, -.10, 9, .19, seed=2); stack(1.62, -.62, 2, .17, seed=7)
    P4 = [('a-in', -1.40, 2.02, -5), ('a-bills', 1.40, 2.06, 5), ('a-saving', -1.62, 1.44, 4), ('a-spent', 1.62, 1.46, -4)]
    STK = [('tile', (x, .35, z), .52, 'A', lambda n=n, x=x, z=z, a=a: pop(n, (x, .35, z), 1.02, (-2, a, 0), t=.05, pad=.022)) for n, x, z, a in P4]
    STK += [('coin', (-.75 + i * .5, -.95, 1.3), .32, 'fly', lambda i=i: coin((-.75 + i * .5, -.95, 1.3), .16, (90, 0, 0))) for i in range(4)]
    TEXTS = {'edge': ('A', [T(FOOT, 'nu', .125, 0, -.167, 3.7, -.951, .002, .001)]), 'title': ('A', [T('Budget Planner App', 'fr', .5, 0, 2.70, 3.9, 1.205, .016, .005)])}
    for k, s, w in (('log', 'Log it in a few taps', 2.2), ('bill', 'Tick a bill, done', 2.0), ('save', 'Feed your savings', 2.1), ('words', 'Your month in words', 2.2), ('dark', 'Easy on your eyes', 2.1)): TEXTS[k] = ('0', [T(s, 'fr', .32, 0, 2.28, w, 1.205, .010, .0035)])

_, bg = made(room_); bg = [o for o in bg if o.type == 'MESH']; light(WY, tint=TINT)
dev, tab_ = made(dev_); tab_ = [o for o in tab_ if o.type == 'MESH']; scr = next(o for o in tab_ if o.name.startswith('screen'))
_, vase_ = made(props); vase_ = [o for o in vase_ if o.type != 'EMPTY']
LX, LY, LR = (2.16, -.55, .16) if SET == 'budget' else (-1.40, -.66, .15) if SET == 'app' else (1.98, -.62, .15)
if SET == 'budget': LX, LY, LR = -2.14, -.60, .17
_, moon_ = made(lambda: (moonlamp(LX, LY, LR), fairy(1.72 if not PHONE else 2.52, 1.19, 34, sag=.11, swags=5))); mlight = next(o for o in moon_ if o.type == 'LIGHT'); moon_ = [o for o in moon_ if o.type in ('MESH', 'CURVE', 'FONT')]
things = []
for n, p, h, st, f in STK: c, o = made(f); things.append((n, list(p), [q for q in o if q.type != 'EMPTY'], h, st))
stk = [q for s in things for q in s[2]]
TX = {n: [text(s, f, size, WHITE, x, z, y, e, b, 1.0, fit=w) for s, f, size, x, z, y, e, b, w in L] for n, (_, L) in TEXTS.items()}; texts = [x for v in TX.values() for x in v]

# ---------- light groups ----------
vl = S.view_layers[0]; GROUPS = ('sun', 'room', 'candle', 'screen', 'lamp')
for g in GROUPS: vl.lightgroups.add(name=g)
S.world.lightgroup = 'room'; night_ = area((-4.4, -2.4, 4.6), (.3, .6, 1.2), 1.2, 210, (.82, .72, 1) if SET != 'budget' else (.70, .92, .95))
for o in col.objects:
    if o.type == 'LIGHT': o.lightgroup = 'sun' if o.name.startswith('sun') else 'candle' if o is mlight else 'lamp' if o is night_ else 'room'
    if o.name.startswith('gobo'): o.hide_render = True          # leaf shadows are added live
for o in stk + vase_: o.lightgroup = 'room'
for o in moon_: o.lightgroup = 'candle'
scr.lightgroup = 'screen'
m = bpy.data.materials.new('light'); m.use_nodes = True; e = m.node_tree.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value = (1, .98, .98, 1); e.inputs[1].default_value = 1; m.node_tree.links.new(e.outputs[0], m.node_tree.nodes['Material Output'].inputs[0]); scr.data.materials[0] = m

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
solid = bg + tab_ + vase_ + moon_ + stk
def state(s): return [q for t in things if t[4] not in ((s,) if s == '0' else (s, 'S')) for q in t[2]]      # what is NOT in the room in this state (A: at home, 2: months on the wall, 0: nothing; S stands on the shelf in every state)
def setup(show, hide=(), txt=()):
    for x in solid + texts: x.visible_camera = x in show or x in txt; x.hide_render = x in hide or (x in texts and x not in txt)
def bounds(objs, pad):
    p = [world_to_camera_view(S, co, x.matrix_world @ Vector(k)) for x in objs for k in x.bound_box]
    return [max(0, min(v.x for v in p) - pad), max(0, min(v.y for v in p) - pad), min(1, max(v.x for v in p) + pad), min(1, max(v.y for v in p) + pad)]
PL = {'bg': (bg, state('A'), (), None), 'bg0': (bg, stk, (), None), 'tab': (tab_, state('0'), (), tab_), 'vase': (vase_, state('0'), (), vase_), 'moon': (moon_, stk, (), moon_)}
if any(t[4] == '2' for t in things): PL['bg2'] = (bg, state('2'), (), None)
for i, s in enumerate(things): PL[f'b{i}'] = (s[2], [x for x in tab_ + vase_ + moon_ if s[4] == 'fly'] + [q for q in stk if q not in s[2]], (), s[2])
for k, v in TX.items(): PL['t_' + k] = (bg, state(TEXTS[k][0]), v, v); PL['t_' + k + '_m'] = ([], [], v, v)      # _m: the shape of the letters
meta = {'cam': list(co.location), 'D': D, 'FW': FW, 'MID': MID, 'CZ': CZ, 'plates': {}}; mf = os.path.join(OUT, 'meta.json')
if os.path.exists(mf): meta['plates'] = json.load(open(mf))['plates']

# ---------- geometry for the browser ----------
def geo():
    for x in stk + vase_:
        if x.type == 'MESH' and len(x.data.polygons) > 3000: d = x.modifiers.new('dec', 'DECIMATE'); d.ratio = min(1, 16000 / max(1, len(x.data.polygons)))
    bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); parts, blob = [], b''
    def add(name, objs):
        nonlocal blob
        P, N, U = [], [], []
        for x in objs:
            e = x.evaluated_get(dg); me = e.to_mesh(); me.calc_loop_triangles(); mw = np.array(x.matrix_world); nm = np.linalg.inv(mw[:3, :3]).T
            if not len(me.loop_triangles): e.to_mesh_clear(); continue
            v = np.empty(len(me.vertices) * 3, 'f4'); me.vertices.foreach_get('co', v); v = v.reshape(-1, 3) @ mw[:3, :3].T + mw[:3, 3]
            t = np.empty(len(me.loop_triangles) * 3, 'i4'); me.loop_triangles.foreach_get('vertices', t); lo = np.empty(len(t), 'i4'); me.loop_triangles.foreach_get('loops', lo)
            cn = np.empty(len(me.loops) * 3, 'f4'); me.corner_normals.foreach_get('vector', cn); cn = cn.reshape(-1, 3) @ nm.T; cn /= np.maximum(np.linalg.norm(cn, axis=1, keepdims=True), 1e-6)
            uv = np.zeros(len(me.loops) * 2, 'f4')
            if me.uv_layers: me.uv_layers[0].data.foreach_get('uv', uv)
            P.append(v[t]); N.append(cn[lo]); U.append(uv.reshape(-1, 2)[lo]); e.to_mesh_clear()
        P, N, U = (np.concatenate(k).astype('f4') for k in (P, N, U)); parts.append({'name': name, 'count': len(P), 'offset': len(blob)}); blob += P.tobytes() + N.tobytes() + U.tobytes()
    add('wall', [x for x in bg if x.name.startswith('wall')]); add('panel', [x for x in bg if x.name.startswith(PANEL)]); add('shelf', [x for x in bg if x.name.startswith(('shelf', 'rail'))]); add('body', [x for x in tab_ if x is not scr]); add('screen', [scr]); add('vase', vase_); add('moon', moon_)
    for i, s in enumerate(things): add(f'stk{i}', [x for x in s[2] if x.type == 'MESH' or s[0] == 'seal'])      # letters printed on a thing are already in its picture
    open(os.path.join(OUT, 'geo.bin'), 'wb').write(blob); w, h = dev['wh']; bz = dev['bz'] if PHONE else 0; sw, sh = w / 2 - bz, h / 2 - bz; mw = scr.matrix_world
    json.dump({'parts': parts, 'screen': [list(mw @ Vector(p)) for p in ((-sw, -.0035, sh), (sw, -.0035, sh), (sw, -.0035, -sh), (-sw, -.0035, -sh))], 'moon': [LX, LY, LR + .05], 'page': [390, 844] if PHONE else [1400, 933] if SET == 'app' else [1306, 871], 'wallY': WY,
               'sun': list(Vector((.62, .66, -.42)).normalized()), 'stk': [{'n': s[0], 'h': s[3], 'pos': s[1], 'state': s[4]} for s in things]}, open(os.path.join(OUT, 'geo.json'), 'w')); print('GEO', len(blob) // 1000, 'kB', len(things), 'things', flush=True)
geo()
if GEO_ONLY: sys.exit()
for x in stk + vase_:
    for d in [d for d in x.modifiers if d.name.startswith('dec')]: x.modifiers.remove(d)
bpy.context.view_layer.update()

# soft layers need fewer pixels than edges and letters: (share of the full width, share of the samples)
def QUAL(k): return (1, .3) if k.endswith('_m') else (.6, .8) if k in ('bg', 'bg0', 'bg2') else (1, .8)
for name in ONLY or list(PL):
    if os.path.exists(os.path.join(OUT, name + '.exr')) and not ONLY and name in meta['plates']: continue      # already there: a stopped run goes on where it was
    qw, qs = QUAL(name); PW = round(WPX * qw / 8) * 8; r = S.render; r.resolution_x = PW; r.resolution_y = PW * 3 // 4; S.cycles.samples = max(8, round(SPP * qs))
    show, hide, txt, crop = PL[name]; setup(show, hide, txt); t0 = time.time(); bpy.context.view_layer.update(); w_, h_ = PW, PW * 3 // 4; bb = bounds(crop, .03 if name[:2] == 't_' else .012) if crop else [0, 0, 1, 1]
    if name.endswith('_m'): bb = meta['plates'][name[:-2]]
    bb = [math.floor(bb[0] * w_ + .001) / w_, math.floor(bb[1] * h_ + .001) / h_, math.ceil(bb[2] * w_ - .001) / w_, math.ceil(bb[3] * h_ - .001) / h_]
    r.use_border = bool(crop); r.use_crop_to_border = bool(crop); r.border_min_x, r.border_min_y, r.border_max_x, r.border_max_y = bb
    fo.file_name = name; r.filepath = os.path.join(OUT, '_' + name); bpy.ops.render.render(write_still=False)
    meta['plates'][name] = bb; json.dump(meta, open(mf, 'w')); print('PLATE', name, [round(x, 3) for x in bb], f'{time.time() - t0:.0f}s', flush=True)
