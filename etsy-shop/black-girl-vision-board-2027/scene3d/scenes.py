# The photos of the listing that show the board in a room. Loaded by world.py.
SCENES = {}
import json
def scene(f): SCENES[f.__name__] = f; return f
def console(wood='#8A5A3A', z=0, w=14, d=2.6): box('top', (w, d, .32), mat('wood' + wood, wood, .5, bump=(4, .18, .02), coat=.12), (0, -d / 2, z - .16), .03)
def wall(c='#EADBCB'): box('wall', (60, .2, 40), mat('wall' + c, c, .93, bump=(1.6, .22, .05)), (0, .13, 5), .001)

@scene
def home():
    """Photo 2: board 1 on the wall over a wooden shelf, late sun."""
    wall(OPT.get('wall', '#EADBCB')); console(); board(OPT.get('b', 0), 0, 3.05)
    z = books(-3.05, -1.15, 0, [(1.9, 1.35, .3, '#EFE2D0'), (1.75, 1.25, .24, WINE), (1.6, 1.15, .28, CARAMEL)], 4, 6); candle(-3.05, -1.2, .33, .62, '#8C2F40', z)
    olive(3.98, -1.0, 0, .8, 5, 6)
    text('On your wall tonight', 'bod', .8, WINE, 0, 6.02, -.05, .02, .004, .96)
    lamp(); window_sun((-1.5, 0, 3.4), e=OPT.get('sun', 3)); camera(OPT.get('fw', 9.9), OPT.get('mid', 3.2), 3.6, 17, 1.0, 9)

def layers(front):
    """OPT layer: 'back' = the room without the things on the shelf (their shadows stay), 'front' = only the things, on transparent."""
    L = OPT.get('layer')
    if not L: return
    kids = lambda o: [o] + [k for c in o.children for k in kids(c)]; F = {k for o in front for k in kids(o)}
    for o in bpy.data.objects:
        if o.type not in ('MESH', 'CURVE', 'FONT') or o.name.startswith('g'): continue
        if L == 'back' and o in F: o.visible_camera = False
        if L == 'front' and o not in F: o.is_holdout = True
    S.render.film_transparent = L == 'front'
@scene
def hero():
    """Photo 1, version D: the board on a burgundy wall, the title above it on the wall."""
    wall(OPT.get('wall', '#5B0E1F')); console(OPT.get('wood', '#6B3F28')); board(OPT.get('b', 1), 0, 2.72, tapes=None)
    if OPT.get('title', 1):
        for t, zz, sz in (('Black Girl', 6.5, 1.1), ('Vision Board Kit', 5.58, 1.1)): text(t, 'bod', sz, CREAM, 0, zz, -.05, .03, .006, .94)
    n = set(bpy.data.objects); z = books(-3.62, -1.0, 0, [(1.7, 1.25, .28, '#EFE2D0'), (1.55, 1.15, .22, PINK), (1.42, 1.05, .26, CARAMEL)], 4, 6); candle(-3.62, -1.05, .3, .56, '#F6E7E1', z); olive(3.75, -1.1, 0, .8, 5, 6); n = set(bpy.data.objects) - n
    lamp(key=1150, fill=560); window_sun((-1.5, 0, 4.4), e=OPT.get('sun', 3)); camera(OPT.get('fw', 10.55), OPT.get('mid', 3.57), 3.7, 17, 1.0, 9); layers(n)

@scene
def table():
    """Video: an empty table seen from above, in the late sun."""
    box('table', (40, 40, .3), mat('table', '#EBD9C6', .7, bump=(2.2, .12, .03)), (0, 0, -.15), .01); lamp(700, 420, 0, .55); window_sun((-1.2, .8, 0), (.62, .3, -.72), 2.2, 8.5, 11, 3, 2, .4); camera_at((0, -.01, 17), (0, 0, 0), 10.6, 12)

# ---------- listing v2: walls and tables made of the real pictures, words and pages ----------
def pic(id, x, z, w, h, px=50, py=30, y=-.03, rot=0, t=.02, glow=.3, base=.72, parent=None):
    """A printed picture (assets/ph) or a word strip (assets/w), cut to w x h around px, py in percent, on card."""
    path = f'{A}/w/{id}.png' if os.path.exists(f'{A}/w/{id}.png') else f'{A}/ph/{id}.jpg'; c = empty((x, y, z), (0, R(rot), 0), parent)
    slab('paper', w, h, .004, 0, t, mat('card', '#FFFFFF', .85), .003, c); m = picmat(path, base, glow, .5); o = slab('print', w, h, .004, -.0012, -.0012, m, 0, c)
    iw, ih = [n for n in m.node_tree.nodes if n.type == 'TEX_IMAGE'][0].image.size; a = (w / h) / (iw / ih); su, sv = (1, 1 / a) if (a > 1) != ('/w/' in path) else (a, 1); cu, cv = su / 2 + (1 - su) * px / 100, 1 - sv / 2 - (1 - sv) * py / 100
    for l in o.data.uv_layers.active.data: l.uv = (cu + (l.uv[0] - .5) * su, cv + (l.uv[1] - .5) * sv)
    return c
def person(name, x, z, w, y=-1.2, glow=.6, base=.3, flip=False, parent=None):
    """A woman of the kit, cut out of her picture (assets/cut, with alpha). x = middle, z = lower edge."""
    im = bpy.data.images.load(f'{A}/cut/{name}.png', check_existing=True); h = w * im.size[1] / im.size[0]; m = picmat(f'{A}/cut/{name}.png', base, glow, .8).copy(); n, l = m.node_tree.nodes, m.node_tree.links
    tx = [q for q in n if q.type == 'TEX_IMAGE'][0]; mx = n.new('ShaderNodeMixShader'); tr = n.new('ShaderNodeBsdfTransparent'); l.new(tx.outputs[1], mx.inputs[0]); l.new(tr.outputs[0], mx.inputs[1]); l.new(n['Principled BSDF'].outputs[0], mx.inputs[2]); l.new(mx.outputs[0], n['Material Output'].inputs[0])
    c = empty((x, y, z + h / 2), parent=parent); c.scale = (-1 if flip else 1, 1, 1); slab('person', w, h, .001, 0, 0, m, 0, c); return h
def masonry(cols, x0, z0, w, gap=.055, seed=2, tilt=.5, **k):
    """Columns of pictures and word strips, filled from the top. Every entry: (id, height[, px, py])."""
    rnd = random.Random(seed)
    for i, c in enumerate(cols):
        x, z = x0 + w / 2 + i * (w + gap), z0 + (c[0] if isinstance(c[0], (int, float)) else 0)
        for e in c:
            if isinstance(e, (int, float)): continue
            id, h, *p = e; pic(id, x, z - h / 2, w, h, *(p or (50, 30)), y=-rnd.uniform(.03, .1), rot=rnd.uniform(-tilt, tilt), **k); z -= h + gap
def goldframe(w, h, x, z, y, r=.012, parent=None, m=None): tube([(x - w / 2, y, z - h / 2), (x + w / 2, y, z - h / 2), (x + w / 2, y, z + h / 2), (x - w / 2, y, z + h / 2)], r, m or mat('gold', '#C9A45C', .32, .9), parent, True)

@scene
def joy():
    """Photo 1, version A: a wall of real pictures and words, one laughing woman of the kit in front, the name on a burgundy plate."""
    wall('#F3E7DC'); W = 1.72
    masonry([[('05-6', 2.0, 50, 22), ('debt-free', .62), ('07-12', 1.0, 50, 50), ('06-4', 2.3, 50, 40), ('03-8', 2.2, 50, 20)],
             [.12, ('03-6', 1.25), ('09-5', 2.2, 50, 30), ('my-girls-my-table', .36), ('12-2', 1.9, 50, 20), ('08-2', 1.8), ('04-12', 1.0)],
             [('08-3', 1.15, 70, 40), ('07-1', 2.2), ('02-3', 1.2), ('10-4', 2.2), ('01-12', 1.2)],
             [.2, ('06-1', 2.1, 50, 20), ('07-3', 1.2, 80), ('04-1', 2.2), ('05-3', 1.2), ('12-3', 1.2)],
             [('04-11', 1.2, 50, 50), ('08-7', 2.2, 60, 25), ('this-is-my-year', .72), ('06-5', 2.1, 50, 20), ('10-3', 1.2, 90), ('01-10', 1)],
             [.1, ('07-7', 1.5, 50, 40), ('03-2', 2.3, 50, 12), ('soft-life-strong-back', .36), ('12-1', 2.0, 50, 25), ('04-9', 2.2, 50, 15)]], -5.35, 8.0, W)
    person('joy', .06, 2.02, OPT.get('pw', 5.95), -1.0)
    c = empty((0, -1.75, 1.93)); slab('plate', 7.0, 4.3, .02, 0, .14, mat('plate', '#5B0E1F', .55, bump=(60, .12, .004), coat=.15), .03, empty((0, 0, -.5), parent=c)); goldframe(6.7, 4.0, 0, -.5, -.004, .015, c)
    for t, z, s, col_, f in (('Black Girl', .6, 1.3, '#FFFBF4', 5.4), ('Vision Board', -.44, 1.3, '#FFFBF4', 6.1), ('Kit 2027', -1.22, .8, '#DDBB74', 4)): text(t, 'bod', s, col_, 0, z - (.06 if s > 1 else 0), -.01, .03, .006, .95, parent=c, fit=f, glow=.22)
    lamp(key=1050, fill=520, front=300, amb=.62); window_sun((-1.0, 0, 5.6), (.6, .6, -.42), OPT.get('sun', 2.2), 4.4, 6.2, 3, 2, .22); camera(10.55, 3.957, 4.2, 17, 1.0, 11)
@scene
def proud():
    """Photo 1, version B: a woman of the kit claps for the finished board."""
    wall(OPT.get('wall', '#E3B9B0')); board(OPT.get('b', 1), 1.55, 2.72, tapes=None)
    for t, zz, sz in (('Black Girl', 6.5, 1.12), ('Vision Board Kit', 5.56, 1.12)): text(t, 'bod', sz, OPT.get('tc', WINE), 0, zz, .015, .03, .006, .94, fit=7.5)
    person('clap1', -1.95, -.4, OPT.get('pw', 3.9), -1.3)
    lamp(key=1050, fill=520, front=300, amb=.6); window_sun((-1.5, 0, 4.4), e=OPT.get('sun', 2.4)); camera(10.55, 3.957, 4.2, 17, 1.0, 11)

def alphamat(path, base=.7, glow=.35, rough=.5):
    """A picture with a clear background (sticker or cut-out) as a material."""
    k = ('alpha', path, base, glow)
    if k in _m: return _m[k]
    m = _m[k] = picmat(path, base, glow, rough).copy(); n, l = m.node_tree.nodes, m.node_tree.links; tx = [q for q in n if q.type == 'TEX_IMAGE'][0]
    mx = n.new('ShaderNodeMixShader'); tr = n.new('ShaderNodeBsdfTransparent'); l.new(tx.outputs[1], mx.inputs[0]); l.new(tr.outputs[0], mx.inputs[1]); l.new(n['Principled BSDF'].outputs[0], mx.inputs[2]); l.new(mx.outputs[0], n['Material Output'].inputs[0]); return m
def fly(n, x, z, w, y=-.6, r=0, tx=0, tz=0, curl=.05, base=.72, glow=.34):
    """A real sticker of the kit in the air: w = longer side, r = turn, tx/tz = tilt back / to the side, slightly bent like vinyl."""
    path = f"{OPT.get('st') or ME + '/../stickers/png'}/{n}.png"; im = bpy.data.images.load(path, check_existing=True); a = im.size[0] / im.size[1]; W, H = (w, w / a) if a > 1 else (w * a, w); N = 14
    me = bpy.data.meshes.new('fly'); bm = bmesh.new(); uv = bm.loops.layers.uv.new(); g = [[bm.verts.new(((i / N - .5) * W, -curl * w * (2 * i / N - 1) ** 2, (j / N - .5) * H)) for i in range(N + 1)] for j in range(N + 1)]
    for j in range(N):
        for i in range(N):
            f = bm.faces.new((g[j][i], g[j][i + 1], g[j + 1][i + 1], g[j + 1][i])); f.smooth = True
            for lp, (u, v) in zip(f.loops, ((i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1))): lp[uv].uv = (u / N, v / N)
    bm.to_mesh(me); bm.free(); me.materials.append(alphamat(path, base, glow, .38)); o = bpy.data.objects.new(n, me); col.objects.link(o); o.location = (x, y, z); o.rotation_euler = (R(tx), R(r), R(tz)); return o
@scene
def clap():
    """Photo 1, version B, third edition: she claps and the stickers of the kit fly out; the finished board behind her, true number on a band.
    OPT st: folder with the sticker PNGs (photo_stickers.py at 620 px, plus wine-heart and caramel-star from the drawn ones)."""
    wall(OPT.get('wall', '#F1D0C4')); bs = OPT.get('bs', .86); board(1, OPT.get('bx', 2.3), OPT.get('bz', 3.012), y=-.12, s=bs, tapes=None, edge=.2)
    tc = OPT.get('tc', '#4E000E')
    text('Black Girl', 'bod', 1.75, tc, OPT.get('t1x', -3.66), OPT.get('t1z', 6.66), OPT.get('ty', -.06), .045, OPT.get('tb', .012), OPT.get('tt', .95), OPT.get('al', 'LEFT'), fit=OPT.get('t1', 5.15)); text('Vision Board Kit', 'bod', 1.35, tc, 0, OPT.get('t2z', 5.66), OPT.get('ty', -.06), .045, OPT.get('tb', .012), OPT.get('tt', .95), fit=OPT.get('t2', 7.34))
    person(OPT.get('who', 'clap3'), OPT.get('px', -2.0), OPT.get('pz', .2), OPT.get('pw', 3.75), -1.3, glow=OPT.get('pg', .62), base=OPT.get('pb', .34))
    for a in json.load(open(OPT.get('fly') or ME + '/clap-stickers.json')): fly(*a[:4], **(a[4] if len(a) > 4 else {}))
    c = empty((0, -2.3, OPT.get('cz', .98))); slab('band', 12, 1.0, .004, 0, .1, mat('plate', '#5B0E1F', .5, bump=(60, .12, .004), coat=.15), .01, c); box('line', (12, .02, .035), mat('gold', '#C9A45C', .3, .9), (0, -.012, .47), .004, parent=c)
    for t, x in OPT.get('nums', [[['2,383', 'words, stickers & pictures'], -1.12]]): text(t[0], 'bod', OPT.get('n1', .84), '#E7C67E', x, -.2, -.012, .012, .003, .96, 'RIGHT', parent=c, glow=.3); text(t[1], 'jos', OPT.get('n2', .46), '#FFF6EA', x + .08, -.165, -.012, .008, .002, 1.0, 'LEFT', parent=c, glow=.3)
    for x in OPT.get('dots', []): text('•', 'jos', .5, '#D9B36A', x, -.19, -.012, .008, .002, 1.0, 'CENTER', parent=c, glow=.2)
    lamp(key=950, fill=560, front=330, amb=.62); window_sun((OPT.get('sx', -.5), 0, 4.6), (-.5, .62, -.42), OPT.get('sun', 2.3), 5.2, 7.2, 3, 2, .22); camera(10.55, 3.957, 4.2, 17, 1.0, 11)

@scene
def clap45():
    """Photo 1, version B, fourth edition: the same picture, but every word fits the middle 60 % (Etsy's search grid cuts a 4:3 photo to 4:5).
    Free corners in that crop: top left ("Popular now") and bottom right (video button). OPT st: see clap."""
    wall(OPT.get('wall', '#F1D0C4')); board(1, OPT.get('bx', 1.2), OPT.get('bz', 3.2), y=-.12, s=OPT.get('bs', .608), tapes=None, edge=.2); tc = '#4E000E'
    for t, z, w in OPT.get('title', [['Black Girl', 6.17, 5.58], ['Vision Board Kit', 5.37, 5.62]]): text(t, 'bod', 1.5, tc, OPT.get('tx', 0), z, -.06, .045, .012, .95, fit=w)
    person('clap3', OPT.get('px', -1.86), OPT.get('pz', .2), OPT.get('pw', 2.83), -1.3, glow=.62, base=.34)
    for a in json.load(open(OPT.get('fly') or ME + '/clap45-stickers.json')): fly(*a[:4], **(a[4] if len(a) > 4 else {}))
    c = empty((0, -2.3, .98)); slab('band', 12, 1.0, .004, 0, .1, mat('plate', '#5B0E1F', .5, bump=(60, .12, .004), coat=.15), .01, c); box('line', (12, .02, .035), mat('gold', '#C9A45C', .3, .9), (0, -.012, .47), .004, parent=c)
    nx = OPT.get('nx', -.36); text('2,383', 'bod', .92, '#E7C67E', nx, -.21, -.012, .012, .003, .96, 'RIGHT', parent=c, glow=.3)
    for t, z in (('words, stickers', .06), ('& pictures', -.31)): text(t, 'jos', OPT.get('n2', .42), '#FFF6EA', nx + .14, z, -.012, .008, .002, 1.0, 'LEFT', parent=c, glow=.3)
    lamp(key=950, fill=560, front=330, amb=.62); window_sun((-.5, 0, 4.6), (-.5, .62, -.42), 2.3, 5.2, 7.2, 3, 2, .22); camera(10.55, 3.957, 4.2, 17, 1.0, 11)

def find(n):
    """a page (p/), a cut piece (c/), a strip of words (w/), a sticker (s/), a picture (ph/) or a board"""
    if n[0] == '/': return n
    for d, e in (('p', 'jpg'), ('c', 'png'), ('w', 'png'), ('s', 'png'), ('ph', 'jpg'), ('', 'jpg')):
        f = f'{A}/{d}/{n}.{e}' if d else f'{A}/{n}.{e}'
        if os.path.exists(f): return f
    raise FileNotFoundError(n)
def sheet(n, x, y, w, rot=0, z=.012, curl=.05, h=None, glow=.24, base=.74, seed=None, alpha=False):
    """A printed sheet that lies on the table, seen from above, with softly lifted corners. y grows away from the viewer."""
    path = find(n); m = picmat(path, base, glow, .62); im = [q for q in m.node_tree.nodes if q.type == 'TEX_IMAGE'][0].image; h = h or w * im.size[1] / im.size[0]; rnd = random.Random(seed if seed is not None else n); k = [rnd.uniform(.15, 1) * curl for _ in range(4)]; N = 18
    if alpha:
        m = m.copy(); nn, l = m.node_tree.nodes, m.node_tree.links; tx = [q for q in nn if q.type == 'TEX_IMAGE'][0]; mx = nn.new('ShaderNodeMixShader'); tr = nn.new('ShaderNodeBsdfTransparent'); l.new(tx.outputs[1], mx.inputs[0]); l.new(tr.outputs[0], mx.inputs[1]); l.new(nn['Principled BSDF'].outputs[0], mx.inputs[2]); l.new(mx.outputs[0], nn['Material Output'].inputs[0])
    me = bpy.data.meshes.new('sheet'); bm = bmesh.new(); uv = bm.loops.layers.uv.new('UVMap'); g = []
    for j in range(N + 1):
        r_ = []
        for i in range(N + 1):
            u, v = i / N, j / N; q = 0
            for kk, (cu, cv) in zip(k, ((0, 0), (1, 0), (1, 1), (0, 1))): d = max(0, 1 - math.hypot((u - cu) * w, (v - cv) * h) / (.75 * min(w, h))); q += kk * d ** 2.4
            r_.append(bm.verts.new(((u - .5) * w, (v - .5) * h, q)))
        g.append(r_)
    for j in range(N):
        for i in range(N):
            f = bm.faces.new((g[j][i], g[j][i + 1], g[j + 1][i + 1], g[j + 1][i]))
            for lp, (a, b) in zip(f.loops, ((i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1))): lp[uv].uv = (a / N, b / N)
    bm.to_mesh(me); bm.free(); return obj('sheet', me, m, (x, y, z), (0, 0, R(rot)))
def scissors(x, y, rot=0, s=1, open_=11, z=.05, metal='#C9CCD2', grip='#B98B3C'):
    c = empty((x, y, z), (R(-90), 0, R(rot))); c.scale = (s,) * 3; st, gd = mat('steel', metal, .22, 1), mat('brass', grip, .3, 1)
    for sg in (-1, 1):
        g = empty((0, -.02 * sg, 0), (0, R(sg * open_), 0), c); plate('blade', [(-.09 * sg, -.2), (.075 * sg, -.2), (.085 * sg, .1), (.02 * sg, 1.5), (-.02 * sg, 1.52), (-.085 * sg, .1)], 1, 1, -.02, .02, st, .008, g)
        ex, ez = -.27 * sg, -.98; tube([(-.01 * sg, 0, -.12), (-.05 * sg, 0, -.34), (-.09 * sg, 0, -.5), (-.14 * sg, 0, -.62)], .062, gd, g); tube([(ex + .23 * math.cos(a), 0, ez + .38 * math.sin(a)) for a in [2 * math.pi * i / 40 for i in range(40)]], .058, gd, g, True)
    lathe('pin', [(0, .05), (.05, .05), (.06, .03), (.06, -.05)], gd, (0, 0, 0), 24, empty((0, 0, 0), (R(90), 0, 0), c))
def cup(x, y, s=1, rot=0, c='#F6EDE2'):
    g = empty((x, y, 0), (0, 0, R(rot))); g.scale = (s,) * 3; m = mat('cup' + c, c, .35, coat=.3)
    lathe('saucer', [(0, 0), (.45, 0), (.78, .1), (.8, .125), (.77, .13), (.45, .05), (0, .05)], m, (0, 0, 0), parent=g); lathe('cup', [(0, .06), (.26, .06)] + spline([(.28, .07), (.4, .3), (.45, .62), (.46, .8)]) + [(.455, .82), (.435, .81), (.42, .6), (.38, .3), (0, .2)], m, (0, 0, 0), parent=g)
    lathe('coffee', [(0, .665), (.428, .665)], mat('coffee', '#6B4027', .25, coat=.4), (0, 0, 0), parent=g); lathe('foam', [(0, .672), (.2, .672), (.3, .668)], mat('foam', '#D9B48C', .5), (.02, .03, 0), parent=g)
    tube([(.42 + .27 * math.sin(a), 0, .47 + .22 * math.cos(a)) for a in [math.pi * i / 16 for i in range(17)]], .055, m, g)
def tabletop(c='#EFE0D2', sun=1.7, key=900): box('table', (60, 60, .3), mat('table' + c, c, .75, bump=(2.2, .12, .03)), (0, 0, -.15), .01); lamp(key, 520, 0, .8); window_sun((-1.2, .8, 0), (.62, .3, -.72), sun, 9.5, 13, 3, 2, .4)
def above(fw, x=0, y=0, tilt=.01): camera_at((x, y - tilt, 24), (x, y, 0), fw, 14)

@scene
def inside():
    """Everything inside, laid out on a table. The words and numbers are set over the picture by listing2.mjs."""
    tabletop('#F0E2D5'); P = 2.16
    for x, y, l in ((-6.35, 2.62, (('2-13', -5, .1, .1), ('3-14', 5, -.05, .05), ('2-4', -1, 0, 0))), (-3.95, 2.62, (('2-25', 7, .1, .12), ('1-31', 3, .06, .06), ('1-19', -1.5, 0, 0))), (-6.35, -1.62, (('2-33', -4, -.1, .1), ('2-3', 1.5, 0, 0))), (-3.95, -1.62, (('4-26', 4, .1, .05), ('2-9', -1, 0, 0))),
                    (3.95, 2.62, (('1-7', -4, -.1, .1), ('2-10', 1.5, 0, 0))), (6.35, 2.62, (('1-49', 7, .1, .12), ('1-46', 3, .06, .06), ('1-43', -1.5, 0, 0))), (3.95, -1.62, (('4-28', -4, -.1, .1), ('4-27', 1, 0, 0))), (6.35, -1.62, (('1-15', 5, .1, .1), ('1-11', -1, 0, 0)))):
        for i, (n, r, dx, dy) in enumerate(l): sheet(n, x + dx, y + dy, P, r, .012 + i * .03, .05 if i == len(l) - 1 else .006)
    sheet('b0', 0, 1.42, 5.0, 0, .012, .03)
    for i, (n, x, y, r) in enumerate((('22-1', -1.62, -2.35, 4), ('23-3', 1.62, -2.35, -5), ('22-4', 0, -2.42, -1))): sheet(n, x, y, 1.72, r, .012 + i * .02)
    for i, (n, x, y, r) in enumerate((('35-1', -5.9, -5.0, 4), ('33-3', -2.95, -5.15, -4), ('35-3', .05, -5.05, 3), ('33-1', 3.05, -5.1, -3), ('36-3', 6.0, -5.0, 4))): sheet(n, x, y, 2.75, r, .012 + i * .004)
    above(15.4)
K = 1.75   # pieces on the table are shown closer than whole pages
@scene
def lines():
    """Words and lines, cut out, on a table."""
    tabletop('#E9CFC6')
    C = (('debt-free', 'i-read-the-whole-contract-changed-two-lines-and-signed', 'my-sisters', 'the-group-chat-finally-traveled-all-of-us-on-time-even', 'girls-trip', 'we-danced-in-the-kitchen-while-the-rice-burned'),
         ('i-asked-for-more-they-said-yes-before-i-finished-the-sentenc', 'loved-out-loud', 'my-passport-is-full-and-slightly-sticky-from-a-mango', 'black-love', 'they-call-me-doctor-now-my-aunt-calls-me-doctor-at-breakfast', 'six-figures'),
         ('homeowner', 'i-painted-the-bedroom-burgundy-and-asked-nobody', 'i-married-my-best-friend-in-a-garden-in-flat-shoes', 'first-class')); rnd = random.Random(5)
    for a, c in enumerate(C):
        for b_, n in enumerate(c): sheet(n, -3.5 + a * 3.5 + rnd.uniform(-.1, .1), 1.72 - b_ * 1.02 - (.12, 0, .2)[a], 1.86 * K, rnd.uniform(-3, 3), .012 + (a + b_) * .008, .03)
    scissors(3.7, -2.75, 62, 1.0, z=.16); above(11, 0, .02)
@scene
def extras():
    """Stickers, letters, checks, boarding passes and paper tape, cut out, on a table."""
    tabletop('#F3E7DA')
    for i, (n, x, y, r) in enumerate((('36-3', -3.35, -.1, 7), ('35-1', -2.75, -1.2, -5), ('33-1', 3.1, .1, -6), ('34-2', 2.7, -1.1, 5), ('p11-1', 0, 1.35, 0))): im = bpy.data.images.load(find(n), check_existing=True); sheet(n, x, y, (2.75 if n[0] != 'p' else 2.0) * (1.25 if n[0] != 'p' else 1), r, .012 + i * .014, .05)
    for i, (l, x, r) in enumerate(zip('MYYEAR', (-1.55, -.72, .52, 1.32, 2.1, 2.88), (-4, 3, -2, 4, -3, 5))): sheet('27-%d' % LET[l], x - .65, -2.35 + .06 * (i % 2), .74, r, .08 + i * .004, .02)
    for i, (n, x, y, w, r) in enumerate((('wine-crown', -4.6, 1.5, 1.0, -10), ('caramel-afro', -3.4, 1.55, 1.15, 5), ('wine-headwrap', -2.15, 1.5, 1.1, -4), ('wine-heart', 2.05, 1.6, .95, 10), ('cocoa-locs', 3.2, 1.55, 1.15, -5), ('wine-hoops', 4.55, 1.55, .95, 6), ('caramel-house', -4.75, -2.35, 1.05, 8), ('wine-key', -3.55, -2.55, .95, -12),
        ('wine-plane', 3.6, -2.35, 1.05, 10), ('caramel-gradcap', 4.75, -2.45, 1.0, -8), ('wine-lipstick', .25, -1.05, .9, 12), ('caramel-coins', -.2, -.15, .9, -6), ('wine-pick', .65, .05, .9, 8), ('cocoa-butterfly', -4.85, -3.55, .85, 10), ('wine-sun', 4.85, -3.55, .9, 0), ('wine-perfume', -4.95, .55, .85, 5), ('wine-passport', 4.95, .95, .85, -5))): sheet(n, x, y, w, r, .12 + i * .003, .03, alpha=True, seed=i)
    for i, (n, x, r) in enumerate((('caramel-suitcase', -3.72, -6), ('wine-camera', -2.6, 8), ('caramel-cake', -1.5, -4), ('wine-rose', -.45, 7), ('cocoa-coffee', .6, -8), ('caramel-dumbbell', 1.7, 10), ('wine-ring', 2.75, -5), ('caramel-star', 3.75, 9))): sheet(n, x, -3.58 + .05 * (i % 2), .9, r, .2 + i * .003, .03, alpha=True, seed=40 + i)
    above(11, 0, .02)
@scene
def stickers():
    """A table full of the real stickers. Places come from pack.py: OPT pack = its json, OPT dirs = folders with the PNGs."""
    import json; tabletop(OPT.get('c', '#E7C6BD'), 1.5)
    for i, (n, x, y, w, r) in enumerate(json.load(open(OPT['pack']))): sheet(next(f'{d}/{n}.png' for d in OPT['dirs'] if os.path.exists(f'{d}/{n}.png')), x, y, w, r, .02 + (i % 7) * .006, .05, alpha=True, seed=i, glow=.3)
    above(11, 0, .02)
LET = dict(M=13, Y=25, E=5, A=1, R=18)
@scene
def three():
    """The three finished boards side by side on one wall."""
    wall('#E6CABF'); box('floor shelf', (30, 2.4, .34), mat('woodw', '#8A5A3A', .5, bump=(4, .18, .02), coat=.12), (0, -1.2, -.17), .03)
    for k, x in ((0, -5.85), (1, 0), (2, 5.85)): board(k, x, 5.75, tapes=None, edge=.14)
    text('Three boards, already finished', 'bod', 1.35, WINE, 0, 10.05, .02, .025, .005, .95, fit=13.4); text('Print six sheets, tape them, hang them tonight', 'jos', .62, COCOA, 0, 9.05, .025, .008, .001, 1.0)
    for x, a, b_ in ((-5.85, 'Paid & Keyed', 'money, home, career, business'), (0, 'Soft & Loved', 'love, beauty, sisters, faith, rest'), (5.85, 'The Whole House', 'pictures from every room')): text(a, 'bod', .74, WINE, x, 2.35, .02, .018, .003, .96); text(b_, 'jos', .43, COCOA, x, 1.76, .025, .007, .001, 1.0)
    z = books(-7.1, -1.1, 0, [(1.9, 1.35, .3, WINE), (1.75, 1.25, .24, '#EFE2D0'), (1.6, 1.15, .28, CARAMEL)], 4, 6); candle(-7.1, -1.15, .3, .5, '#8C2F40', z); olive(8.0, -1.0, 0, .42, 5, 6); candle(0, -1.0, .27, .45, '#F6E7E1'); candle(.75, -1.2, .22, .34, '#5B0E1F')
    lamp(1250, 520, 300, .5); window_sun((-3.5, 0, 6.5), e=2.5, w=5.4, h=8.4, bar=.32); camera(17.7, 5.35, 5.2, 28, 1.0, 12)
@scene
def keys():
    """The paper keys: written on, cut out, hung up with ribbon."""
    wall('#5B0E1F'); rb = mat('ribbon', '#C9A45C', .5); gd = mat('gold', '#C9A45C', .32, .9)
    for n, x, z, r, L in (('22-2', -.7, 2.95, 3, .95), ('22-4', 1.6, 1.75, -2.5, 2.1), ('23-3', 3.85, 3.0, 3, .9)):
        im = bpy.data.images.load(find(n), check_existing=True); w = 2.5; h = w * im.size[1] / im.size[0]; c = empty((x, -.14 if n != '22-4' else -.26, z), (0, R(r), 0))
        slab('card', w, h, .02, 0, .03, mat('card', '#FFFFFF', .85), .004, c); slab('print', w, h, .02, -.0012, -.0012, picmat(find(n), .78, .26, .55), 0, c)
        for sx in (-.42, .42): lathe('hole', [(0, .02), (.05, .02), (.075, .012), (.075, 0)], gd, (0, 0, 0), 24, empty((sx * w * .5, -.004, h / 2 - .14), (R(90), 0, 0), c)); tube([(sx * w * .5, -.02, h / 2 - .14), (0, .05, h / 2 + L)], .022, rb, c)
        lathe('pin', [(0, .16), (.09, .16), (.12, .1), (.05, .06), (.05, 0)], gd, (0, 0, 0), 32, empty((0, .13, h / 2 + L), (R(90), 0, 0), c))
    person('clap1', -3.55, -1.35, 3.9, -1.3); lamp(key=1250, fill=620, front=420, amb=.6); window_sun((1.5, 0, 3.4), e=2.4); camera(10.55, 2.9, 3.4, 17, 1.0, 11)
@scene
def phones():
    """The doors as phone wallpapers."""
    tabletop('#E9CFC6'); w, h = 2.05, 4.2
    for i, (n, x, y, r) in enumerate((('wp/02', -3.6, -.75, 5), ('wp/09', -1.25, -.5, -3), ('wp/04', 1.2, -.7, 3), ('wp/08', 3.6, -.55, -5))):
        c = empty((x, y, .1), (R(-90), 0, R(r))); slab('body', w, h, .3, 0, .1, mat('alu', '#2B2023', .3, .8), .03, c); slab('glass', w - .04, h - .04, .28, -.002, .003, mat('bezel', '#0C0A0C', .15, 0, coat=.5), 0, c); slab('screen', w - .14, h - .14, .23, -.004, -.004, picmat(f'{A}/{n}.jpg', .5, .55, .3, .15), 0, c)
    above(11, 0, .02)
@scene
def month():
    """January, filled in by hand, next to the plan of the whole year."""
    tabletop('#EED9CD'); sheet('1-3', 1.95, -.55, 2.75, -6, .012, .05); sheet('january', -.98, -.5, 2.95, 2, .04, .05); sheet('22-1', 2.2, -1.85, 1.35, 7, .07, .03); d = R(24); p0 = Vector((-2.82, -1.75, .06)); stylus(p0, p0 + Vector((math.sin(-d) * -.35, 1.95, .02)), .05, '#5B0E1F'); above(6.4, 0, .02)
@scene
def ten():
    """The ten pages of one room, laid out on a table."""
    tabletop('#EAD3C0'); rnd = random.Random(9)
    for i in range(10): sheet(f'2-{i + 1}', -4.4 + (i % 5) * 2.2, .86 - (i // 5) * 2.86, 2.06, rnd.uniform(-1.6, 1.6), .012, .05)
    above(11.4, 0, .02)
