# The room for the listing photos and the video of the vision board kit, built and lit in Blender Cycles from code. 1 unit = 10 cm.
#   python world.py <assets> <scene> <out.png> [width] [samples] [json options]
# The basics (materials, slabs, light, camera, render) come from ../../ultimate-planner-2027/listing-v4/world.py. <assets> holds the real pages as pictures:
# b0.jpg b1.jpg b2.jpg (the three finished boards, real size 21.9 x 20 in) and the pages that a scene asks for.
import os, sys
ME = os.path.dirname(os.path.abspath(__file__)); BASE = os.path.join(ME, '../../ultimate-planner-2027/listing-v4/world.py')
_src = open(BASE).read(); _a, _b = _src.split("exec(open(HERE + '/scenes.py').read())\nSCENES[SCENE]()"); __file__ = BASE; exec(compile(_a, 'base', 'exec'))
from mathutils import Matrix
WINE, ROSE, PINK, BLUSH, CREAM, SAND, CARAMEL, COCOA, GOLD = '#5B0E1F', '#8C2F40', '#E9C4BE', '#F6E7E1', '#FBF5EC', '#EAD9B8', '#A86840', '#38211A', '#B98B3C'

def tube(pts, r, m, parent=None, cyc=False):
    cu = bpy.data.curves.new('tube', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = 5; cu.use_fill_caps = True; sp = cu.splines.new('POLY'); sp.points.add(len(pts) - 1); sp.use_cyclic_u = cyc
    for p, q in zip(sp.points, pts): p.co = (*q, 1)
    cu.materials.append(m); o = bpy.data.objects.new('tube', cu); col.objects.link(o); o.parent = parent; return o
def books(x, y, z, items, seed=1, turn=0):
    """A stack of cloth-bound books without any titles."""
    rnd = random.Random(seed)
    for w, d, t, c in items:
        g = empty((x + rnd.uniform(-.05, .05), y, z + t / 2), (0, 0, R(turn + rnd.uniform(-6, 6)))); M = mat('cloth' + c, c, .85, bump=(90, .3, .008), sheen=.3)
        for s in (-1, 1): box('cover', (w, d, .035), M, (0, 0, s * (t / 2 - .017)), .012, parent=g)
        box('spine', (w, .05, t), M, (0, -d / 2 + .02, 0), .02, parent=g); box('pages', (w - .08, d - .08, t - .07), mat('pages', '#F7ECDB', .9, bump=(60, .3, .006)), (0, .02, 0), .006, parent=g); z += t
    return z
def paper(path, loc, w, h, rot=(0, 0, 0), t=.012, glow=.2, base=.84, parent=None, r=.004):
    """A printed sheet on card. The picture keeps the colours of the PDF."""
    c = empty(loc, tuple(R(a) for a in rot), parent); slab('paper', w, h, r, 0, t, mat('card', '#FFFFFF', .85), .003, c); slab('print', w, h, r, -.0012, -.0012, picmat(f'{A}/{path}', base, glow, .6), 0, c); return c
def tape(x, y, z, L=.75, w=.2, rot=0, color=GOLD, parent=None):
    c = empty((x, y, z), (0, R(rot), 0), parent); slab('tape', L, w, .004, -.004, .004, mat('tape' + color, color, .6), 0, c); return c
def olive(x, y, z=0, s=1, seed=4, n=7, pot='#F3E6D8', lean=0):
    """A round clay vase with olive branches."""
    rnd = random.Random(seed); g = empty((x, y, z), (0, 0, R(lean))); g.scale = (s,) * 3
    lathe('vase', [(0, 0)] + spline([(.36, 0), (.6, .16), (.74, .55), (.6, .95), (.27, 1.2), (.22, 1.34), (.31, 1.48)]) + [(.27, 1.485), (.18, 1.34), (.2, 1.2), (0, 1.1)], mat('pot' + pot, pot, .75, bump=(7, .25, .03)), (0, 0, 0), parent=g)
    me = bpy.data.meshes.new('leaf'); bm = bmesh.new(); a = []; b = []
    for i in range(9): u = i / 8; hw = .085 * math.sin(math.pi * u ** .8) ** .9 if 0 < i < 8 else 0; a.append(bm.verts.new((-hw, u * .62, .05 * u * u))); b.append(bm.verts.new((hw, u * .62, .05 * u * u))) if hw else b.append(a[-1])
    mid = [bm.verts.new((0, i / 8 * .62, .05 * (i / 8) ** 2 - .018 * math.sin(math.pi * i / 8))) if 0 < i < 8 else a[i] for i in range(9)]
    for s_ in (a, b):
        for i in range(8):
            f = [v for k, v in enumerate((s_[i], s_[i + 1], mid[i + 1], mid[i])) if v not in (s_[i], s_[i + 1], mid[i + 1], mid[i])[:k]]
            if len(f) > 2: bm.faces.new(f)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free(); lv = []
    for c in ('#8A9A6E', '#A3AE86', '#74845C'): m2 = me.copy(); m2.materials.append(mat('leaf' + c, c, .6, sss=.05)); m2.polygons.foreach_set('use_smooth', [True] * len(m2.polygons)); lv.append(m2)
    st = mat('twig', '#7A5B42', .8)
    for i in range(n):
        an = 2 * math.pi * i / n + rnd.uniform(-.35, .35); out = rnd.uniform(.5, 1.25); H = rnd.uniform(1.7, 2.9); dx, dy = math.cos(an), math.sin(an) * .45
        P = lambda t: Vector((dx * (.08 + out * t ** 1.6), dy * (.08 + out * t ** 1.6), 1.25 + H * t - .35 * out * t * t)); tube([P(q / 24) for q in range(25)], .016, st, g); k = 0
        for q in range(5, 24):
            t = q / 24 + rnd.uniform(-.01, .01); d = (P(min(1, t + .03)) - P(t - .03)).normalized()
            for sg in (-1, 1):
                if rnd.random() < .34: continue
                side = d.cross(Vector((math.cos(k * 1.9), math.sin(k * 1.9), .2))).normalized() * sg; v = (d * .75 + side + Vector((0, 0, rnd.uniform(-.25, .1)))).normalized(); o = bpy.data.objects.new('leaf', lv[rnd.randrange(3)]); col.objects.link(o); o.parent = g; o.location = P(t)
                o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = v.to_track_quat('Y', 'Z'); sc = rnd.uniform(.7, 1.1) * (1.05 - .45 * t); o.scale = (sc,) * 3; k += 1
    return g
def window_sun(target, d=(.55, .62, -.5), e=3.2, w=3.0, h=4.6, rows=3, cols=2, bar=.2, tilt=0):
    """Low sun through a window with bars, thrown on the wall. The window is only a shadow, it is never in the picture."""
    sd = Vector(d).normalized(); rx = sd.cross(Vector((0, 0, 1))).normalized(); ry = rx.cross(sd).normalized(); ctr = Vector(target) - sd * 16; m = mat('gobo', '#000000')
    def quad(x0, y0, x1, y1): me = bpy.data.meshes.new('g'); bm = bmesh.new(); bm.faces.new([bm.verts.new(ctr + rx * x + ry * y) for x, y in ((x0, y0), (x1, y0), (x1, y1), (x0, y1))]); bm.to_mesh(me); bm.free(); o = obj('g', me, m, smooth=False); o.visible_camera = o.visible_diffuse = o.visible_glossy = False
    B = 40; quad(-B, -B, -w / 2, B); quad(w / 2, -B, B, B); quad(-w / 2, h / 2, w / 2, B); quad(-w / 2, -B, w / 2, -h / 2)
    for i in range(1, cols): x = -w / 2 + w * i / cols; quad(x - bar / 2, -h / 2, x + bar / 2, h / 2)
    for i in range(1, rows): y = -h / 2 + h * i / rows; quad(-w / 2, y - bar / 2, w / 2, y + bar / 2)
    L = bpy.data.lights.new('sun', 'SUN'); L.energy = e; L.angle = R(1.1); L.color = (1, .86, .68); so = bpy.data.objects.new('sun', L); col.objects.link(so); so.rotation_euler = sd.to_track_quat('-Z', 'Y').to_euler()
def lamp(key=900, fill=420, front=260, amb=.5, tint=(1, .93, .87)):
    area((-9, -11, 13), (0, 0, 3), 7, key, (1, .94, .87)); area((11, -11, 6), (0, 0, 3), 9, fill, (1, .92, .88)); area((0, -16, 9), (0, 0, 3), 10, front, (1, .95, .9))
    W = bpy.data.worlds.new('w'); S.world = W; W.use_nodes = True; b = W.node_tree.nodes['Background']; b.inputs[0].default_value = (*tint, 1); b.inputs[1].default_value = amb
def board(k, x, z, y=-.03, s=1, tapes=GOLD, rot=0, edge=.16):
    """The finished board, real size: 5.56 x 5.08 (21.9 x 20 in), held by strips of the paper tape in the kit."""
    if edge: slab('mount', (5.56 + edge) * s, (5.08 + edge) * s, .01, y + .02, y + .06, mat('mount', '#FFFDF9', .85), .004, empty((x, 0, z)))
    c = paper(f'b{k}.jpg', (x, y, z), 5.56 * s, 5.08 * s, (0, rot, 0), .018)
    if tapes:
        for sx, sz, r in ((-1, 1, -42), (1, 1, 44), (-1, -1, 40), (1, -1, -45)): tape(sx * (2.8 + edge / 2) * s, -.014, sz * (2.56 + edge / 2) * s, .6, .19, r, tapes, c)
    return c

if SCENE != 'none':
    exec(open(ME + '/scenes.py').read()); SCENES[SCENE](); exec(compile(_b, 'render', 'exec'))
