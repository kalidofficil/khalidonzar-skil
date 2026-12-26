# The pink room of the Vision Planner listing, built and lit in Blender Cycles from code (no AI pictures). 1 unit = 10 cm.
#   python world.py <assets-dir> <scene> <out.png> [width] [samples] [json]
# The basics (materials, slabs, text, light, camera) come from ../../ultimate-planner-2027/listing-v4/world.py; this file adds
# the laptop, phone, tulips, foil balloons, prints and the fluted wall. Screens show the real app (shots.mjs).
import os, sys
ME = os.path.dirname(os.path.abspath(__file__)); BASE = os.path.join(ME, '../../ultimate-planner-2027/listing-v4/world.py')
_src = open(BASE).read(); _a, _b = _src.split("exec(open(HERE + '/scenes.py').read())\nSCENES[SCENE]()"); __file__ = BASE; exec(compile(_a, 'base', 'exec'))
import numpy as np
from mathutils import Matrix
PLUM, BERRY, ROSE, HOT, CREAM, SAGE = '#4A1230', '#8E2A5B', '#C4386F', '#E0457F', '#FFF6F1', '#4F7A5A'

def tablet3(path, loc, W, H, bz, r, sr, turn=0, lean=5, body='#EBC9D3', glow=.62, base=.4, t=.07, parent=None, roll=0):
    """Any flat device standing on its lower edge."""
    root = empty(loc, (0, 0, R(turn)), parent); tip = empty((0, 0, 0), (R(-lean), R(roll), 0), root); c = empty((0, 0, H / 2 + .002), parent=tip)
    slab('body', W, H, r, 0, t, mat('alu' + body, body, .28, .9), .02, c); slab('glass', W - .016, H - .016, r - .008, -.0015, .003, mat('bezel', '#0E0910', .16, 0, coat=.5), 0, c)
    slab('screen', W - 2 * bz, H - 2 * bz, sr, -.0035, -.0035, picmat(page(path), base, glow, .35, .12), 0, c); c['wh'] = (W, H); c['bz'] = bz; return c
def phone(name, loc, h=1.4, turn=0, lean=8, body='#EBC9D3', **k): bz = .034 * h / 1.4; H = h; W = (H - 2 * bz) * 390 / 844 + 2 * bz; return tablet3(name, loc, W, H, bz, .115 * h, .088 * h, turn, lean, body, t=.075, **k)
def ipad(name, loc, h=1.6, turn=0, lean=6, body='#EBC9D3', **k): bz = .06; H = h; W = (H - 2 * bz) * 1180 / 862 + 2 * bz; return tablet3(name, loc, W, H, bz, .12, .06, turn, lean, body, t=.06, **k)
def laptop(name, loc, w=2.6, turn=0, lean=16, body='#EFD3DB', keys='#FFF8F6', glow=.62, base=.4, keyglow=0):
    """A laptop, open. loc = middle of the hinge on the table; w = width of the picture on its screen (3:2)."""
    g = empty(loc, (0, 0, R(turn))); bz = .035 * w / 2.6; W = w + 2 * bz; H = w * 871 / 1306 + 3.4 * bz; Dp = H * .86; T = .075; M = mat('alu' + body, body, .3, .85)
    b = empty((0, -Dp / 2, 0), (R(-90), 0, 0), g); slab('deck', W, Dp, .13, -T, -.012, M, .018, b)
    kw, kd = W * .885, Dp * .44; kz = Dp * .205; slab('well', kw + .05, kd + .045, .035, -T - .0012, -T - .0012, mat('well' + body, body, .45, .6), 0, b).location = (0, 0, kz)
    KM = mat('key' + keys, keys, .5, glow=keyglow, coat=.1); rows = [[1] * 14, [1] * 13 + [1.6], [1.5] + [1] * 12 + [1.1], [1.8] + [1] * 11 + [1.8], [2.3] + [1] * 10 + [2.3], [1, 1, 1, 1.25, 5.6, 1.25, 1, 1, 1, 1]]; hh = kd / (len(rows) - .35); z = kz + kd / 2
    for i, rw in enumerate(rows):
        rh = hh * (.65 if i == 0 else 1); u = kw / sum(rw); x = -kw / 2
        for k in rw: o = slab('key', k * u - .022, rh - .022, .02, -T - .011, -T + .004, KM, .005, b); o.location = (x + k * u / 2, 0, z - rh / 2); x += k * u
        z -= rh
    slab('pad', W * .38, Dp * .3, .04, -T - .0014, -T - .0014, mat('pad' + body, body, .22, .75), 0, b).location = (0, 0, -Dp * .245)
    hg = lathe('hinge', [(0, 0), (.034, 0), (.034, W * .8), (0, W * .8)], mat('hinge', '#5B3A47', .4, .6), (-W * .4, -.012, T - .008), 32, g); hg.rotation_euler = (0, R(90), 0)
    tip = empty((0, .012, T), (R(-lean), 0, 0), g); c = empty((0, 0, H / 2 + .004), parent=tip)
    slab('lid', W, H, .11, 0, .045, M, .012, c); slab('glass', W - .014, H - .014, .104, -.0015, .003, mat('bezel', '#0E0910', .16, 0, coat=.5), 0, c)
    s = slab('screen', w, w * 871 / 1306, .03, -.0035, -.0035, picmat(page(name), base, glow, .35, .12), 0, c); s.location.z = bz * .55; c['wh'] = (w, w * 871 / 1306); c['dz'] = bz * .55; return c
def lap(name, x, w, turn=0, lean=14, front=-.88, back=1.2, **k):
    """A laptop whose front edge sits just inside the edge of the shelf and whose lid stays clear of the wall."""
    H = w * 871 / 1306 + 3.4 * .035 * w / 2.6; y = front + H * .86 + abs(math.sin(R(turn))) * w * .5; return laptop(name, (x, y, 0), w, turn, min(lean, math.degrees(math.asin(min(1, max(.1, (back - y - abs(math.sin(R(turn))) * w * .5) / H))))), **k)
def on_lap(c, u, v, y=-.02): W, H = c['wh']; return ((u - .5) * W, y, (.5 - v) * H + c['dz'])

def foil(color, rough=.17, spec=1): return mat('foil' + color, color, rough, spec, bump=(9, .05, .004), coat=.35)
def balloon(name, loc, h, color=HOT, rot=(0, 0, 0), m=None):
    d = np.load(f'{A}/bal/{name}.npz'); me = bpy.data.meshes.get('bal' + name + color)
    if not me:
        v, f = d['v'], d['f']; me = bpy.data.meshes.new('bal' + name + color); me.vertices.add(len(v)); me.vertices.foreach_set('co', v.ravel()); me.loops.add(f.size); me.loops.foreach_set('vertex_index', f.ravel()); me.polygons.add(len(f)); me.polygons.foreach_set('loop_start', np.arange(0, f.size, 3)); me.update(); me.validate()
    o = obj('bal', me, m or foil(color), loc, tuple(R(a) for a in rot)); o.scale = (h,) * 3; return o
def string(p0, p1, sag=.12, color='#F3D7E0', r=.0045):
    p0, p1 = Vector(p0), Vector(p1); cu = bpy.data.curves.new('str', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; sp = cu.splines.new('POLY'); sp.points.add(40)
    for i, p in enumerate(sp.points): t = i / 40; q = p0.lerp(p1, t); p.co = (q.x + math.sin(t * 9) * sag * .25 * t, q.y, q.z - 0 * t, 1)
    cu.materials.append(mat('str' + color, color, .5)); o = bpy.data.objects.new('str', cu); col.objects.link(o)
def grad(name, c0, c1, rough=.5, sss=.15, sheen=.3, pos=(.15, .85)):
    """Colour that runs from c0 (base of the petal) to c1 (tip), along V."""
    if name in _m: return _m[name]
    m = mat(name, c1, rough, sss=sss, sheen=sheen); n, l = m.node_tree.nodes, m.node_tree.links; uv = n.new('ShaderNodeUVMap'); sx = n.new('ShaderNodeSeparateXYZ'); rp = n.new('ShaderNodeValToRGB'); rp.color_ramp.elements[0].position, rp.color_ramp.elements[1].position = pos; rp.color_ramp.elements[0].color = rgb(c0); rp.color_ramp.elements[1].color = rgb(c1)
    l.new(uv.outputs[0], sx.inputs[0]); l.new(sx.outputs[1], rp.inputs[0]); l.new(rp.outputs[0], n['Principled BSDF'].inputs['Base Color']); return m
def patch(name, fn, m, nu=17, nv=25, thick=.004, parent=None):
    me = bpy.data.meshes.new(name); bm = bmesh.new(); uv = bm.loops.layers.uv.new('UVMap'); G = [[bm.verts.new(fn(2 * i / (nu - 1) - 1, j / (nv - 1))) for i in range(nu)] for j in range(nv)]
    for j in range(nv - 1):
        for i in range(nu - 1):
            f = bm.faces.new((G[j][i], G[j][i + 1], G[j + 1][i + 1], G[j + 1][i]))
            for lp, (a, b) in zip(f.loops, ((i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1))): lp[uv].uv = (a / (nu - 1), b / (nv - 1))
    bm.to_mesh(me); bm.free(); o = obj(name, me, m, parent=parent); s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = thick; return o
def tulip(parent, top, d, size, m, rnd, openness=1):
    """One flower: six petals around the axis d."""
    g = empty(top, parent=parent); g.rotation_mode = 'QUATERNION'; g.rotation_quaternion = Vector((0, 0, 1)).rotation_difference(d) @ __import__('mathutils').Quaternion((0, 0, 1), rnd.uniform(0, 6))
    for k in range(6):
        inner = k % 2; a0 = k * math.pi / 3; R0 = size * (.40 if inner else .46) * openness; Ht = size * (1.12 if inner else 1.05) * rnd.uniform(.96, 1.05); wob = rnd.uniform(-.05, .05); fl = rnd.uniform(.0, .13) * (0 if inner else 1)
        def P(u, v):
            r = R0 * (math.sin(min(1, v * 1.22 + .04) * math.pi * .5) ** .75) * (1 - .34 * max(0, v - .5) ** 1.3 * 2) + fl * size * max(0, v - .65) ** 1.5 * 3
            w = 1.02 * (math.sin(math.pi * min(1, v * .86 + .09)) ** .62) * (1 - max(0, v - .72) ** 2 * 8.5) * (1 - max(0, v - .93) * 3); w = max(w, .02); a = a0 + u * w * .82 + wob * v
            r2 = r * (1 - .10 * u * u * (1 - v) + .05 * u * u * v); return Vector((r2 * math.cos(a), r2 * math.sin(a), Ht * v - .03 * size * u * u * v))
        patch('petal', P, m, thick=.006 * size / .3, parent=g)
def tulips(x, y, z=0, s=1, seed=2, n=7, colors=(('#F9C9D3', '#E8598C'), ('#FFE9EC', '#F2A0BB'), ('#F6B8C6', '#C93A73')), vase_='#FFF4F0', spread=1, tall=1, bouquet=False):
    rnd = random.Random(seed); g = empty((x, y, z)); g.scale = (s, s, s)
    if not bouquet: lathe('vase', [(0, 0)] + spline([(.15, 0), (.235, .07), (.275, .25), (.21, .47), (.125, .6), (.12, .67), (.16, .73)]) + [(.145, .732), (.105, .67), (.11, .6), (0, .55)], mat('vase' + vase_, vase_, .3, bump=(20, .08, .01), coat=.5), (0, 0, 0), parent=g)
    st, lf = mat('tstem', '#8DB07A', .55, sss=.1), grad('tleaf', '#6F9A62', '#9CC288', .5, .1, .2)
    for i in range(n):
        a = 2 * math.pi * i / n + rnd.uniform(-.25, .25); ln = (.0 if i == 0 else rnd.uniform(.28, .52)) * spread; H = (1.0 if i == 0 else rnd.uniform(.55, .92)) * tall; b0 = Vector((math.cos(a) * .05, math.sin(a) * .05, .5)); top = Vector((math.cos(a) * ln, math.sin(a) * ln * .75, .62 + H))
        P = lambda t: b0.lerp(top, t) + Vector((math.cos(a), math.sin(a) * .75, 0)) * (.16 * ln * math.sin(t * math.pi)) * -1 + Vector((0, 0, .05 * math.sin(t * math.pi)))
        cu = bpy.data.curves.new('stem', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = .017; cu.bevel_resolution = 4; sp = cu.splines.new('POLY'); sp.points.add(23)
        for q in range(24): sp.points[q].co = (*P(q / 23), 1)
        cu.materials.append(st); o = bpy.data.objects.new('stem', cu); col.objects.link(o); o.parent = g; d = (P(1) - P(.93)).normalized(); c0, c1 = colors[i % len(colors)]
        tulip(g, P(1) - d * .012, d, rnd.uniform(.29, .34), grad('pet' + c0 + c1, c0, c1), rnd, rnd.uniform(.92, 1.08))
    for i in range(max(4, n - 2)):
        a = 2 * math.pi * (i + .5) / max(4, n - 2) + rnd.uniform(-.3, .3); L = rnd.uniform(.75, 1.05) * tall; out = rnd.uniform(.35, .6) * spread; tw = rnd.uniform(-.5, .5); ux, uy = math.cos(a), math.sin(a)
        def Q(u, v): w = .075 * math.sin(math.pi * min(1, v * .93 + .05)) ** .8; r = .04 + out * v ** 1.7; zz = .52 + L * (v - .42 * v ** 3); px, py = -uy, ux; k = tw * v; return Vector((ux * r + px * w * u + ux * abs(u) * w * .5, (uy * r + py * w * u + uy * abs(u) * w * .5) * .85, zz + w * u * k))
        patch('leaf', Q, lf, 9, 25, .006, g)
    return g
def polaroid(k, loc, h, rot=(0, 0, 0), cap=None, tape_=None, parent=None, t=.014, glow=.26):
    """A print with a white border; the picture is one of the app's sample pictures."""
    w = h * .84; c = empty(loc, tuple(R(a) for a in rot), parent); slab('paper', w, h, .018, 0, t, mat('polaroid', '#FFFDFB', .6), .004, c); s = w * .88
    o = slab('print', s, s, .008, -.0012, -.0012, picmat(f'{A}/dream/{k}-sq.jpg', .72, glow, .4, .1), 0, c); o.location.z = h / 2 - s / 2 - w * .06
    if cap: text(cap, 'cv', h * .125, PLUM, 0, -h * .425, -.0015, .0004, .0002, parent=c, fit=s)
    if tape_: q = empty((0, -.006, h * .5), (0, R(-4), 0), c); slab('tape', h * .3, h * .1, .003, -.002, .002, mat('tape' + tape_, tape_, .7), 0, q)
    return c
def heart(loc, h, color=HOT, rot=(0, 0, 0), glossy=False): return balloon('heart', loc, h, color, rot, mat('gloss' + color, color, .22, coat=.8) if glossy else None)
def fluted(y, z0, z1, color, period=.17, depth=.045, cap='#FFF1F4'):
    n = 14; xs = [(-4.2 + i * period / n) for i in range(int(8.4 / period) * n + 1)]; me = bpy.data.meshes.new('flute'); bm = bmesh.new(); a = [bm.verts.new((x, y - depth * abs(math.sin(math.pi * x / period)) ** .6, z0)) for x in xs]; b = [bm.verts.new((v.co.x, v.co.y, z1)) for v in a]
    for i in range(len(xs) - 1): bm.faces.new((a[i], a[i + 1], b[i + 1], b[i]))
    bm.to_mesh(me); bm.free(); obj('flute', me, mat('flute' + color, color, .7, bump=(6, .1, .01)))
    if cap: box('rail', (8.4, .13, .055), mat('rail' + cap, cap, .45, coat=.2), (0, y - .03, z1 + .025), .014)
def books(x, y, z, items, seed=1, turn=0):
    """A stack of cloth-bound books without any titles."""
    rnd = random.Random(seed)
    for w, d, t, c in items:
        g = empty((x + rnd.uniform(-.03, .03), y, z + t / 2), (0, 0, R(turn + rnd.uniform(-7, 7)))); M = mat('cloth' + c, c, .85, bump=(160, .25, .004), sheen=.3)
        for s in (-1, 1): box('cover', (w, d, .022), M, (0, 0, s * (t / 2 - .011)), .008, parent=g)
        box('spine', (w, .03, t), M, (0, -d / 2 + .012, 0), .012, parent=g); box('pages', (w - .05, d - .05, t - .04), mat('pages', '#FBF1E3', .9, bump=(90, .3, .004)), (0, .012, 0), .004, parent=g); z += t
    return z
def cup(x, y, z=0, s=1, color='#FFF6F1', drink='#B9805A'):
    g = empty((x, y, z)); g.scale = (s,) * 3; M = mat('cup' + color, color, .3, coat=.5); lathe('cup', [(0, 0), (.12, 0)] + spline([(.13, .01), (.19, .1), (.21, .26), (.215, .36)]) + [(.2, .362), (.19, .26), (0, .24)], M, (0, 0, 0), parent=g); lathe('drink', [(0, .318), (.196, .318)], mat('dr' + drink, drink, .25), (0, 0, 0), parent=g)
    tube([(.2 + .13 * math.sin(a), 0, .2 + .11 * math.cos(a)) for a in [i * math.pi / 16 for i in range(17)]], .024, M, g)
def tube(pts, r, m, parent=None):
    cu = bpy.data.curves.new('tube', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = 5; cu.use_fill_caps = True; sp = cu.splines.new('POLY'); sp.points.add(len(pts) - 1)
    for p, q in zip(sp.points, pts): p.co = (*q, 1)
    cu.materials.append(m); o = bpy.data.objects.new('tube', cu); col.objects.link(o); o.parent = parent; return o

if SCENE != 'none':
    exec(open(ME + '/scenes.py').read()); SCENES[SCENE](); exec(compile(_b, 'render', 'exec'))
