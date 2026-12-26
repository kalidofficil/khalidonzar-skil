# The thumbnail scene, rendered with Blender Cycles (free, no AI images). 1 unit = 10 cm, so everything is real size.
#   python scene.py <assets-dir> <out.png> [width] [samples] [wall]
import bpy, bmesh, json, math, os, sys
from mathutils import Vector
A, OUT = sys.argv[1], sys.argv[2]
WPX = int(sys.argv[3]) if len(sys.argv) > 3 else 900
SPP = int(sys.argv[4]) if len(sys.argv) > 4 else 48
OPT = json.loads(sys.argv[5]) if len(sys.argv) > 5 else {}
HERE = os.path.dirname(os.path.abspath(__file__))
WALL = OPT.get('wall', '#EC9DB8'); TITLE = OPT.get('title', '#3A0B2A'); SUB = OPT.get('sub', '#9A0F4E')
PAGE = OPT.get('page', 'berry'); SHELF = OPT.get('shelf', '#F9D3DA')

def rgb(h, a=1):
    h = h.lstrip('#'); c = [int(h[i:i+2], 16) / 255 for i in (0, 2, 4)]
    return tuple(x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c) + (a,)

bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene
col = S.collection

# ---------- materials ----------
def mat(name, color='#ffffff', rough=.6, metal=0, bump=None, coat=0, sheen=0, sss=0):
    m = bpy.data.materials.new(name); m.use_nodes = True; n, l = m.node_tree.nodes, m.node_tree.links
    b = n['Principled BSDF']; b.inputs['Base Color'].default_value = rgb(color)
    b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    b.inputs['Coat Weight'].default_value = coat; b.inputs['Coat Roughness'].default_value = .12
    b.inputs['Sheen Weight'].default_value = sheen; b.inputs['Subsurface Weight'].default_value = sss
    if sss: b.inputs['Subsurface Radius'].default_value = (.12, .06, .04)
    if bump:
        sc, st, dist = bump
        tc = n.new('ShaderNodeTexCoord'); t = n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = sc; t.inputs['Detail'].default_value = 6
        bp = n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = st; bp.inputs['Distance'].default_value = dist
        l.new(tc.outputs['Object'], t.inputs['Vector']); l.new(t.outputs['Fac'], bp.inputs['Height']); l.new(bp.outputs['Normal'], b.inputs['Normal'])
    return m

def cloth(name, color, mask=None, foil='gold'):
    m = mat(name, color, .78, sheen=.25); n, l = m.node_tree.nodes, m.node_tree.links; b = n['Principled BSDF']
    tc = n.new('ShaderNodeTexCoord'); mix = n.new('ShaderNodeMath'); mix.operation = 'ADD'
    for i, ax in enumerate(('X', 'Z')):
        w = n.new('ShaderNodeTexWave'); w.bands_direction = ax; w.inputs['Scale'].default_value = 26; w.inputs['Distortion'].default_value = 1.2; w.inputs['Detail'].default_value = 2
        l.new(tc.outputs['Object'], w.inputs['Vector']); l.new(w.outputs['Fac'], mix.inputs[i])
    bp = n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .35; bp.inputs['Distance'].default_value = .004
    l.new(mix.outputs[0], bp.inputs['Height']); l.new(bp.outputs['Normal'], b.inputs['Normal'])
    if mask:
        img = n.new('ShaderNodeTexImage'); img.image = bpy.data.images.load(mask); img.image.colorspace_settings.name = 'Non-Color'
        uv = n.new('ShaderNodeUVMap'); l.new(uv.outputs['UV'], img.inputs['Vector'])
        g = n.new('ShaderNodeBsdfPrincipled')
        g.inputs['Base Color'].default_value = rgb('#FFD07A' if foil == 'gold' else '#5A1238')
        g.inputs['Metallic'].default_value = 1 if foil == 'gold' else .35; g.inputs['Roughness'].default_value = .34 if foil == 'gold' else .45
        if foil == 'gold': g.inputs['Emission Color'].default_value = rgb('#F2B45A'); g.inputs['Emission Strength'].default_value = .16
        ms = n.new('ShaderNodeMixShader'); l.new(img.outputs['Color'], ms.inputs['Fac']); l.new(b.outputs[0], ms.inputs[1]); l.new(g.outputs[0], ms.inputs[2])
        l.new(ms.outputs[0], n['Material Output'].inputs['Surface'])
    return m

# ---------- geometry ----------
def obj(name, me, m, loc=(0, 0, 0), rot=(0, 0, 0), smooth=True):
    o = bpy.data.objects.new(name, me); col.objects.link(o); o.location = loc; o.rotation_euler = rot
    for x in (m if isinstance(m, list) else [m]): o.data.materials.append(x)
    if smooth: me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    return o

def bevel(o, w, seg=4):
    b = o.modifiers.new('b', 'BEVEL'); b.width = w; b.segments = seg; b.limit_method = 'ANGLE'; b.angle_limit = math.radians(35); b.harden_normals = True
    return o

def box(name, size, m, loc, bev=.01, rot=(0, 0, 0)):
    me = bpy.data.meshes.new(name); bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
    for v in bm.verts: v.co = Vector((v.co.x * size[0], v.co.y * size[1], v.co.z * size[2]))
    bm.to_mesh(me); bm.free(); return bevel(obj(name, me, m, loc, rot), bev)

def rr(w, h, r, n=20):
    pts = []
    for cx, cz, a0 in ((w/2-r, h/2-r, 0), (-w/2+r, h/2-r, 90), (-w/2+r, -h/2+r, 180), (w/2-r, -h/2+r, 270)):
        for i in range(n + 1):
            a = math.radians(a0 + 90 * i / n); pts.append((cx + r * math.cos(a), cz + r * math.sin(a)))
    return pts

def slab(name, w, h, r, y0, y1, m, bev=0, parent=None):
    """Rounded rectangle in XZ, from y0 (front) to y1 (back). UV covers the full rectangle."""
    pts = rr(w, h, r); me = bpy.data.meshes.new(name); bm = bmesh.new(); uv = bm.loops.layers.uv.new('UVMap')
    f = bm.faces.new([bm.verts.new((x, y0, z)) for x, z in pts])
    if y1 != y0:
        g = bmesh.ops.extrude_face_region(bm, geom=[f])
        for v in [e for e in g['geom'] if isinstance(e, bmesh.types.BMVert)]: v.co.y = y1
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    for fc in bm.faces:
        for lp in fc.loops: lp[uv].uv = (lp.vert.co.x / w + .5, lp.vert.co.z / h + .5)
    bm.to_mesh(me); bm.free(); o = obj(name, me, m, smooth=bool(bev))
    if bev: bevel(o, bev, 5)
    if parent: o.parent = parent
    return o

def book(i, k, x, y, rot=0):
    w, h, d, t, bul = k['w'], k['h'], 1.45, .028, k['w'] * .17
    m = cloth(f'cloth{i}', k['c'], f'{A}/spine-{i}.png', k.get('foil', 'gold')); mp = cloth(f'plain{i}', k['c'])
    root = bpy.data.objects.new(f'book{i}', None); col.objects.link(root); root.location = (x, y, 0); root.rotation_euler = (0, 0, rot)
    # spine: a gently rounded strip with a rolled head and tail
    me = bpy.data.meshes.new('spine'); bm = bmesh.new(); uv = bm.loops.layers.uv.new('UVMap'); N, M = 28, 40; grid = []
    for a in range(N + 1):
        u = a / N; s = (u - .5) * 2; px = s * w / 2; py = -bul * (1 - abs(s) ** 2.6); row = []
        for b in range(M + 1):
            v = b / M; z = v * h; e = min(z, h - z); curl = .02 * max(0, 1 - e / .05) ** 2
            row.append(bm.verts.new((px, py + curl, z)))
        grid.append(row)
    for a in range(N):
        for b in range(M):
            fc = bm.faces.new((grid[a][b], grid[a+1][b], grid[a+1][b+1], grid[a][b+1]))
            for lp, (ua, vb) in zip(fc.loops, ((a, b), (a+1, b), (a+1, b+1), (a, b+1))): lp[uv].uv = (ua / N, vb / M)
    bm.to_mesh(me); bm.free(); sp = obj('spine', me, m); so = sp.modifiers.new('s', 'SOLIDIFY'); so.thickness = t; so.offset = -1; sp.parent = root
    for sx in (-1, 1):
        c = box('board', (t, d, h), mp, (sx * (w / 2 - t / 2), d / 2 + .03, h / 2), .008); c.parent = root
    pg = box('pages', (w - 2 * t - .004, d - .08, h - .09), PAPER, (0, d / 2 + .02, h / 2), .004); pg.parent = root
    return root

def lathe(name, prof, m, loc, n=96):
    me = bpy.data.meshes.new(name); bm = bmesh.new(); rings = []
    for r, z in prof: rings.append([bm.verts.new((r * math.cos(2*math.pi*i/n), r * math.sin(2*math.pi*i/n), z)) for i in range(n)] if r > 1e-5 else [bm.verts.new((0, 0, z))])
    for a, b in zip(rings, rings[1:]):
        for i in range(n):
            j = (i + 1) % n; q = [a[i % len(a)], a[j % len(a)], b[j % len(b)], b[i % len(b)]]; u = []
            [u.append(v) for v in q if v not in u]
            if len(u) > 2: bm.faces.new(u)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free(); return obj(name, me, m, loc)

def text(s, font, size, m, x, z, y, ext=.018, bev=.004, track=1.0, align='CENTER'):
    c = bpy.data.curves.new(s, 'FONT'); c.body = s; c.font = bpy.data.fonts.load(f'{A}/{font}.ttf'); c.size = size; c.align_x = align
    c.extrude = ext; c.bevel_depth = bev; c.bevel_resolution = 3; c.space_character = track; c.resolution_u = 24
    o = bpy.data.objects.new(s, c); col.objects.link(o); o.location = (x, y, z); o.rotation_euler = (math.pi / 2, 0, 0); c.materials.append(m); return o

# ---------- set ----------
PAPER = mat('paper', '#F6E8D8', .9, bump=(60, .5, .004))
wall = mat('wall', WALL, .92, bump=(5, .22, .02)); shelfm = mat('shelf', SHELF, .5, bump=(9, .06, .01), coat=.15)
WY = OPT.get('wally', 1.75)
box('wall', (14, .1, 9), wall, (0, WY + .05, 2), .001)
SH, SF = .3, OPT.get('sf', .6)
box('shelf', (14, WY + SF, SH), shelfm, (0, (WY - SF) / 2, -SH / 2), .022)

# ---------- tablet ----------
TW, TH, BZ = 2.86, 2.17, .085
tab = bpy.data.objects.new('tablet', None); col.objects.link(tab)
slab('body', TW, TH, .19, 0, .064, mat('alu', '#F3C6CF', .3, 1), .018, tab)
slab('glass', TW - .022, TH - .022, .18, -.0015, .003, mat('bezel', '#0B0709', .16, 0, coat=.5), 0, tab)
scr = bpy.data.materials.new('screen'); scr.use_nodes = True; n, l = scr.node_tree.nodes, scr.node_tree.links; n.clear()
im = n.new('ShaderNodeTexImage'); im.image = bpy.data.images.load(f'{A}/shelf-{PAGE}.jpg'); im.interpolation = 'Cubic'
em = n.new('ShaderNodeEmission'); em.inputs['Strength'].default_value = OPT.get('screen', .97); o_ = n.new('ShaderNodeOutputMaterial')
l.new(im.outputs[0], em.inputs[0]); l.new(em.outputs[0], o_.inputs[0])
sc = slab('screen', TW - 2 * BZ, TH - 2 * BZ, .1, -.0035, -.0035, scr, 0, tab)
tab.location = (0, -.12, TH / 2 + .002); tab.rotation_euler = (math.radians(-5), 0, 0)

# ---------- books ----------
B = json.load(open(HERE + '/books.json')); xl, xr = -TW / 2 - .03, TW / 2 + .03
for i, k in enumerate(B):
    if k['side'] == 'L':
        xl -= k['w'] / 2; book(i, k, xl, .12 + (i % 3) * .03); xl -= k['w'] / 2 + .012
    else:
        xr += k['w'] / 2; book(i, k, xr, .12 + (i % 2) * .04); xr += k['w'] / 2 + .012

# ---------- candle (the page has one on its shelf too) ----------
cx, cy, r, h = OPT.get('candle', [1.93, -.32, .23, .47])
lathe('jar', [(0, 0), (r - .03, 0)] + [(r - .03 + .03 * math.sin(t), .03 - .03 * math.cos(t)) for t in (.3, .6, .9, 1.2, math.pi / 2)] + [(r, h * q) for q in (.2, .4, .6, .8, .95)] + [(r - .018 + .018 * math.cos(t), h + .018 * math.sin(t)) for t in (0, .4, .8, 1.2, 1.57, 1.95, 2.35, 2.75, math.pi)] + [(r - .036, h - .04), (r - .036, h - .09), (0, h - .09)], mat('jar', '#FFF6EF', .35, coat=.4), (cx, cy, 0))
lathe('wax', [(0, h - .075), (r - .12, h - .076), (r - .036, h - .066)], mat('wax', '#FFE9DC', .4, sss=.5), (cx, cy, 0))
lathe('wick', [(0, h - .08), (.008, h - .08), (.008, h + .02), (0, h + .02)], mat('wick', '#2A1A14', .9), (cx, cy, 0), 12)
fl = bpy.data.materials.new('flame'); fl.use_nodes = True; e = fl.node_tree.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value = rgb('#FFA02E'); e.inputs[1].default_value = 1.25
fl.node_tree.links.new(e.outputs[0], fl.node_tree.nodes['Material Output'].inputs[0])
lathe('flame', [(0, h), (.022, h + .02), (.034, h + .055), (.028, h + .1), (.013, h + .15), (0, h + .19)], fl, (cx, cy, 0), 32)
pl = bpy.data.lights.new('fl', 'POINT'); pl.energy = 1.6; pl.color = (1, .62, .3); pl.shadow_soft_size = .05
po = bpy.data.objects.new('fl', pl); col.objects.link(po); po.location = (cx, cy - .02, h + .24)

# ---------- stylus ----------
def stylus(p0, p1, rad=.043):
    d = Vector(p1) - Vector(p0); L = d.length
    gold = mat('gold', '#F6C77A', .25, 1)
    for prof, m in (([(0, 0), (.008, .004), (.014, .03), (.034, .16)], mat('tip', '#FFF3EE', .3)), ([(.034, .162), (rad, .2), (rad, L - .24)], mat('pen', '#FFFFFF', .28, coat=.6)), ([(rad + .001, L - .24), (rad + .001, L - .215)], gold),
                    ([(rad, L - .215), (rad, L - .03), (rad - .008, L - .006), (0, L)], mat('pen2', '#FFFFFF', .28, coat=.6))):
        o = lathe('pen', prof, m, p0, 48); o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = Vector((0, 0, 1)).rotation_difference(d.normalized())
if OPT.get('pen', True): stylus(*OPT.get('pen_pts', [(-.62, -.44, .043), (-2.22, -.385, .043)]))

# ---------- title on the wall ----------
tm = mat('title', TITLE, .62); sm = mat('sub', SUB, .6)
ty = WY - .017
for s, f, size, m, z, tr in OPT.get('lines', [['Reading Journal', 'fr', .592, 't', 2.875, .975], ['Book Tracker', 'fr', .385, 's', 2.455, .985]]):
    text(s, f, size, tm if m == 't' else sm, 0, z, ty, .012, .005, tr)
et = mat('edge', '#8E1E57', .5)
if OPT.get('edge'): text(OPT['edge'], 'nu', .088, et, 0, -.148, -SF - .001, .0006, 0, 1.16)

# ---------- light ----------
def area(name, loc, target, size, energy, color=(1, 1, 1)):
    a = bpy.data.lights.new(name, 'AREA'); a.shape = 'DISK'; a.size = size; a.energy = energy; a.color = color
    o = bpy.data.objects.new(name, a); col.objects.link(o); o.location = loc
    o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); return o
area('key', (-4.6, -5.2, 6.2), (0, .3, 1.2), 3.4, OPT.get('key', 300), (1, .95, .9))
def gobo():
    # soft leaf and window-bar shadows on the wall, like afternoon sun through a window
    import random; random.seed(OPT.get('seed', 7))
    sd = Vector((.62, .66, -.42)).normalized(); up = Vector((0, 0, 1)); rx = sd.cross(up).normalized(); ry = rx.cross(sd).normalized()
    ctr = Vector((OPT.get('gx', .2), WY, 2.5)) - sd * 5.2
    me = bpy.data.meshes.new('gobo'); bm = bmesh.new()
    def leaf(px, py, ang, L):
        pts = [(0, 0), (.25, .13), (.55, .17), (.82, .09), (1, 0), (.82, -.09), (.55, -.17), (.25, -.13)]
        bm.faces.new([bm.verts.new(ctr + rx * (px + L * (a * math.cos(ang) - b * math.sin(ang))) + ry * (py + L * (a * math.sin(ang) + b * math.cos(ang)))) for a, b in pts])
    for sx, sy, a0, ln in ((-2.6, 1.6, -.5, 2.0), (-2.9, .5, -.1, 1.9), (2.9, 1.7, 3.5, 1.9), (3.1, .4, 2.9, 1.7)):
        x, y, a = sx, sy, a0
        for i in range(int(ln / .13)):
            x += .13 * math.cos(a); y += .13 * math.sin(a); a += random.uniform(-.12, .08)
            for sgn in (-1, 1): leaf(x, y, a + sgn * random.uniform(.6, 1.1), random.uniform(.3, .5))
    bm.to_mesh(me); bm.free(); o = obj('gobo', me, mat('g', '#000000'), smooth=False); o.visible_camera = False; o.visible_diffuse = False; o.visible_glossy = False
    L = bpy.data.lights.new('sun', 'SUN'); L.energy = OPT.get('sun', 1.9); L.angle = math.radians(1.6); L.color = (1, .93, .84)
    so = bpy.data.objects.new('sun', L); col.objects.link(so); so.rotation_euler = sd.to_track_quat('-Z', 'Y').to_euler()
if OPT.get('sun', 1.9): gobo()
area('fill', (5.5, -5.5, 3.0), (0, 0, 1.2), 5, 150, (1, .88, .93))
area('front', (0, -8, 5), (0, 0, 1.4), 6, 90)
W = bpy.data.worlds.new('w'); S.world = W; W.use_nodes = True
W.node_tree.nodes['Background'].inputs[0].default_value = (1, .86, .9, 1); W.node_tree.nodes['Background'].inputs[1].default_value = .42

# ---------- camera: level, with shift, so the books stay perfectly upright ----------
FW, CZ, MID = OPT.get('fw', 4.72), 2.05, OPT.get('mid', 1.43)
D = 8.9; c = bpy.data.cameras.new('c'); c.sensor_width = 36; c.lens = 36 * D / FW; c.shift_y = (MID - CZ) / FW
co = bpy.data.objects.new('c', c); col.objects.link(co); co.location = (0, -D - .12, CZ); co.rotation_euler = (math.pi / 2, 0, 0); S.camera = co
c.dof.use_dof = True; c.dof.focus_distance = D; c.dof.aperture_fstop = 5.6

S.render.engine = 'CYCLES'; S.cycles.device = 'CPU'; S.cycles.samples = SPP; S.cycles.use_denoising = True; S.cycles.denoiser = 'OPENIMAGEDENOISE'
S.cycles.max_bounces = 6; S.cycles.use_adaptive_sampling = True; S.cycles.adaptive_threshold = .02; S.cycles.sample_clamp_indirect = 4
S.render.resolution_x = WPX; S.render.resolution_y = WPX * 3 // 4; S.render.image_settings.file_format = 'PNG'; S.render.filepath = OUT
if OPT.get('top'): S.render.use_border = True; S.render.border_min_x, S.render.border_max_x, S.render.border_min_y, S.render.border_max_y = 0, 1, 1 - OPT['top'], 1   # only the top part, for title changes
S.view_settings.view_transform = OPT.get('view', 'Khronos PBR Neutral'); S.view_settings.exposure = OPT.get('exp', 0)
# where the screen lands in the picture, so the page can be placed back at full sharpness afterwards
from bpy_extras.object_utils import world_to_camera_view
bpy.context.view_layer.update()
sw, sh = (TW - 2 * BZ) / 2, (TH - 2 * BZ) / 2
q = [world_to_camera_view(S, co, sc.matrix_world @ Vector(p)) for p in ((-sw, -.0035, sh), (sw, -.0035, sh), (sw, -.0035, -sh), (-sw, -.0035, -sh))]
q.append(world_to_camera_view(S, co, Vector((cx, cy, h + .08))))
json.dump([[v.x, 1 - v.y] for v in q], open(OUT + '.json', 'w'))
bpy.ops.render.render(write_still=True)
