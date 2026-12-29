# The 3D worlds of four listings (Debt Payoff Spreadsheet, Book Tracker, ADHD Budget App, ADHD Digital Planner), built and lit in Blender Cycles from code.
#   python world.py <assets> <debt|books|adhdapp|adhdplan> <scene> <out.png> [width] [samples] [json opts]       1 unit = 10 cm
# The basics come from ../money-3d/world.py (which chains the two older worlds); this file adds snow, clouds, mountains, flags, signposts and helpers.
import sys, os, json
F4 = os.path.dirname(os.path.abspath(__file__)); GO = sys.argv[1:]; _m3 = os.path.join(F4, '../money-3d/world.py')
exec(compile(open(_m3).read().replace('os.path.abspath(__file__)', repr(os.path.abspath(_m3)), 1).split("exec(open(f'{M3}/{ARG[1]}.py')")[0], 'm3', 'exec'))
for _f in ('d', 'b', 'q', 'p', 'm', 'w'):
    if os.path.exists(f'{A}/cut/{_f}.json'): CUTS.update(json.load(open(f'{A}/cut/{_f}.json')))
from mathutils import noise as _nz
from PIL import Image as _I, ImageDraw as _D, ImageFont as _F

_rr = rr
def rr(w, h, r, n=16): return _rr(w, h, min(r, w * .4999, h * .4999), n)   # a corner can never be rounder than the shape itself
def fbm(x, y, z=0, o=4): return _nz.fractal(Vector((x, y, z)), 1.0, 2.1, o)
def field(name, x0, x1, y0, y1, nx, ny, f, m, loc=(0, 0, 0)):
    """A landscape: z = f(x, y)."""
    X, Y = np.linspace(x0, x1, nx), np.linspace(y0, y1, ny); V = np.array([(x, y, f(x, y)) for y in Y for x in X], 'f4'); i = np.arange((nx - 1) * (ny - 1)); a = i + i // (nx - 1); Fc = np.stack([a, a + 1, a + 1 + nx, a + nx], 1).astype('i4')
    me = bpy.data.meshes.new(name); me.vertices.add(len(V)); me.vertices.foreach_set('co', V.ravel()); me.loops.add(Fc.size); me.loops.foreach_set('vertex_index', Fc.ravel()); me.polygons.add(len(Fc)); me.polygons.foreach_set('loop_start', np.arange(0, Fc.size, 4)); me.update(); return obj(name, me, m, loc)
def sm(a, b, x): t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t)
def vgrad(name, stops, z0, z1, glow=1.0, rough=1, base=0):
    """A colour that runs up the wall: stops = [(0..1, colour)]; mostly its own light, so it stays even."""
    if name in _m: return _m[name]
    m = mat(name, '#000000', rough); n, l = m.node_tree.nodes, m.node_tree.links; b = n['Principled BSDF']; g = n.new('ShaderNodeNewGeometry'); s = n.new('ShaderNodeSeparateXYZ'); mr = n.new('ShaderNodeMapRange'); mr.inputs[1].default_value, mr.inputs[2].default_value = z0, z1; r = n.new('ShaderNodeValToRGB'); e = r.color_ramp.elements
    while len(e) < len(stops): e.new(.5)
    for k, (p, c) in enumerate(stops): e[k].position = p; e[k].color = rgb(c)
    l.new(g.outputs['Position'], s.inputs[0]); l.new(s.outputs[2], mr.inputs[0]); l.new(mr.outputs[0], r.inputs[0]); l.new(r.outputs[0], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = glow; b.inputs['Specular IOR Level'].default_value = 0; return m
def snowm(c='#F1F7FF', name='snowm', bump=(7, .35, .05)):
    m = mat(name + c, c, .62, sss=.35, bump=bump); m.node_tree.nodes['Principled BSDF'].inputs['Subsurface Radius'].default_value = (.05, .07, .10); return m
def pine(x, y, z=0, s=1, seed=1, snow='#F6FAFF', c='#2F6F6A'):
    rnd = random.Random(seed); g = empty((x, y, z), (0, 0, rnd.uniform(0, 6))); g.scale = (s,) * 3; lathe('tr', [(0, 0), (.05, 0), (.04, .25), (0, .25)], mat('trk', '#7A5747', .8), (0, 0, 0), 16, g)
    for k in range(4):
        r, z0, h = .36 - .075 * k, .16 + .24 * k, .40 - .03 * k; M = mat('pine' + c, c, .8, bump=(14, .4, .02)); lathe('pn', [(0, z0 + .05), (r * .8, z0 + .01), (r, z0), (r * .93, z0 + .045), (r * .1, z0 + h), (0, z0 + h)], M, (0, 0, 0), 40, g)
        n = 40; me = bpy.data.meshes.new('ps'); bm = bmesh.new(); rings = []; ph = rnd.uniform(0, 6)
        for t in (0, .25, .5, .75, 1): rings.append([bm.verts.new(((r * (.10 + .74 * t * (1 + .13 * math.sin(5 * a + ph) + .08 * math.sin(9 * a - ph))) + .012) * math.cos(a), (r * (.10 + .74 * t * (1 + .13 * math.sin(5 * a + ph) + .08 * math.sin(9 * a - ph))) + .012) * math.sin(a), z0 + h + .02 - (h - .03) * t * .84 + (.0 if t < 1 else -.012))) for a in [2 * math.pi * i / n for i in range(n)]])
        for a, b in zip(rings, rings[1:]): [bm.faces.new((a[i], a[(i + 1) % n], b[(i + 1) % n], b[i])) for i in range(n)]
        bm.faces.new(rings[0][::-1]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free(); obj('ps', me, snowm(snow, 'psn'), parent=g).modifiers.new('s', 'SOLIDIFY').thickness = -.022
    return g
def cloud(k, loc, s=1, c='#FFFFFF', glow=.10, rot=0): m = mat('cloud' + c + str(glow), c, .9, sss=.3, glow=glow); return npz(f'cloud{k}', m, loc, s, (0, 0, rot))
def flakes(n=70, seed=5, y=(1.0, 2.2), z=(.5, 3.8), r=(.006, .016), x=3.2, avoid=None):
    rnd = random.Random(seed); me = bpy.data.meshes.new('fk'); bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=2, radius=1); bm.to_mesh(me); bm.free(); me.materials.append(mat('fkm', '#FFFFFF', .8, glow=.35))
    for i in range(n):
        p = (rnd.uniform(-x, x), rnd.uniform(*y), rnd.uniform(*z)); r_ = rnd.uniform(*r)
        if avoid and avoid(*p): continue
        o = bpy.data.objects.new('fk', me); col.objects.link(o); o.location = p; o.scale = (r_,) * 3; o.visible_shadow = False
def drawn(name, w, h, f):
    """A small picture drawn once for a sign or a flag (words only)."""
    p = f'{A}/cut/_{name}.png'; im = _I.new('RGB', (w, h)); f(_D.Draw(im), im); im.save(p); return p
def ft(k, s): return _F.truetype(f'{A}/{k}.ttf', s)
def ctext(d, x, y, s, k, size, fill, fit=None):
    f = ft(k, size); w = d.textlength(s, f)
    if fit and w > fit: f = ft(k, int(size * fit / w))
    d.text((x, y), s, fill, f, anchor='mm')
def flag(loc, h, w=.7, fh=.44, lines=('Apr 2030',), color='#D83F77', fg='#FFFFFF', side=1, amp=.05, pole='#FFFFFF', name=None, sizes=None, cap=GOLD_, lean=0, parent=None):
    """A flag on a pole; the cloth waves and carries words."""
    g = empty(loc, (0, R(lean), 0), parent); lathe('pole', [(0, 0), (.022, 0), (.019, h), (0, h)], mat('pole' + pole, pole, .35, coat=.4), (0, 0, 0), 24, g); ball((0, 0, h + .025), .036, goldm(cap), g); W_, H_ = 1600, int(1600 * fh / w)
    def dr(d, im):
        im.paste(color, (0, 0, W_, H_)); n = len(lines); hs = sizes or [1] * n; tot = sum(hs); y = H_ * .5 - H_ * .5 * .84; 
        for s, k in zip(lines, hs): hh = H_ * .84 * k / tot; ctext(d, W_ * .5, y + hh / 2, s, 'fr' if k >= 1 else 'nu', int(hh * (.92 if k >= 1 else .78)), fg, W_ * .86); y += hh
    pth = drawn('flag' + (name or lines[0].replace(' ', '')) + color.strip('#'), W_, H_, dr); m = picmat(pth, .85, .16, .7); U = lambda u: side * u * w; me = bpy.data.meshes.new('cloth'); bm = bmesh.new(); uv = bm.loops.layers.uv.new('UVMap'); nu, nv = 41, 9; q = lambda u, v: Vector((U(u) * (1 - .03 * u) + side * .02, amp * math.sin(u * 5.6 + v * .7) * min(1, u * 3), h - .04 - fh * (1 - v) - .05 * u * u + .018 * math.sin(u * 5.6 + 1.2)))
    V = [[bm.verts.new(q(i / (nu - 1), j / (nv - 1))) for i in range(nu)] for j in range(nv)]
    for j in range(nv - 1):
        for i in range(nu - 1):
            f = bm.faces.new((V[j][i], V[j][i + 1], V[j + 1][i + 1], V[j + 1][i]))
            for lp, (a, b) in zip(f.loops, ((i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1))): lp[uv].uv = ((a / (nu - 1)) if side > 0 else 1 - a / (nu - 1), b / (nv - 1))
    bm.to_mesh(me); bm.free(); o = obj('cloth', me, m, parent=g); o.modifiers.new('s', 'SOLIDIFY').thickness = .012; return g
def signpost(loc, h, items, w=.95, bh=.21, wood='#B9845A', fg='#FFFFFF', snow_=True, gap=.05, ts=.115, rot=0):
    """A wooden post with arrow boards: items = [(text, colour, side)]."""
    g = empty(loc, (0, 0, R(rot))); W_ = mat('wood' + wood, wood, .7, bump=(9, .5, .02)); box('post', (.085, .085, h), W_, (0, .05, h / 2), .02, parent=g); z = h - .09 - bh / 2
    for i, (s, c, sd) in enumerate(items):
        t = bh * .55; P = [(-w / 2, -bh / 2), (w / 2 - t, -bh / 2), (w / 2, 0), (w / 2 - t, bh / 2), (-w / 2, bh / 2)]; P = [(sd * x, z_) for x, z_ in P]; b = empty((sd * w * .12, -.02, z), (0, R((-3, 2.5, -2, 3)[i % 4]), 0), g); plate('board', P, w, bh, -.03, .03, mat('bd' + c, c, .5, coat=.25, bump=(6, .12, .01)), .012, b); text(s, 'nu', ts, fg, -sd * t * .28, -ts * .35, -.032, .003, .001, 1.03, parent=b, fit=w * .78)
        if snow_: cap_(b, w * .9, bh / 2, sd)
        z -= bh + gap
    if snow_: ball((0, .05, h + .005), .075, snowm(), g, (1, 1, .5))
    return g
def cap_(parent, w, z, sd=1, t=.035, d=.09, seed=1):
    """A little snow lying on top of something."""
    n = 26; pts = [(-w / 2 + w * i / n - sd * w * .04, z + t * (.55 + .45 * math.sin(i * .9 + seed) ** 2) * math.sin(math.pi * min(1, max(0, i / n))) ** .35) for i in range(n + 1)]; P = pts + [(pts[-1][0], z - .012), (pts[0][0], z - .012)]; o = plate('cap', P, w, .3, -d / 2, d / 2, snowm(), .012, parent, 3); return o
def path_text(s, font, size, color, pts, y, ext=.004, **k): pass

exec(open(f'{F4}/{GO[1]}.py').read())
if GO[2] != 'none': SCENES[GO[2]](); exec(compile(_b, 'render', 'exec'))
