# The 3D world of the listing: a lavender room built and lit in Blender Cycles from code (no AI pictures). 1 unit = 10 cm.
#   python world.py <assets-dir> <scene> <out.png> [width] [samples] [json]
# Screens and cards show the real planner pages (fill.mjs); stickers are the planner's own (stickers3d.mjs + outlines.py).
import bpy, bmesh, json, math, os, sys, random
from mathutils import Vector
A, SCENE, OUT = sys.argv[1:4]
WPX = int(sys.argv[4]) if len(sys.argv) > 4 else 800
SPP = int(sys.argv[5]) if len(sys.argv) > 5 else 16
OPT = json.loads(sys.argv[6]) if len(sys.argv) > 6 else {}
HERE = os.path.dirname(os.path.abspath(__file__))
R = math.radians

def rgb(h, a=1):
    h = h.lstrip('#'); c = [int(h[i:i+2], 16) / 255 for i in (0, 2, 4)]
    return tuple(x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c) + (a,)

bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene; col = S.collection

# ---------- materials ----------
_m = {}
def mat(name, color='#ffffff', rough=.6, metal=0, bump=None, coat=0, sheen=0, sss=0, glow=0):
    if name in _m: return _m[name]
    m = _m[name] = bpy.data.materials.new(name); m.use_nodes = True; n, l = m.node_tree.nodes, m.node_tree.links
    b = n['Principled BSDF']; b.inputs['Base Color'].default_value = rgb(color); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    b.inputs['Coat Weight'].default_value = coat; b.inputs['Coat Roughness'].default_value = .12; b.inputs['Sheen Weight'].default_value = sheen; b.inputs['Subsurface Weight'].default_value = sss
    if sss: b.inputs['Subsurface Radius'].default_value = (.12, .06, .04)
    if glow: b.inputs['Emission Color'].default_value = rgb(color); b.inputs['Emission Strength'].default_value = glow
    if bump:
        sc, st, dist = bump; tc = n.new('ShaderNodeTexCoord'); t = n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = sc; t.inputs['Detail'].default_value = 6
        bp = n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = st; bp.inputs['Distance'].default_value = dist
        l.new(tc.outputs['Object'], t.inputs['Vector']); l.new(t.outputs['Fac'], bp.inputs['Height']); l.new(bp.outputs['Normal'], b.inputs['Normal'])
    return m

def picmat(path, base=.55, glow=.5, rough=.5, coat=0):
    """A picture on a surface: partly lit by the room, partly glowing. The base colour also guides the denoiser, so text stays sharp."""
    key = (path, base, glow, rough, coat)
    if key in _m: return _m[key]
    m = _m[key] = bpy.data.materials.new('pic'); m.use_nodes = True; n, l = m.node_tree.nodes, m.node_tree.links; b = n['Principled BSDF']
    im = n.new('ShaderNodeTexImage'); im.image = bpy.data.images.load(path, check_existing=True); im.interpolation = 'Cubic'; im.extension = 'EXTEND'
    mx = n.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs[0].default_value = 1; mx.inputs[7].default_value = (base, base, base, 1)
    l.new(im.outputs[0], mx.inputs[6]); l.new(mx.outputs[2], b.inputs['Base Color']); l.new(im.outputs[0], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = glow
    b.inputs['Roughness'].default_value = rough; b.inputs['Coat Weight'].default_value = coat; b.inputs['Coat Roughness'].default_value = .08; b.inputs['Specular IOR Level'].default_value = .3
    return m

# ---------- geometry ----------
def obj(name, me, m, loc=(0, 0, 0), rot=(0, 0, 0), smooth=True, parent=None):
    o = bpy.data.objects.new(name, me); col.objects.link(o); o.location = loc; o.rotation_euler = rot
    if not me.materials:
        for x in (m if isinstance(m, list) else [m]): me.materials.append(x)
    if smooth: me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    if parent: o.parent = parent
    return o
def empty(loc=(0, 0, 0), rot=(0, 0, 0), parent=None):
    o = bpy.data.objects.new('e', None); col.objects.link(o); o.location = loc; o.rotation_euler = rot; o.parent = parent; return o
def bevel(o, w, seg=4, ang=35):
    b = o.modifiers.new('b', 'BEVEL'); b.width = w; b.segments = seg; b.limit_method = 'ANGLE'; b.angle_limit = R(ang); b.harden_normals = True; return o
def box(name, size, m, loc, bev=.01, rot=(0, 0, 0), parent=None):
    me = bpy.data.meshes.new(name); bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
    for v in bm.verts: v.co = Vector((v.co.x * size[0], v.co.y * size[1], v.co.z * size[2]))
    bm.to_mesh(me); bm.free(); return bevel(obj(name, me, m, loc, rot, parent=parent), bev)
def rr(w, h, r, n=16):
    pts = []
    for cx, cz, a0 in ((w/2-r, h/2-r, 0), (-w/2+r, h/2-r, 90), (-w/2+r, -h/2+r, 180), (w/2-r, -h/2+r, 270)):
        for i in range(n + 1): a = R(a0 + 90 * i / n); pts.append((cx + r * math.cos(a), cz + r * math.sin(a)))
    return pts
def plate(name, pts, w, h, y0, y1, m, bev=0, parent=None, seg=4):
    """A flat shape in XZ, front at y0, back at y1. UV covers the w x h rectangle around 0,0."""
    me = bpy.data.meshes.new(name); bm = bmesh.new(); uv = bm.loops.layers.uv.new('UVMap')
    a = sum(p[0] * q[1] - q[0] * p[1] for p, q in zip(pts, pts[1:] + pts[:1]))
    if a < 0: pts = pts[::-1]
    f = bm.faces.new([bm.verts.new((x, y0, z)) for x, z in pts])
    if y1 != y0:
        g = bmesh.ops.extrude_face_region(bm, geom=[f])
        for v in [e for e in g['geom'] if isinstance(e, bmesh.types.BMVert)]: v.co.y = y1
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    if y1 == y0 and f.normal.y > 0: bmesh.ops.reverse_faces(bm, faces=[f])
    for fc in bm.faces:
        for lp in fc.loops: lp[uv].uv = (lp.vert.co.x / w + .5, lp.vert.co.z / h + .5)
    bm.to_mesh(me); bm.free(); o = obj(name, me, m, smooth=bool(bev), parent=parent)
    if bev: bevel(o, bev, seg)
    return o
def slab(name, w, h, r, y0, y1, m, bev=0, parent=None): return plate(name, rr(w, h, r), w, h, y0, y1, m, bev, parent, 5)
def lathe(name, prof, m, loc, n=72, parent=None):
    me = bpy.data.meshes.new(name); bm = bmesh.new(); rings = []
    for r, z in prof: rings.append([bm.verts.new((r * math.cos(2*math.pi*i/n), r * math.sin(2*math.pi*i/n), z)) for i in range(n)] if r > 1e-5 else [bm.verts.new((0, 0, z))])
    for a, b in zip(rings, rings[1:]):
        for i in range(n):
            j = (i + 1) % n; u = []
            [u.append(v) for v in (a[i % len(a)], a[j % len(a)], b[j % len(b)], b[i % len(b)]) if v not in u]
            if len(u) > 2: bm.faces.new(u)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free(); return obj(name, me, m, loc, parent=parent)
def spline(keys, n=60):
    """Smooth profile through a few (r, z) points."""
    out = []; k = [keys[0]] + keys + [keys[-1]]
    for i in range(1, len(k) - 2):
        for s in range(n // (len(keys) - 1)):
            t = s / (n // (len(keys) - 1)); p = []
            for c in (0, 1):
                p0, p1, p2, p3 = (k[i + d][c] for d in (-1, 0, 1, 2)); p.append(.5 * (2 * p1 + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (3 * p1 - p0 - 3 * p2 + p3) * t ** 3))
            out.append((max(p[0], 0), p[1]))
    return out + [keys[-1]]
def text(s, font, size, color, x, z, y, ext=.018, bev=.004, track=1.0, align='CENTER', rot=(math.pi / 2, 0, 0), parent=None, lead=1.0, rough=.55, glow=0, fit=0):
    c = bpy.data.curves.new(s, 'FONT'); c.body = s; c.font = bpy.data.fonts.load(f'{A}/{font}.ttf', check_existing=True); c.size = size; c.align_x = align; c.space_line = lead
    c.extrude = ext; c.bevel_depth = bev; c.bevel_resolution = 3; c.space_character = track; c.resolution_u = 20
    o = bpy.data.objects.new(s, c); col.objects.link(o); o.location = (x, y, z); o.rotation_euler = rot; o.parent = parent
    c.materials.append(mat('t' + color + str(glow), color, rough, glow=glow))
    if fit:
        bpy.context.view_layer.update(); w = o.dimensions.x
        if w > fit: c.size *= fit / w; print('text fitted', s, round(fit / w, 2))
    return o

# ---------- things ----------
def page(name): return f'{A}/pages/{name}.png'
def tablet(name, loc, h=2.05, turn=0, lean=5, body='#CFC3EA', roll=0, glow=.62, base=.4, face=True):
    """A tablet standing on its lower edge at loc, turned about the vertical, leaning back."""
    L = '-L-' in name; bz = .068; H = h; W = (H - 2 * bz) * (4 / 3 if L else 3 / 4) + 2 * bz
    root = empty(loc, (0, 0, R(turn))); tip = empty((0, 0, 0), (R(-lean), R(roll), 0), root); c = empty((0, 0, H / 2 + .002), parent=tip)
    slab('body', W, H, .15, 0, .062, mat('alu' + body, body, .3, .85), .018, c)
    slab('glass', W - .02, H - .02, .142, -.0015, .003, mat('bezel', '#0C0A14', .18, 0, coat=.5), 0, c)
    slab('screen', W - 2 * bz, H - 2 * bz, .075, -.0035, -.0035, picmat(page(name), base, glow, .35, .12), 0, c)
    c['wh'] = (W, H); return c
def card(name, loc, h, rot=(0, 0, 0), ratio=.75, r=.05, t=.012, path=None, base=.72, glow=.24, edge='#FFFFFF', parent=None):
    """A page printed on thick card: centre at loc."""
    w = h * ratio; c = empty(loc, tuple(R(a) for a in rot), parent)
    slab('paper', w, h, r, 0, t, mat('edge' + edge, edge, .8), min(.004, t / 3), c)
    slab('print', w, h, r, -.0012, -.0012, picmat(path or page(name), base, glow, .55), 0, c); return c
def sticker(n, loc, h, rot=(0, 0, 0), t=.05, parent=None, glow=.3):
    """One of the planner's stickers, cut out of thick vinyl. h = height; centre at loc."""
    d = json.load(open(f'{A}/stk/cut/{n}.json')); w = h * d['w'] / d['h']; c = empty(loc, tuple(R(a) for a in rot), parent)
    for pts in d['c']: plate('st', [((x - .5) * w, (y - .5) * h) for x, y in pts], w, h, -t / 2, t / 2, picmat(f'{A}/stk/cut/{n}.png', .75, glow, .32, .35), min(.016, t * .4), c)
    return c
def vase(x, y, z=0, s=1, seed=3, n=11, color='#FBF7F2', spread=1, tall=1):
    """A small ceramic vase with sprigs of lavender."""
    rnd = random.Random(seed); g = empty((x, y, z)); g.scale = (s, s, s)
    lathe('vase', [(0, 0)] + spline([(.13, 0), (.2, .06), (.25, .24), (.19, .43), (.085, .54), (.08, .6), (.115, .66)]) + [(.1, .662), (.066, .6), (.07, .54), (0, .5)], mat('vase' + color, color, .42, bump=(22, .1, .01), coat=.25), (0, 0, 0), parent=g)
    bud = []
    for k, c in enumerate(('#8E76D2', '#A892E2', '#7560BC')):
        me = bpy.data.meshes.new('bud'); bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=2, radius=1)
        for v in bm.verts: v.co = Vector((v.co.x * .017, v.co.y * .017, v.co.z * .03 + .02))
        bm.to_mesh(me); bm.free(); me.materials.append(mat('bud' + c, c, .75, sheen=.3)); bud.append(me)
    st = mat('stem', '#7E9A76', .7)
    for i in range(n):
        a = 2 * math.pi * i / n + rnd.uniform(-.3, .3); ln = rnd.uniform(.05, .34) * spread; H = rnd.uniform(.95, 1.35) * tall; top = Vector((math.cos(a) * ln, math.sin(a) * ln * .8, .5 + H)); b0 = Vector((math.cos(a) * .03, math.sin(a) * .03, .45))
        P = lambda t: b0.lerp(top, t) + Vector((math.cos(a), math.sin(a), 0)) * (.08 * spread * math.sin(t * math.pi * .5) * t) + Vector((0, 0, -.05 * t * t))
        cu = bpy.data.curves.new('stem', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = .0075; sp = cu.splines.new('POLY'); sp.points.add(19)
        for q in range(20): sp.points[q].co = (*P(q / 19), 1)
        cu.materials.append(st); o = bpy.data.objects.new('stem', cu); col.objects.link(o); o.parent = g
        t = .5
        while t < 1.0:
            p = P(t); d = (P(min(1, t + .02)) - P(t - .02)).normalized(); f = 1 - max(0, (t - .72) / .28) * .75; e = Vector((0, 0, 1)).rotation_difference(d); m = 6 if t < .9 else 4
            for j in range(m):
                aa = 2 * math.pi * (j / m) + t * 40 + rnd.uniform(-.2, .2); off = e @ Vector((math.cos(aa) * .026 * f, math.sin(aa) * .026 * f, rnd.uniform(-.006, .006)))
                o = bpy.data.objects.new('bud', bud[rnd.randrange(3)]); col.objects.link(o); o.parent = g; o.location = p + off; o.rotation_mode = 'QUATERNION'
                o.rotation_quaternion = Vector((0, 0, 1)).rotation_difference((d * 1.2 + (e @ Vector((math.cos(aa), math.sin(aa), 0)))).normalized()); k = rnd.uniform(.85, 1.15) * (.7 + .3 * f); o.scale = (k, k, k)
            t += .03 / tall
    return g
def stylus(p0, p1, rad=.043, color='#FFFFFF'):
    d = Vector(p1) - Vector(p0); L = d.length
    for prof, m in (([(0, 0), (.008, .004), (.014, .03), (.034, .16)], mat('tip', '#F4EFFF', .3)), ([(.034, .162), (rad, .2), (rad, L - .24)], mat('pen' + color, color, .28, coat=.6)), ([(rad + .001, L - .24), (rad + .001, L - .215)], mat('gold', '#F6C77A', .25, 1)),
                    ([(rad, L - .215), (rad, L - .03), (rad - .008, L - .006), (0, L)], mat('pen' + color, color, .28, coat=.6))):
        o = lathe('pen', prof, m, p0, 48); o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = Vector((0, 0, 1)).rotation_difference(d.normalized())
def candle(cx, cy, r=.2, h=.4, jar='#F7F2FF', z=0):
    lathe('jar', [(0, 0), (r - .03, 0)] + [(r - .03 + .03 * math.sin(t), .03 - .03 * math.cos(t)) for t in (.3, .6, .9, 1.2, math.pi / 2)] + [(r, h * q) for q in (.2, .5, .8, .95)] + [(r - .018 + .018 * math.cos(t), h + .018 * math.sin(t)) for t in (0, .4, .8, 1.2, 1.57, 1.95, 2.35, 2.75, math.pi)] + [(r - .036, h - .04), (r - .036, h - .09), (0, h - .09)], mat('jar' + jar, jar, .35, coat=.4), (cx, cy, z))
    lathe('wax', [(0, h - .075), (r - .12, h - .076), (r - .036, h - .066)], mat('wax', '#FFF1E2', .4, sss=.5), (cx, cy, z)); lathe('wick', [(0, h - .08), (.008, h - .08), (.008, h + .02), (0, h + .02)], mat('wick', '#2A1A14', .9), (cx, cy, z), 12)
    f = bpy.data.materials.new('flame'); f.use_nodes = True; e = f.node_tree.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value = rgb('#FFA02E'); e.inputs[1].default_value = 1.3; f.node_tree.links.new(e.outputs[0], f.node_tree.nodes['Material Output'].inputs[0])
    lathe('flame', [(0, h), (.022, h + .02), (.034, h + .055), (.028, h + .1), (.013, h + .15), (0, h + .19)], f, (cx, cy, z), 32)
    pl = bpy.data.lights.new('fl', 'POINT'); pl.energy = 1.4; pl.color = (1, .62, .3); pl.shadow_soft_size = .05; po = bpy.data.objects.new('fl', pl); col.objects.link(po); po.location = (cx, cy - .02, z + h + .24)
def pill(s, x, z, y, size=.13, bg='#26315A', fg='#FFFFFF', pad=.13, h=None, t=.05, font='qs', rot=0, star=False):
    """A rounded label with raised text."""
    c = empty((x, y, z), (0, R(rot), 0)); o = text(s, font, size, fg, 0, -size * .34, -t / 2 - .001, .004, .0015, 1.02, parent=c); bpy.context.view_layer.update(); w = o.dimensions.x + 2 * pad; hh = h or size * 1.95
    slab('pill', w, hh, hh / 2 - .001, -t / 2, t / 2, mat('pill' + bg, bg, .42, coat=.3), .014, c); return w

# ---------- room and light ----------
def room(wall='#C9B8EE', shelf='#EFE8FB', wy=1.5, sf=.6, sh=.3, edge=None, ecol='#5B459E', esize=.11, floor=True):
    box('wall', (16, .1, 10), mat('wall', wall, .92, bump=(5, .2, .02)), (0, wy + .05, 2), .001)
    if floor: box('shelf', (16, wy + sf, sh), mat('shelf', shelf, .5, bump=(9, .06, .01), coat=.15), (0, (wy - sf) / 2, -sh / 2), .022)
    if edge: text(edge, 'qs', esize, ecol, 0, -sh / 2 - esize * .36, -sf - .001, .002, .001, 1.04, fit=OPT.get('efit', 3.45))
def area(loc, target, size, energy, color=(1, 1, 1)):
    a = bpy.data.lights.new('a', 'AREA'); a.shape = 'DISK'; a.size = size; a.energy = energy; a.color = color; o = bpy.data.objects.new('a', a); col.objects.link(o); o.location = loc
    o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); return o
def leaves(wy, sun, gx=.2, seed=7, z=2.5):
    rnd = random.Random(seed); sd = Vector((.62, .66, -.42)).normalized(); rx = sd.cross(Vector((0, 0, 1))).normalized(); ry = rx.cross(sd).normalized(); ctr = Vector((gx, wy, z)) - sd * 5.2; me = bpy.data.meshes.new('gobo'); bm = bmesh.new()
    def leaf(px, py, ang, L): bm.faces.new([bm.verts.new(ctr + rx * (px + L * (a * math.cos(ang) - b * math.sin(ang))) + ry * (py + L * (a * math.sin(ang) + b * math.cos(ang)))) for a, b in [(0, 0), (.25, .13), (.55, .17), (.82, .09), (1, 0), (.82, -.09), (.55, -.17), (.25, -.13)]])
    for sx, sy, a0, ln in ((-2.6, 1.6, -.5, 2.0), (-2.9, .5, -.1, 1.9), (2.9, 1.7, 3.5, 1.9), (3.1, .4, 2.9, 1.7)):
        x, y, a = sx, sy, a0
        for i in range(int(ln / .13)):
            x += .13 * math.cos(a); y += .13 * math.sin(a); a += rnd.uniform(-.12, .08)
            for sg in (-1, 1): leaf(x, y, a + sg * rnd.uniform(.6, 1.1), rnd.uniform(.3, .5))
    bm.to_mesh(me); bm.free(); o = obj('gobo', me, mat('g', '#000000'), smooth=False); o.visible_camera = False; o.visible_diffuse = False; o.visible_glossy = False
    L = bpy.data.lights.new('sun', 'SUN'); L.energy = sun; L.angle = R(1.6); L.color = (1, .94, .86); so = bpy.data.objects.new('sun', L); col.objects.link(so); so.rotation_euler = sd.to_track_quat('-Z', 'Y').to_euler()
def light(wy=1.5, key=300, sun=1.7, amb=.45, tint=(.9, .86, 1), fill=150, front=90, gx=.2, seed=7):
    area((-4.6, -5.2, 6.2), (0, .3, 1.2), 3.4, key, (1, .96, .92)); area((5.5, -5.5, 3), (0, 0, 1.2), 5, fill, (.95, .9, 1)); area((0, -8, 5), (0, 0, 1.4), 6, front)
    if sun: leaves(wy, sun, gx, seed)
    W = bpy.data.worlds.new('w'); S.world = W; W.use_nodes = True; b = W.node_tree.nodes['Background']; b.inputs[0].default_value = (*tint, 1); b.inputs[1].default_value = amb
CAM = {}
def camera(fw=4.72, mid=1.43, cz=2.05, D=8.9, focus=.12, fstop=5.6, x=0):
    """Level camera with vertical shift: uprights stay upright. fw = width of the picture at y = 0."""
    c = bpy.data.cameras.new('c'); c.sensor_width = 36; c.lens = 36 * D / fw; c.shift_y = (mid - cz) / fw; o = bpy.data.objects.new('c', c); col.objects.link(o); o.location = (x, -D, cz); o.rotation_euler = (math.pi / 2, 0, 0); S.camera = o
    c.dof.use_dof = True; c.dof.focus_distance = D - focus; c.dof.aperture_fstop = fstop
def camera_at(loc, target, fw=4.72, fstop=5.6, focus=None):
    """Free camera looking at a point; fw = width of the picture at the target."""
    c = bpy.data.cameras.new('c'); c.sensor_width = 36; d = (Vector(target) - Vector(loc)); c.lens = 36 * d.length / fw; o = bpy.data.objects.new('c', c); col.objects.link(o); o.location = loc; o.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler(); S.camera = o
    c.dof.use_dof = True; c.dof.focus_distance = focus or d.length; c.dof.aperture_fstop = fstop

exec(open(HERE + '/scenes.py').read())
SCENES[SCENE]()

S.render.engine = 'CYCLES'; S.cycles.device = 'CPU'; S.cycles.samples = SPP; S.cycles.use_denoising = True; S.cycles.denoiser = 'OPENIMAGEDENOISE'
S.cycles.max_bounces = 6; S.cycles.use_adaptive_sampling = True; S.cycles.adaptive_threshold = .02; S.cycles.sample_clamp_indirect = 4; S.render.use_persistent_data = False
if OPT.get('threads'): S.render.threads_mode = 'FIXED'; S.render.threads = OPT['threads']
S.render.resolution_x = WPX; S.render.resolution_y = WPX * 3 // 4; S.render.image_settings.file_format = 'PNG'; S.render.filepath = OUT
S.view_settings.view_transform = OPT.get('view', 'Khronos PBR Neutral'); S.view_settings.exposure = OPT.get('exp', 0)
if OPT.get('border'): S.render.use_border = True; S.render.border_min_x, S.render.border_min_y, S.render.border_max_x, S.render.border_max_y = OPT['border']   # only part of the picture
bpy.ops.render.render(write_still=True)
