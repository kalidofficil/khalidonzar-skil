# Our rooms, all dark and warm: green wall, walnut, brass. Loaded by world.py.
if not OPT.get('wide'): _b = _b.replace('WPX * 3 // 4', 'WPX * 5 // 4')
GREEN, BRASS, NIGHT = '#1F3D30', '#C99F55', '#0D0A08'
brass = lambda: mat('brassy', '#D9AE62', .24, 1)
def walnut(name='walnut', a='#2A160C', b='#6A3F24', rough=.38, sc=1.0):
    """Dark walnut: long soft grain, a little gloss."""
    if name in _m: return _m[name]
    m = _m[name] = bpy.data.materials.new(name); m.use_nodes = True; n, l = m.node_tree.nodes, m.node_tree.links; B = n['Principled BSDF']; tc = n.new('ShaderNodeTexCoord'); mp = n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (.12 * sc, 1.5 * sc, 1.5 * sc); l.new(tc.outputs['Object'], mp.inputs[0])
    no = n.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = 2.2; no.inputs['Detail'].default_value = 9; no.inputs['Roughness'].default_value = .62; no.inputs['Distortion'].default_value = .9; l.new(mp.outputs[0], no.inputs['Vector'])
    cr = n.new('ShaderNodeValToRGB'); cr.color_ramp.elements[0].position = .3; cr.color_ramp.elements[0].color = rgb(a); cr.color_ramp.elements[1].position = .74; cr.color_ramp.elements[1].color = rgb(b); l.new(no.outputs[0], cr.inputs[0]); l.new(cr.outputs[0], B.inputs['Base Color'])
    bp = n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .12; bp.inputs['Distance'].default_value = .02; l.new(no.outputs[0], bp.inputs['Height']); l.new(bp.outputs[0], B.inputs['Normal']); B.inputs['Roughness'].default_value = rough; B.inputs['Coat Weight'].default_value = .2; B.inputs['Coat Roughness'].default_value = .25; return m
def panels(c=GREEN, x0=-9, x1=9, z0=0, z1=9, pw=8.4, gap=.9, top=1.0):
    """A painted wall with thin wooden frames on it."""
    M = mat('wall' + c, c, .62, bump=(3, .05, .01)); box('wall', (60, .2, 40), M, (0, .13, 5), .001)
    n = int((x1 - x0) // (pw + gap)) | 1
    for i in range(n):
        cx = (i - n // 2) * (pw + gap); h = z1 - z0 - top
        for k, t in ((0, .1), (.22, .045)):
            w, hh = pw - 2 * k, h - 2 * k; cz = z0 + top * .6 + h / 2
            for x, z, a, b in ((0, hh / 2, w + t, t), (0, -hh / 2, w + t, t), (-w / 2, 0, t, hh), (w / 2, 0, t, hh)): box('mold', (a, .1, b), M, (cx + x, .02, cz + z), .02)
def frame(k, x, z, s=1, t=.2, mount=.24, wood='#1B110B', y=-.1, glow=.24, gold=True):
    """A finished board behind a cream mount in a dark frame with a thin gold edge."""
    w, h = 5.56 * s, 5.08 * s; f = mat('fr' + wood, wood, .35, bump=(5, .12, .01), coat=.3); W, H = w + 2 * mount, h + 2 * mount
    for a, b, p, q in ((0, H / 2 + t / 2, W + 2 * t, t), (0, -H / 2 - t / 2, W + 2 * t, t), (-W / 2 - t / 2, 0, t, H), (W / 2 + t / 2, 0, t, H)): box('frame', (p, .26, q), f, (x + a, y, z + b), .025)
    if gold:
        for a, b, p, q in ((0, H / 2 - .012, W, .035), (0, -H / 2 + .012, W, .035), (-W / 2 + .012, 0, .035, H), (W / 2 - .012, 0, .035, H)): box('lip', (p, .1, q), brass(), (x + a, y - .05, z + b), .01)
    slab('mount', W, H, .005, 0, .02, mat('mount', '#F3E9D8', .9), .002, empty((x, y + .06, z))); paper(f'b{k}.jpg', (x, y + .05, z), w, h, (0, 0, 0), .012, glow=glow)
def picture_light(x, z, w=1.7, e=26, y=-.1):
    """A brass lamp over a picture, its light falls down the paper."""
    tube([(x, .05, z), (x, -.5, z + .16), (x, -.86, z + .1)], .035, brass()); lathe('rose', [(0, 0), (.16, 0), (.16, .05), (.05, .08), (0, .08)], brass(), (0, 0, 0), 40, empty((x, .03, z), (R(90), 0, 0)))
    tube([(x - w / 2, -.88, z + .08), (x + w / 2, -.88, z + .08)], .095, brass()); a = bpy.data.lights.new('pl', 'AREA'); a.shape = 'RECTANGLE'; a.size = w * 1.1; a.size_y = .22; a.energy = e; a.color = (1, .78, .5); a.spread = R(150); o = bpy.data.objects.new('pl', a); col.objects.link(o); o.location = (x, -.95, z - .06); o.rotation_euler = (Vector((x, -.02, z - 3.2)) - o.location).to_track_quat('-Z', 'Y').to_euler()
def dusk(key=520, fill=150, front=120, amb=.16, tint=(.85, .9, 1)):
    area((-9, -11, 12), (0, 0, 3), 5, key, (1, .84, .64)); area((11, -11, 6), (0, 0, 3), 8, fill, (.75, .86, 1)); area((0, -16, 8), (0, 0, 3), 9, front, (1, .92, .82))
    W = bpy.data.worlds.new('w'); S.world = W; W.use_nodes = True; b = W.node_tree.nodes['Background']; b.inputs[0].default_value = (*tint, 1); b.inputs[1].default_value = amb
def desk_light(k=1.0, d=(.55, .5, -.62), fw=13):
    """Warm light from a window on the upper left, over a dark table."""
    area((-9, 7, 13), (0, 0, 0), 4.5, 1500 * k, (1, .88, .72)); area((10, -6, 12), (0, 0, 0), 9, 420 * k, (.86, .92, 1))
    W = bpy.data.worlds.new('w'); S.world = W; W.use_nodes = True; b = W.node_tree.nodes['Background']; b.inputs[0].default_value = (1, .93, .85, 1); b.inputs[1].default_value = .32 * k
def coffee(x, y, s=1, rot=0):
    g = empty((x, y, 0), (0, 0, R(rot))); g.scale = (s,) * 3; m = mat('blackcup', '#14110F', .3, coat=.5)
    lathe('saucer', [(0, 0), (.45, 0), (.78, .1), (.8, .125), (.77, .13), (.45, .05), (0, .05)], m, (0, 0, 0), parent=g); lathe('cup', [(0, .06), (.26, .06)] + spline([(.28, .07), (.4, .3), (.45, .62), (.46, .8)]) + [(.455, .82), (.435, .81), (.42, .6), (.38, .3), (0, .2)], m, (0, 0, 0), parent=g)
    lathe('coffee', [(0, .7), (.43, .7)], mat('espresso', '#2B150A', .12, coat=.6), (0, 0, 0), parent=g); tube([(.42 + .27 * math.sin(a), 0, .47 + .22 * math.cos(a)) for a in [math.pi * i / 16 for i in range(17)]], .055, m, g)
def hfit(): S.camera.data.sensor_fit = 'HORIZONTAL'
def fan(l, x, y, w, z=.012):
    for i, (n, r, dx, dy) in enumerate(l): sheet(n, x + dx, y + dy, w, r, z + i * .03, .07 if i == len(l) - 1 else .01)

@scene
def home():
    """The Good Life over a walnut console, in the evening."""
    panels(pw=8.0, z1=9.6, top=.9); box('top', (16, 2.5, .34), walnut(), (0, -1.25, -.17), .03); frame(OPT.get('b', 3), 0, 3.72, glow=.36); picture_light(0, 6.95, 2.3, 75)
    t = books(-3.35, -1.15, 0, [(1.9, 1.35, .3, '#7A3A1C'), (1.75, 1.25, .24, '#D9C6A4'), (1.6, 1.15, .28, '#14281E')], 4, 6); candle(-3.35, -1.2, .3, .5, '#C99F55', t); olive(3.75, -1.0, 0, .72, 5, 7, '#120C08')
    lathe('bowl', [(0, 0), (.3, .02), (.62, .22), (.7, .42), (.66, .42), (.58, .25), (.28, .07), (0, .06)], brass(), (1.55, -1.45, 0))
    dusk(OPT.get('key', 950), 330, 330, .34); window_sun((-1.6, 0, 3.2), e=OPT.get('sun', .9)); camera(OPT.get('fw', 9.3), OPT.get('mid', 4.3), 4.2, 17, 1.0, 9); S.camera.data.sensor_fit = 'HORIZONTAL'

@scene
def gallery():
    """All four boards on one wall, each under its own lamp."""
    M = mat('gw', '#1B3A2D', .7, bump=(3, .08, .01)); box('wall', (60, .2, 40), M, (0, .13, 5), .001); s = .66
    for i, (k, x, z) in enumerate(((3, -2.2, 6.15), (0, 2.2, 6.15), (1, -2.2, 1.35), (2, 2.2, 1.35))):
        frame(k, x, z, s, .13, .13, '#2A1A10', glow=.42); picture_light(x, z + 2.06, 1.3, 60); n = ['The Builder', 'Dad', 'Out There', 'The Good Life'][k]
        g = empty((x, -.02, z - 2.18)); slab('plate', 1.8, .36, .03, -.03, 0, mat('plate', '#E6C27C', .42, .55), .01, g); text(n, 'zil', .23, '#0E0805', x, z - 2.255, -.056, .002, .0005)
    dusk(420, 260, 300, .25); camera(OPT.get('fw', 9.3), OPT.get('mid', 4.35), 4.2, 17, 1.0, 9); S.camera.data.sensor_fit = 'HORIZONTAL'

@scene
def inside():
    """Everything in the kit, printed and laid out on a walnut table. The words are set over the picture by listing.mjs."""
    box('table', (60, 60, .3), walnut(sc=.8), (0, 0, -.15), .01); P = 2.75
    fan((('2-05', -7, -.25, .05), ('3-09', 5, .25, .1), ('3-01', -1.5, 0, 0)), -4.2, 3.55, P); fan((('1-16', 7, .25, .05), ('1-09', -6, -.25, .1), ('1-05', 1, 0, 0)), 0, 3.55, P); fan((('1-24', -7, -.25, .1), ('1-26', 5, .2, .05), ('1-22', -1, 0, 0)), 4.2, 3.55, P)
    fan((('1-31', 7, .25, .05), ('1-28', -5, -.22, .1), ('1-27', 1.5, 0, 0)), -4.2, -2.3, P); sheet('b3', 0, -2.2, 3.9, -1, .012, .04); fan((('1-40', -7, -.25, .05), ('1-38', 5, .25, .1), ('1-37', -1, 0, 0)), 4.2, -2.3, P)
    scissors(-5.2, -7.15, 62, .95); coffee(5.55, -7.1, 1.0, -30)
    for i, (n, x, y, w, r) in enumerate(OPT.get('st', [])): sheet(n, x, y, w, r, .02 + i * .004, .03, alpha=True)
    desk_light(1.1); above(13); hfit()

@scene
def making():
    """The board halfway: five sheets lie in place, the last one comes, and loose pictures wait."""
    box('table', (60, 60, .3), walnut(sc=.8), (0, 0, -.15), .01); w, h = 5.56, 5.08; slab('card', w + .5, h + .5, .02, -.03, 0, mat('blackcard', '#0F0C0A', .8), .005, empty((0, 0, .0), (R(-90), 0, 0)))
    for i in range(6):
        c, r = i % 3, i // 3; x, y = (c - 1) * w / 3, (.5 - r) * h / 2; l = i == 5; o = sheet('b3s%d' % i, x + (1.0 if l else 0), y - (.75 if l else 0), w / 3, -11 if l else 0, .05 + (.16 if l else .004 * i), .16 if l else .015)
    for n, x, y, hh, r in (('L01-1', -4.5, 2.3, 2.3, 14), ('L05-1', -4.15, -.6, 2.1, -9), ('L12-1', 4.45, 2.6, 2.2, -12), ('H02', -3.0, -3.9, 2.3, 7), ('L21-1', 4.9, .2, 2.0, 8), ('H11', .2, -4.3, 2.2, -5)): sheet(n, x, y, hh * .75, r, .02, .07)
    for n, x, y, ww, r in OPT.get('st', []): sheet(n, x, y, ww, r, .04, .04, alpha=True)
    scissors(3.3, -4.6, 38, .95, 14); coffee(5.0, 5.2, 1.1, 40)
    desk_light(1.25); camera_at((1.2, -14.5, 16), (.15, .35, 0), OPT.get('fw', 11.4), 5.0); hfit()

@scene
def journal():
    """Stickers on a leather notebook."""
    box('table', (60, 60, .3), walnut(sc=.8), (0, 0, -.15), .01); le = mat('leather', '#7A3E1E', .5, bump=(38, .35, .02), coat=.1); g = empty((-.15, .2, 0), (0, 0, R(7)))
    box('cover', (5.0, 7.0, .1), le, (0, 0, .5), .05, parent=g); box('pages', (4.8, 6.8, .4), mat('pages', '#EFE3CD', .9), (.06, 0, .27), .02, parent=g); box('cover', (5.0, 7.0, .08), le, (0, 0, .04), .04, parent=g); box('band', (.2, 7.06, .62), mat('band', '#1B110B', .7), (1.95, 0, .29), .03, parent=g)
    for n, x, y, w, r, on in OPT['st']: sheet(n, x, y, w, r, .565 if on else .02, .02 if on else .05, alpha=True)
    stylus((3.6, -4.6, .09), (4.6, .2, .09), .075, '#14110F'); desk_light(1.25); camera_at((.6, -11.5, 17), (.1, -.1, .3), OPT.get('fw', 9.4), 5.0); hfit()

@scene
def hall():
    """A long hall with all the pictures of the kit on its two walls and The Good Life at the end."""
    L = json.load(open(f'{A}/all.json')); N = len(L) // 2; rows = 7; cols = (N + rows - 1) // rows; w, h, gp = 1.04, 1.26, .09; HW = 3.3; y0 = -5.6; fl = bpy.data.materials.new('floor'); fl.use_nodes = True; b = fl.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = rgb('#060504'); b.inputs['Roughness'].default_value = .09; b.inputs['Coat Weight'].default_value = .6
    ln = cols * (w + gp); H = rows * (h + gp) + .9; dk = mat('dark', '#0C0907', .8)
    box('floor', (30, 80, .2), fl, (0, 20, -.1), .001); box('end', (30, .2, 30), mat('endw', '#1B3529', .7), (0, y0 + ln + 1.4, 5), .001); box('roof', (30, 80, .2), dk, (0, 20, H + 1.1), .001)
    for s in (-1, 1): box('side', (.2, 80, 30), dk, (s * (HW + .12), 20, 5), .001)
    near = lambda c: c < 7
    best = sorted(((c, r) for c in range(cols) for r in range(rows) if c * rows + r < N), key=lambda q: abs(q[0] - 3.2) * 1.15 + abs(q[1] - 3.6) * .7)   # the best seats are at eye level, a few steps in
    for i, n in enumerate(L):
        s = -1 if i % 2 == 0 else 1; c, r = best[i // 2]; p = f'{A}/ph/{n}.jpg' if near(c) else f'{A}/s/{n}.jpg'; e = empty((s * (HW - .03), y0 + c * (w + gp) + w / 2, .55 + (rows - 1 - r) * (h + gp) + h / 2), (0, 0, R(-90 if s > 0 else 90)))
        slab('paper', w, h, .004, 0, .03, mat('card', '#FFFFFF', .85), .003, e); m = picmat(p, .6, .62, .4); o = slab('print', w, h, .004, -.0012, -.0012, m, 0, e); iw, ih = [q for q in m.node_tree.nodes if q.type == 'TEX_IMAGE'][0].image.size; a = (w / h) / (iw / ih); su, sv = (1, 1 / a) if a > 1 else (a, 1)
        for q in o.data.uv_layers.active.data: q.uv = (.5 + (q.uv[0] - .5) * su, 1 - sv / 2 - (1 - sv) * .3 + (q.uv[1] - .5) * sv)
    ye = y0 + ln + 1.2; g = empty((0, ye, 0)); before = set(bpy.data.objects); frame(3, 0, 4.9, 1.05, .2, .2, glow=.7); [setattr(o, 'parent', g) for o in set(bpy.data.objects) - before if not o.parent]
    def dim(*a): area(*a).visible_glossy = False
    for s in (-1, 1): dim((s * 1.2, ye - 4, H), (0, ye, 4), 1.2, 260, (1, .86, .66))
    for i in range(5): dim((0, y0 + 2 + i * ln / 5, H + .9), (0, y0 + 2 + i * ln / 5, 0), 1.6, 260, (1, .9, .76))
    W = bpy.data.worlds.new('w'); S.world = W; W.use_nodes = True; q = W.node_tree.nodes['Background']; q.inputs[0].default_value = (1, .9, .8, 1); q.inputs[1].default_value = .1
    if OPT.get('num'):
        t = text(OPT['num'], 'alfa', 2.3, '#E2B564', 0, .03, -1.2, .22, .03, 1.06); t.data.materials.clear(); gm = mat('goldnum', '#F3CF92', .2, 1); t.data.materials.append(gm); nt = gm.node_tree
        ge, se, mr, cb, ad, no = [nt.nodes.new('ShaderNode' + q) for q in ('NewGeometry', 'SeparateXYZ', 'MapRange', 'CombineXYZ', 'VectorMath', 'VectorMath')]; mr.clamp = False; nt.links.new(ge.outputs['Position'], se.inputs[0])   # bent a little in the light, so the gold runs from dark to bright
        for q, v in (('From Min', 0), ('From Max', 1.75), ('To Min', -.1), ('To Max', .62)): mr.inputs[q].default_value = v
        nt.links.new(se.outputs[2], mr.inputs[0]); nt.links.new(mr.outputs[0], cb.inputs[2]); nt.links.new(ge.outputs['Normal'], ad.inputs[0]); nt.links.new(cb.outputs[0], ad.inputs[1]); no.operation = 'NORMALIZE'; nt.links.new(ad.outputs[0], no.inputs[0]); nt.links.new(no.outputs[0], nt.nodes['Principled BSDF'].inputs['Normal'])
        for z, sz, e, c in ((7.2, 1.3, 520, (1, .93, .8)), (4.2, .9, 200, (1, .9, .7))):
            a = bpy.data.lights.new('bar', 'AREA'); a.shape = 'RECTANGLE'; a.size = 9; a.size_y = sz; a.energy = e; a.color = c; q = bpy.data.objects.new('bar', a); col.objects.link(q); q.location = (0, -9.5, z); q.rotation_euler = (Vector((0, -1.2, 1)) - q.location).to_track_quat('-Z', 'Y').to_euler()
    c = bpy.data.cameras.new('c'); c.sensor_width = 36; c.sensor_fit = 'HORIZONTAL'; c.lens = OPT.get('lens', 24); o = bpy.data.objects.new('c', c); col.objects.link(o); S.camera = o; o.location = (0, OPT.get('cy', -11), OPT.get('cz', 3.0)); o.rotation_euler = (Vector((0, ye, OPT.get('tz', 4.0))) - o.location).to_track_quat('-Z', 'Y').to_euler()

@scene
def table():
    """The empty walnut table from above, for the second film. 24 x 30 units."""
    box('table', (60, 60, .3), walnut(sc=.8), (0, 0, -.15), .01); desk_light(1.9); above(24); hfit()
    for o in bpy.data.objects:
        if o.type == 'LIGHT': o.visible_glossy = False

@scene
def scis():
    """The scissors alone, from above, on a clear ground. OPT open = angle."""
    scissors(0, 0, 0, 1, OPT.get('open', 11)); desk_light(1.6); S.world.node_tree.nodes['Background'].inputs[1].default_value = 1.1; S.render.film_transparent = True; above(3.2); hfit()
