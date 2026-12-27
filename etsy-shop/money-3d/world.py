# The 3D rooms of two money listings (Budget Spreadsheet 2027 and Money Planner App), built and lit in Blender Cycles from code.
#   python world.py <assets> <budget|app> <scene> <out.png> [width] [samples] [json opts]       1 unit = 10 cm
# The basics (materials, laptop, phone, balloons, light, camera) come from ../vision-planner-2027/listing-v2; this file adds the money things.
# Screens and lifted cards show the real spreadsheet (shots-budget.mjs) and the real app (shots-app.mjs, cuts-app.mjs).
import sys, os, json
M3 = os.path.dirname(os.path.abspath(__file__)); V2 = os.path.join(M3, '../vision-planner-2027/listing-v2'); ARG = sys.argv[1:]
sys.argv = ['world.py', ARG[0], 'none'] + ARG[3:]; _p = os.path.join(V2, 'world.py')
exec(compile(open(_p).read().replace('os.path.abspath(__file__)', repr(_p), 1), 'v2', 'exec')); exec(open(os.path.join(V2, 'scenes.py')).read()); SCENES = {}
mat('hinge', '#46554C', .4, .6)
Q = __import__('mathutils').Quaternion
CUTS = {}
for _f in ('a', 's'):
    if os.path.exists(f'{A}/cut/{_f}.json'): CUTS.update(json.load(open(f'{A}/cut/{_f}.json')))

# ---------- things ----------
def pop(name, loc, w, rot=(0, 0, 0), t=.045, glow=.42, base=.6, edge='#FFFFFF', parent=None, rad=None, pad=.012):
    """A real card of the product, lifted off its screen. loc = centre, w = width."""
    W, H, r = CUTS[name]; h = w * H / W; r = (rad or r) * w / W; c = empty(loc, tuple(R(a) for a in rot), parent)
    slab('popb', w + 2 * pad, h + 2 * pad, r + pad, 0, t, mat('pe' + edge, edge, .45, coat=.25), .012, c); slab('popf', w, h, r, -.0014, -.0014, picmat(f'{A}/cut/{name}.png', base, glow, .45, .08), 0, c); c['wh'] = (w, h); return c
def split_(o, a=32): m = o.modifiers.new('es', 'EDGE_SPLIT'); m.split_angle = R(a); return o
def goldm(c='#F0B94F', r=.24): return mat('goldc' + c, c, r, 1, bump=(26, .05, .004))
def coin(loc, r=.17, rot=(0, 0, 0), sym='$', color='#F0B94F', parent=None, t=None, sc=None):
    """A gold play coin; flat with its face up when rot is 0."""
    t = t or r * .24; c = empty(loc, tuple(R(a) for a in rot), parent); k = r * .05
    o = lathe('coin', [(0, t / 2 - k), (r * .80, t / 2 - k), (r * .845, t / 2), (r * .95, t / 2), (r, t / 2 - k), (r, -t / 2 + k), (r * .95, -t / 2), (r * .845, -t / 2), (r * .80, -t / 2 + k), (0, -t / 2 + k)], goldm(color), (0, 0, 0), 64, c); split_(o)
    if sym: k2 = (.60 if len(sym) > 1 else 1); q = text(sym, 'fr', r * 1.18 * k2, '#D99A2E', 0, 0, 0, r * .04, r * .012, .96, rot=(0, 0, 0), parent=c); q.data.materials.clear(); q.data.materials.append(goldm(sc or '#D9962A', .3)); q.location = (0, -r * .41 * k2, t / 2 - k)
    return c
def stack(x, y, n, r=.17, z=0, seed=1, sym='$', color='#F0B94F'):
    rnd = random.Random(seed); t = r * .24
    for i in range(n): coin((x + rnd.uniform(-1, 1) * r * .07, y + rnd.uniform(-1, 1) * r * .07, z + t * (i + .5)), r, (0, 0, rnd.uniform(-25, 25)), sym if i == n - 1 else None, color)
    return z + t * n
def npz(name, m, loc, s, rot=(0, 0, 0), parent=None):
    d = np.load(f'{A}/bal/{name}.npz'); me = bpy.data.meshes.get('npz' + name + m.name)
    if not me: v, f = d['v'], d['f']; me = bpy.data.meshes.new('npz' + name + m.name); me.vertices.add(len(v)); me.vertices.foreach_set('co', v.ravel()); me.loops.add(f.size); me.loops.foreach_set('vertex_index', f.ravel()); me.polygons.add(len(f)); me.polygons.foreach_set('loop_start', np.arange(0, f.size, 3)); me.update(); me.validate()
    o = obj(name, me, m, loc, tuple(R(a) for a in rot), parent=parent); o.scale = (s,) * 3; return o
def ball(loc, r, m, parent=None, sq=(1, 1, 1)):
    me = bpy.data.meshes.new('ball'); bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=40, v_segments=24, radius=r); bm.to_mesh(me); bm.free(); o = obj('ball', me, m, loc, parent=parent); o.scale = sq; return o
def piggy(x, y, z=0, s=1, turn=0, color='#F07FA3', coin_=True, drop=None):
    """A glossy piggy bank that looks at you."""
    g = empty((x, y, z), (0, 0, R(turn))); g.scale = (s,) * 3; M = mat('pig' + color, color, .32, coat=.35, sss=.05); npz('pig', M, (0, 0, 0), 1, parent=g); E = mat('eye', '#2A1420', .12, coat=1)
    for sx in (-1, 1): ball((sx * .165, -.505, .635), .036, E, g, (1, .7, 1.12)); ball((sx * .155, -.533, .651), .0095, mat('glint', '#FFFFFF', .3, glow=1.2), g)
    tube([(.055 * math.sin(a) * (1 - a / 16), .55 + a * .016, .60 + .055 * math.cos(a) * (1 - a / 16)) for a in [i * .22 for i in range(46)]], .02, M, g)
    if coin_: coin((0, .06, drop or .985), .165, (0, 90, 0), '$', parent=g)
    return g
def pilea(x, y, z=0, s=1, seed=4, n=17, pot='#FBF6EC', leaf='#4E8A58', tall=1):
    """A little money plant: round leaves on thin stems, in a ribbed pot."""
    rnd = random.Random(seed); g = empty((x, y, z)); g.scale = (s,) * 3; PM = mat('pot' + pot, pot, .55, bump=(16, .12, .01), coat=.12)
    lathe('pot', [(0, 0), (.2, 0)] + [(.21 + .075 * i / 12 + .006 * math.sin(i * 2.6), .02 + .36 * i / 12) for i in range(13)] + [(.30, .39), (.30, .46), (.285, .47), (.262, .465), (.255, .40), (0, .40)], PM, (0, 0, 0), parent=g); lathe('soil', [(0, .415), (.256, .405)], mat('soil', '#5A4032', .95, bump=(40, .6, .02)), (0, 0, 0), parent=g)
    ST = mat('pst', '#8FB077', .5, sss=.1); LM = [mat('plf%d%s' % (i, leaf), c, .3, coat=.35, sss=.06) for i, c in enumerate((leaf, '#6BA36B', '#3F7A4C'))]; tube([(0, 0, .38), (.01, 0, .62), (-.01, .01, .8 * tall)], .024, mat('trunk', '#8A6B4C', .7), g)
    for i in range(n):
        k = i / n; a = i * 2.39996 + rnd.uniform(-.2, .2); el = R(80 - 86 * k + rnd.uniform(-6, 6)); L = (.42 + .20 * k + rnd.uniform(-.04, .05)); b = Vector((0, 0, (.80 - .22 * k) * tall)); d = Vector((math.cos(a) * math.cos(el), math.sin(a) * math.cos(el), math.sin(el))); tip = b + d * L + Vector((0, 0, -.05 * k)); r = rnd.uniform(.115, .165) * (1.0 if k > .15 else .72)
        tube([tuple(b.lerp(tip, t / 9) + Vector((0, 0, .06 * math.sin(math.pi * t / 9)))) for t in range(10)], .0065, ST, g)
        nrm = (d * .55 + Vector((0, -.35, .72))).normalized(); q = empty(tip, parent=g); q.rotation_mode = 'QUATERNION'; q.rotation_quaternion = Vector((0, 0, 1)).rotation_difference(nrm)
        o = lathe('lf', [(0, .012), (r * .3, .010), (r * .65, 0), (r * .93, -.020), (r, -.034), (r * .97, -.036), (r * .6, -.012), (0, 0)], LM[rnd.randrange(3)], (0, 0, 0), 40, q); ball((0, 0, .012), .012, mat('ldot', '#DDEBC4', .5), q, (1, 1, .4))
    return g
def bars3(x, y, vals, w=.2, gap=.05, h=1.2, cols=('#2F6B4D',), labels=None, lc='#1F4A36', z=0, d=.26, coat=.35, base=None, top=None, ls=.075):
    """A bar chart made of real numbers: heights follow vals exactly."""
    mx = max(vals); X = []
    for i, v in enumerate(vals):
        c = cols[i % len(cols)]; hh = h * v / mx; xx = x + (i - (len(vals) - 1) / 2) * (w + gap); box('bar', (w, d, hh), mat('bar' + c, c, .32, coat=coat), (xx, y, z + hh / 2), min(.03, w * .16)); X.append((xx, z + hh))
        if labels: text(labels[i], 'nu', ls, lc[i] if isinstance(lc, list) else lc, xx, z + .05, y - d / 2 - .004, .002, .0006, 1.0, fit=w * .92)
    if base: box('base', (len(vals) * (w + gap) + .08, d + .14, .05), mat('bs' + base, base, .5), (x, y, z - .025), .015)
    return X
def arc(a0, a1, r0, r1, n=None): n = n or max(3, int(abs(a1 - a0) / 3)); A0 = [R(a0 + (a1 - a0) * i / n) for i in range(n + 1)]; return [(r1 * math.sin(a), r1 * math.cos(a)) for a in A0] + [(r0 * math.sin(a), r0 * math.cos(a)) for a in A0[::-1]]
def donut3(loc, vals, cols, r0=.34, r1=.72, d=.2, rot=(0, 0, 0), gap=1.6, lift=None, parent=None, labels=None):
    """A ring chart: every piece is as big as its number."""
    c = empty(loc, tuple(R(a) for a in rot), parent); tot = sum(vals); a = 0
    for i, v in enumerate(vals):
        s = 360 * v / tot; m = R(a + s / 2); off = (lift or {}).get(i, 0); o = plate('ring', arc(a + gap / 2, a + s - gap / 2, r0, r1), 2 * r1, 2 * r1, -d / 2 - off * .6, d / 2 - off * .6, mat('rg' + cols[i], cols[i], .32, coat=.4), .018, c); o.location = (off * math.sin(m), 0, off * math.cos(m))
        if labels and labels[i]:           # '39%' or 'Bills|39%'
            rm = (r0 + r1) / 2; *nm, pc = labels[i].split('|'); at = ((rm + off) * math.sin(m), (rm + off) * math.cos(m) - .04, -d / 2 - off * .6 - .003); lc = '#1C4634' if cols[i] in ('#E3E4DA',) else '#FFFFFF'
            text(pc, 'nu', .115, lc, at[0], at[1] - (.035 if nm else 0), at[2], .003, .001, parent=c)
            if nm: text(nm[0], 'nu', .072, lc, at[0], at[1] + .075, at[2], .003, .001, parent=c, fit=.36)
        a += s
    return c
def note(loc, w=.7, rot=(0, 0, 0), parent=None): c = empty(loc, tuple(R(a) for a in rot), parent); slab('note', w, w * .46, .02, 0, .006, mat('noteb', '#DDEBCF', .8), .002, c); slab('notef', w, w * .46, .02, -.0012, -.0012, picmat(f'{A}/cut/note.png', .8, .12, .7), 0, c); return c
def envelope(loc, w=.9, color='#CFE8DC', dark='#2F6B4D', label=None, amount=None, rot=(0, 0, 0), notes=2, parent=None):
    """An open envelope with play notes inside. loc = middle of its lower edge."""
    c = empty(loc, tuple(R(a) for a in rot), parent); h = w * .66; M = mat('env' + color, color, .75, sheen=.15); lt = mat('env2' + color, mixc(color, '#FFFFFF', .35), .8)
    slab('eb', w, h, .035, .03, .042, M, .004, c).location = (0, 0, h / 2); f = plate('flap', [(-w / 2 + .03, 0), (w / 2 - .03, 0), (.04, h * .56), (-.04, h * .56)], w, w, .04, .05, lt, .004, c); f.location = (0, 0, h - .01)
    for i in range(notes): note((w * (-.03 + .07 * i), .022 - .008 * i, h * (.98 + .13 * (notes - 1 - i))), w * .86, (0, (-3, 4, 1)[i], 0), c)
    pts = [(-w / 2, 0), (w / 2, 0), (w / 2, h), (w * .06, h * .56), (-w * .06, h * .56), (-w / 2, h)]; plate('front', pts, w, h, -.004, .006, M, .004, c); text_y = -.0055
    if label: text(label, 'nu', w * .115, dark, 0, h * .30, text_y, .003, .001, parent=c, fit=w * .86)
    if amount: text(amount, 'fr', w * .15, dark, 0, h * .11, text_y, .003, .001, parent=c, fit=w * .8)
    return c
def mixc(a, b, u): a, b = a.lstrip('#'), b.lstrip('#'); return '#' + ''.join('%02X' % round(int(a[i:i+2], 16) * (1 - u) + int(b[i:i+2], 16) * u) for i in (0, 2, 4))
def calblock(month, day, loc, s=.7, color=None, rot=(0, 0, 0), ink='#3A2030', parent=None, dz=0):
    """A little desk calendar page: a month and a day."""
    color = color or ROSE; c = empty(loc, tuple(R(a) for a in rot), parent); slab('cb', s, s * 1.06, s * .1, 0, s * .16, mat('cbp', '#FFFDF9', .6), .012, c); t = plate('ct', [(-s / 2, s * .24), (s / 2, s * .24)] + [(s / 2 - s * .1 + s * .1 * math.cos(R(a)), s * .53 - s * .1 + s * .1 * math.sin(R(a))) for a in range(0, 91, 15)] + [(-s / 2 + s * .1 + s * .1 * math.cos(R(a)), s * .53 - s * .1 + s * .1 * math.sin(R(a))) for a in range(90, 181, 15)], s, s, -.012, .02, mat('ch' + color, color, .4, coat=.3), .006, c)
    text(month, 'nu', s * .17, '#FFFFFF', 0, s * .31, -.014, .003, .001, 1.08, parent=c, fit=s * .8); text(day, 'fr', s * .50, ink, 0, -s * .27 + dz, -.002, .006, .002, .96, parent=c, fit=s * .86)
    for sx in (-1, 1): tube([(sx * s * .24, -.03 * s - .01 + s * .09 * math.sin(a) * 1.3, s * .53 + s * .09 * math.cos(a)) for a in [i * math.pi / 8 - .4 for i in range(17)]], s * .022, mat('ringm', '#E9E2DA', .3, .9), c)
    return c
def seal(loc, s, l1, l2, bg=HOT, fg='#FFFFFF', rot=(0, 0, 0), l0=None, n=18):
    """A glossy scalloped badge."""
    c = empty(loc, tuple(R(a) for a in rot)); P = [(s / 2 * (.93 + .07 * math.cos(n * a)) * math.cos(a), s / 2 * (.93 + .07 * math.cos(n * a)) * math.sin(a)) for a in [2 * math.pi * i / 360 for i in range(360)]]; plate('seal', P, s, s, -.05, .05, mat('sl' + bg, bg, .3, coat=.5), .02, c)
    tube([(s * .405 * math.cos(a), -.052, s * .405 * math.sin(a)) for a in [2 * math.pi * i / 90 for i in range(91)]], s * .006, mat('slr' + fg, fg, .5), c)
    if l0: text(l0, 'nu', s * .078, fg, 0, s * .235, -.052, .004, .001, 1.06, parent=c, fit=s * .56)
    text(l1, 'fr', s * .34, fg, 0, -s * .045 if l2 else -s * .11, -.052, .006, .002, .97, parent=c, fit=s * .68)
    if l2: text(l2, 'nu', s * .13, fg, 0, -s * .235, -.052, .004, .001, 1.05, parent=c, fit=s * .55)
    return c
def glass():
    """Clear glass without bending the light: the coins behind it stay bright."""
    if 'glass' in _m: return _m['glass']
    m = _m['glass'] = bpy.data.materials.new('glass'); m.use_nodes = True; n, l = m.node_tree.nodes, m.node_tree.links; t = n.new('ShaderNodeBsdfTransparent'); t.inputs[0].default_value = (.965, .985, .975, 1); g = n.new('ShaderNodeBsdfGlossy'); g.inputs[1].default_value = .04; w = n.new('ShaderNodeLayerWeight'); w.inputs[0].default_value = .22; x = n.new('ShaderNodeMixShader')
    l.new(w.outputs['Facing'], x.inputs[0]); l.new(t.outputs[0], x.inputs[1]); l.new(g.outputs[0], x.inputs[2]); l.new(x.outputs[0], n['Material Output'].inputs[0]); return m
def jar(x, y, z=0, s=1, label=None, n=18, sub=None, lid='#E9B44C', seed=2, lc='#1F4A36', col='#F0B94F', parent=None):
    """A glass jar with coins; n = how many coins are in it."""
    rnd = random.Random(seed); g = empty((x, y, z), (0, 0, 0), parent); g.scale = (s,) * 3; lathe('jar', [(0, .01), (.26, .01)] + spline([(.29, .03), (.31, .10), (.31, .60), (.27, .72), (.255, .76)], 40) , glass(), (0, 0, 0), parent=g); split_(lathe('ring', [(.262, .765), (.285, .765), (.292, .775), (.292, .855), (.285, .865), (.262, .865), (.262, .765)], goldm(lid, .3), (0, 0, 0), parent=g)); zz = .05; i = 0
    while i < n:
        ring = min(5, n - i)
        for k in range(ring): a = 2 * math.pi * k / 5 + zz * 9; rr_ = .165 if ring > 1 else 0; coin((rr_ * math.cos(a), rr_ * math.sin(a), zz + rnd.uniform(0, .018)), .115, (rnd.uniform(-24, 24), rnd.uniform(-24, 24), rnd.uniform(0, 90)), '$' if rnd.random() < .6 else None, col, g, .03)
        i += ring; zz += .052
    if label: q = empty((0, -.318, .36), (0, 0, 0), g); slab('lbl', .54, .27, .035, 0, .006, mat('lblp', '#FFFDF7', .7), .002, q); text(label, 'nu', .085, lc, 0, .025 if sub else -.03, -.002, .002, .0006, parent=q, fit=.48); sub and text(sub, 'n7', .066, lc, 0, -.075, -.002, .002, .0005, parent=q, fit=.48)
    return g
def flat_on(o): o.visible_shadow = False; return o
def snowball(x, y, r, z=0): m = mat('snow', '#F4F8FF', .7, sss=.25, bump=(9, .55, .03)); return ball((x, y, z + r), r, m)
def lock3(loc, s=1, color=HOT, heart_='#FFE3EA', rot=(-4, 5, -10)):
    g = empty(loc, tuple(R(a) for a in rot)); g.scale = (s,) * 3; slab('lock', 1.12, .94, .24, -.2, .2, mat('gloss' + color, color, .22, coat=.8), .13, g); tube([(.33, 0, .4)] + [(.33 * math.cos(a), 0, .62 + .33 * math.sin(a)) for a in [math.pi * i / 24 for i in range(25)]] + [(-.33, 0, .4)], .075, mat('goldm', '#F0C38A', .2, 1), g); o = heart((0, -.21, 0), .46, heart_, (0, 0, 0), True); o.parent = g; return g
def money(s, loc, h=.6, color='#EDB13F', dx=.72, rot=(3, 0, 0)):
    """A word made of foil balloons: digits and $."""
    for i, ch in enumerate(s): k = {'$': 'dollar'}.get(ch, ch); balloon(k, (loc[0] + (i - (len(s) - 1) / 2) * dx * h, loc[1], loc[2]), h * (.8 if ch == '$' else 1), color, (rot[0], (-3, 3, -2, 3)[i % 4], 0))
def arrow(p0, p1, color=HOT, r=.03, bend=.2):
    p0, p1 = Vector(p0), Vector(p1); mid = (p0 + p1) / 2 + Vector((0, 0, bend)); P = [p0.lerp(mid, t).lerp(mid.lerp(p1, t), t) for t in [i / 30 for i in range(31)]]; M = mat('ar' + color, color, .35, coat=.4); tube([tuple(p) for p in P[:-2]], r, M); d = (P[-1] - P[-4]).normalized(); o = lathe('ah', [(0, 0), (r * 2.7, 0), (r * 2.4, r * .5), (0, r * 5)], M, tuple(P[-3])); o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = Vector((0, 0, 1)).rotation_difference(d)

exec(open(f'{M3}/{ARG[1]}.py').read())
if ARG[2] != 'none':
    for f_ in ('note',): pass
    SCENES[ARG[2]](); exec(compile(_b, 'render', 'exec'))
