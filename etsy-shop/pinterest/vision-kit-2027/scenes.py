# The scenes of the pins. Loaded by pins3d.py. 1 unit = 10 cm on tables, about 40 cm in the street scene.
def arch_pts(w, h, n=28): r = w / 2; return [(-r, 0), (r, 0)] + [(r * math.cos(a), h - r + r * math.sin(a)) for a in [math.pi * i / n for i in range(n + 1)]]
def poly(name, pts, y0, y1, m, bev=0, parent=None): xs = [p[0] for p in pts]; zs = [p[1] for p in pts]; return plate(name, pts, max(xs) - min(xs), max(zs) - min(zs), y0, y1, m, bev, parent)
def dahlia(loc, s, color, seed=1, rot=(0, 0, 0), parent=None):
    """A round flower made of rows of folded petals."""
    rnd = random.Random(seed); g = empty(loc, tuple(R(a) for a in rot), parent); g.scale = (s,) * 3; key = 'dpetal' + color; me = bpy.data.meshes.get(key)
    if not me:
        me = bpy.data.meshes.new(key); bm = bmesh.new(); N, M_ = 8, 5; v = [[bm.verts.new((( j / (M_ - 1) - .5) * .34 * math.sin(math.pi * (.12 + .86 * i / N)) ** .7, i / N, .26 * (2 * j / (M_ - 1) - 1) ** 2 * math.sin(math.pi * (.2 + .7 * i / N)) + .18 * (i / N) ** 2)) for j in range(M_)] for i in range(N + 1)]
        for i in range(N):
            for j in range(M_ - 1): bm.faces.new((v[i][j], v[i][j + 1], v[i + 1][j + 1], v[i + 1][j]))
        bm.to_mesh(me); bm.free(); me.materials.append(mat('dp' + color, color, .55, sss=.12, sheen=.2)); me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    for k, (n, L, lift) in enumerate(((15, 1.0, 8), (15, .92, 22), (13, .8, 36), (11, .66, 50), (9, .5, 64), (6, .34, 78))):
        for i in range(n):
            o = bpy.data.objects.new('petal', me); col.objects.link(o); o.parent = g; a = 2 * math.pi * (i + .5 * (k % 2)) / n + rnd.uniform(-.05, .05); o.rotation_euler = (R(lift + rnd.uniform(-4, 4)), 0, a); o.scale = (L * rnd.uniform(.95, 1.05),) * 3; o.location = (0, 0, k * .03)
    return g
def bay(x, y, z=0, s=1, seed=2, pot='#8C2F40'):
    """A small round tree in a clay pot."""
    rnd = random.Random(seed); g = empty((x, y, z)); g.scale = (s,) * 3
    lathe('pot', [(0, 0), (.62, 0), (.8, 1.05), (.88, 1.05), (.9, 1.3), (.8, 1.3), (.76, 1.1), (0, 1.1)], mat('pot' + pot, pot, .8, bump=(6, .25, .03)), (0, 0, 0), parent=g); tube([(0, 0, 1.0), (.04, 0, 1.9), (-.02, 0, 2.9), (0, 0, 3.5)], .085, mat('trunk', '#6B4A35', .9), g)
    me = bpy.data.meshes.new('bl'); me.from_pydata([(0, 0, 0), (-.11, .2, .03), (0, .42, 0), (.11, .2, .03), (0, .2, -.02)], [], [(0, 4, 1), (1, 4, 2), (2, 4, 3), (3, 4, 0)]); lv = []
    for c in ('#53683C', '#6B8049', '#3F5531', '#7E9158'): m2 = me.copy(); m2.materials.append(mat('bayl' + c, c, .5, sss=.05)); lv.append(m2)
    for i in range(1500):
        u, v = rnd.random() * 2 * math.pi, math.acos(2 * rnd.random() - 1); r = 1.18 * rnd.uniform(.82, 1.05); p = Vector((r * math.sin(v) * math.cos(u), r * math.sin(v) * math.sin(u), 4.1 + r * math.cos(v))); o = bpy.data.objects.new('leaf', lv[rnd.randrange(4)]); col.objects.link(o); o.parent = g; o.location = p; d = (p - Vector((0, 0, 4.1))).normalized() + Vector((rnd.uniform(-.8, .8), rnd.uniform(-.8, .8), rnd.uniform(-.5, .9))); o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = d.to_track_quat('Y', 'Z'); o.scale = (rnd.uniform(.7, 1.1),) * 3
    return g
@scene
def door():
    """The front door of the kit, open house: foil balloons spell 2027 in front of it."""
    wc = OPT.get('wall', '#EBC9BE'); W = mat('facade', wc, .95, bump=(1.3, .3, .06)); wine = mat('doorw', '#6A1024', .32, bump=(1.2, .06, .01), coat=.5); trim = mat('trim', '#F8EDE2', .75, bump=(3, .15, .02)); gold = mat('gold', '#C9A45C', .26, 1); box('wall', (60, .4, 40), W, (0, .6, 8), .001)
    dw, dh = 5.4, 10.6
    poly('frame', arch_pts(dw + 1.5, dh + .75), -.05, .42, trim, .06); poly('frame2', arch_pts(dw + .75, dh + .375), -.2, .1, trim, .05); poly('reveal', arch_pts(dw + .1, dh + .05), -.21, -.19, mat('dark', '#3A0A16', .6), 0)
    poly('door', arch_pts(dw, dh), -.32, -.2, wine, .03); box('gap', (.05, .02, dh - .15), mat('dark', '#3A0A16', .6), (0, -.325, (dh - .15) / 2), .002)
    for sx in (-1, 1):
        for z0, z1 in ((.55, 3.3), (3.75, 6.9)):
            w = dw / 2 - .75; cx = sx * dw / 4; box('pan', (w, .1, z1 - z0), wine, (cx, -.35, (z0 + z1) / 2), .05); box('pan2', (w - .4, .1, z1 - z0 - .4), wine, (cx, -.4, (z0 + z1) / 2), .05)
        r = dw / 2 - .38; q = [(sx * .38, 7.35)] + [(sx * r * math.cos(a), dh - dw / 2 + r * math.sin(a)) for a in [R(0) + (R(82)) * i / 14 for i in range(15)]]; q = [(sx * r, 7.35)] + q[1:] + [(sx * .38, 7.35)]; q = q if sx > 0 else q[::-1]; poly('fan', q, -.4, -.3, wine, .05)
        lathe('knob', [(0, .34), (.12, .33), (.17, .22), (.12, .1), (.06, .07), (.13, .02), (.15, 0)], gold, (0, 0, 0), 32, empty((sx * .3, -.33, 4.6), (R(90), 0, 0)))
    for i, (w, d, h) in enumerate(((9.6, 3.4, .55), (8.4, 2.2, .55))): box('step', (w, d, h), mat('stone', '#E8D9C8', .85, bump=(3, .3, .03)), (0, -d / 2 + .2, -1.1 + h * i + h / 2), .05)
    box('floor', (60, 40, .3), mat('floor', '#DDBFAE', .9, bump=(1.5, .3, .05)), (0, -19, -1.25), .01)
    for x in (-5.35, 5.35): bay(x, -1.1, -1.1, 1.08, 3 + int(x), '#7A1B30')
    # balloons
    c = OPT.get('foil', '#E2B566'); H = 4.15
    for i, (ch, x, z, rz, y) in enumerate((('2', -1.62, 8.05, -5, -2.1), ('0', 1.5, 7.55, 4, -2.35), ('2', -1.42, 3.55, 3, -2.7), ('7', 1.72, 3.1, -4, -2.5))):
        foil(ch, (x, y, z), H, c, (2, rz, (-4, 5, 3, -5)[i]), seed=i + 1); ribbon((x + (.2 if ch == '7' else 0), y + .1, z - H / 2), z - H / 2 + .9 + .1 * i, '#F1D9A6', .016, i, .25)
    for i, (x, y, z, s, cl) in enumerate(((-2.75, -3.7, -.62, .95, '#7A1B30'), (-3.75, -3.5, -.8, .8, '#DDA09A'), (-1.75, -3.95, -.85, .66, '#F3DFD5'), (-3.25, -4.1, -1.0, .55, '#B5474F'), (2.85, -3.8, -.66, .92, '#8C2F40'), (3.8, -3.5, -.85, .74, '#F3DFD5'), (1.95, -4.0, -.9, .6, '#DDA09A'), (3.4, -4.2, -1.05, .5, '#7A1B30'))): dahlia((x, y, z), s, cl, i, (random.Random(i).uniform(38, 60), 0, random.Random(i + 9).uniform(-25, 25)))
    lamp(key=2100, fill=900, front=700, amb=.75, tint=(1, .94, .9)); envmap(1.5); window_sun((-1.5, 0, 6), (.55, .62, -.5), OPT.get('sun', 2.6), 14, 26, 3, 3, .7); camera(OPT.get('fw', 11.6), OPT.get('mid', 6.9), 5, 26, 2.0, 11)

def P(n): return f'{A}/pc/{n}.png' if n[:1] != '*' else f"{OPT.get('st', A + '/pst')}/{n[1:]}.png"
COUNT = [0]
def lay(items, seed=3, curl=.07):
    """Pieces on a table, lowest first: (name, x, y, width, turn[, height above the table]). '*name' = a sticker of the kit. For the stop-motion video: n = only the first n pieces, lift = the last one is still in the air."""
    for i, (n, x, y, w, r, *z) in enumerate(items):
        COUNT[0] += 1; k = COUNT[0]; N = OPT.get('n', 999); up = OPT.get('lift', 0) if k == N else 0
        if k <= N: sheet(P(n), x + up * .22, y - up * .3, w, r + up * 7, (z[0] if z else .012 + i * .012) + up * 1.1, curl * min(1, w / 2.2) * (1 + up * 2), alpha=True, seed=seed + i, glow=.26 if n[:1] != '*' else .3)
def cloth(c, w=60, h=60, bumps=(3.2, .35, .05), rough=.95, z=-.15): box('cloth', (w, h, .3), mat('cloth' + c, c, rough, bump=bumps, sheen=.35), (0, 0, z), .02)
def toplight(sun=1.8, key=950, amb=.8, at_=(-1.2, .8, 0)): lamp(key, 560, 0, amb); window_sun(at_, (.62, .3, -.72), sun, 9.5, 15, 4, 2, .4)
@scene
def letters():
    """The title out of torn and cut paper."""
    cloth('#E9CFC4'); K = .00345; O = []
    X = lambda n: Image.open(P('let-%d' % n)).size[0] * K
    def row(ids, y, seed, gap=.0, up=.16):
        rnd = random.Random(seed); W = [X(i) for i in ids]; x = -(sum(W) + gap * (len(ids) - 1)) / 2
        for k, i in enumerate(ids): O.append(('let-%d' % i, x + W[k] / 2, y + (up if k % 2 else -up) * rnd.uniform(.3, 1), W[k], rnd.uniform(-5, 5), .02 + .05 * (k % 2) + .012 * k)); x += W[k] + gap
    row(range(0, 6), 5.0, 4, -.12); row(range(6, 11), 2.55, 9, -.1); K = K * 1.04; row(range(11, 15), -.95, 5, -.12, .12)
    lay([(a, b, c - 0, d, e, f) for a, b, c, d, e, f in O], 5, .13)
    lay([('*flowers-cream-peony', -3.75, -6.2, 2.5, 20, .05), ('*flowers-burgundy-dahlia', -3.0, -4.6, 3.1, -12, .08), ('*travel-airplane', .15, -6.6, 2.7, -10, .05), ('*room-key-on-a-ribbon', .1, -4.75, 3.0, 8, .05), ('*sisterhood-gold-disco-ball', 2.35, -6.0, 2.2, 0, .09), ('*flowers-blush-rose', 3.6, -4.6, 2.7, 14, .12), ('*flowers-eucalyptus', -4.2, 7.0, 2.2, 40, .03), ('*beauty-gold-hoops', 4.1, 6.9, 1.4, 8, .03)], 40, .08)
    toplight(2.0); above(10, 0, 0, .02)
@scene
def travel():
    cloth('#C98A5E', rough=.9)
    lay([('pr-07-1', -3.0, 4.7, 3.7, -4), ('pr-07-12', 1.0, 5.75, 4.0, 3), ('pr-07-8', 3.45, 3.3, 3.1, 5), ('pr-07-15', -3.3, 1.35, 3.7, 4), ('pr-07-9', 3.0, -3.6, 4.1, 4), ('pr-07-4', -3.1, -2.6, 3.5, -5), ('pr-07-6', .1, -5.0, 3.1, -2), ('pr-07-16', -3.4, -6.3, 3.6, 3), ('pr-07-2', 3.6, -6.9, 3.2, -6), ('n-lisbon', .75, 3.35, 2.9, -3, .16), ('n-feet', -.4, -2.7, 2.7, 4, .2), ('t-travel', .45, .55, 6.0, -2, .24)], 3)
    lay([('*travel-passport-cover', 4.05, .75, 1.55, 12, .3), ('*travel-airplane', -3.9, 6.95, 1.9, 8, .3), ('*travel-straw-hat', 4.0, 6.6, 1.9, 10, .3), ('*travel-film-camera', -4.05, -.55, 1.75, -10, .32), ('*travel-conch-shell', 1.0, -7.0, 1.3, 14, .3), ('*travel-sunglasses', 4.1, -1.45, 1.6, -8, .3), ('n-seat', -2.6, -4.62, 1.9, -7, .3)], 30)
    toplight(2.1, 1000); above(10, 0, 0, .02)
@scene
def family():
    cloth('#EBD7BE'); sheet(P('paper-lin'), 0, 0, 9.5, 0, .004, 0, h=14.4, alpha=True) if os.path.exists(P('paper-lin')) else None
    lay([('pr-05-2p', -2.55, 4.25, 4.5, -3), ('pr-05-3', 2.35, 5.25, 4.7, 4), ('pr-05-6p', 3.2, 1.75, 3.3, 5), ('pr-05-9', -2.6, -3.0, 4.7, 3), ('pr-05-5p', 2.75, -4.0, 3.9, -4), ('pr-05-8', -3.4, -6.35, 2.9, -5), ('pr-05-10', .15, -6.85, 3.2, 3, .3), ('t-family', -.35, -.72, 5.6, 1.5, .26), ('n-recipe', .3, 1.75, 2.6, -5, .22), ('n-table', -1.05, -5.0, 3.1, -4, .34)], 11)
    lay([('*food-and-family-sweet-potato-pie', 4.05, -6.75, 1.9, 10, .28), ('*flowers-cotton-stem', -4.1, 6.85, 1.8, -18, .28), ('*sisterhood-photo-frames', 4.15, -1.35, 1.5, 8, .28), ('*food-and-family-burgundy-pot', -4.0, -1.1, 1.7, -6, .28), ('*food-and-family-rolling-pin', .2, 6.9, 1.9, 24, .28)], 50)
    toplight(1.9); above(10, 0, 0, .02)
@scene
def business():
    cloth('#E3C9A4')
    lay([('pr-10-1', -3.2, 5.0, 3.6, -4), ('pr-10-13', .85, 5.9, 4.0, 3), ('pr-10-5', 3.7, 4.5, 3.1, 5), ('pr-10-10', -3.4, 1.65, 3.6, 3), ('pr-10-3', -2.9, -5.9, 4.3, -3), ('pr-10-6', -3.55, -2.4, 3.0, -4), ('pr-10-4', 3.6, -4.9, 3.3, 5), ('pr-10-12', 1.0, -6.7, 3.3, -3), ('receipt', 1.55, .15, 4.9, 2.5, .16), ('b-open', -2.95, -.45, 3.75, -5, .26), ('n-b1', -1.2, -4.35, 3.3, 4, .3), ('n-b2', -.55, 4.55, 2.5, -4, .24)], 21)
    lay([('*my-business-little-shop', 4.05, -7.0, 1.6, 6, .3), ('*my-business-sewing-machine', -4.05, 7.0, 1.6, -8, .3), ('*my-business-counter-bell', 4.35, 1.6, 1.3, 10, .32), ('*my-business-brown-parcels', -4.15, -4.3, 1.5, -8, .3), ('*my-business-cupcakes', 4.0, 6.9, 1.5, 8, .3)], 60)
    toplight(1.9); above(10, 0, 0, .02)
def bpin(x, z, y=-.1, c='#C9A45C', s=1): lathe('bpin', [(0, .2), (.07, .2), (.1, .15), (.045, .09), (.04, .04), (.09, .02), (.09, 0)], mat('gold', '#C9A45C', .28, 1), (0, 0, 0), 28, empty((x, y, z), (R(90 + 6), 0, R(5)))).scale = (s,) * 3
def hung(n, x, z, w, rot=0, y=-.03, curl=.05, seed=1, glow=.24):
    """A piece on a wall: a sheet that stands up."""
    c = empty((x, y, z), (R(90), 0, 0)); o = sheet(P(n), 0, 0, w, rot, 0, curl, alpha=True, seed=seed, glow=glow); o.parent = c; return o
@scene
def career():
    """A linen pin board in a dark wooden frame."""
    wall('#4A0C1B'); box('linen', (9.3, .1, 13.9), mat('linen', '#E9DDCB', .95, bump=(38, .5, .01), sheen=.4), (0, .02, 0), .01); W = mat('fr', '#5A3524', .45, bump=(5, .2, .02), coat=.25)
    for x in (-4.72, 4.72): box('f', (.42, .48, 13.88), W, (x, -.08, 0), .06)
    for z in (-7.15, 7.15): box('f', (9.86, .5, .42), W, (0, -.08, z), .06)
    I = [('pr-09-1', -2.75, 4.65, 3.5, -2), ('pr-09-5', 2.95, 4.3, 3.3, 3), ('pr-09-10', .55, 5.75, 2.5, 1), ('pr-09-4', -3.0, -.95, 3.0, 2.5), ('pr-09-8', 3.1, -.85, 3.0, -2), ('pr-09-2', .02, -4.8, 3.0, -2), ('pr-09-6', -3.15, -4.95, 2.8, 2), ('pr-09-9', 3.2, -5.0, 2.9, 3), ('pr-09-3', .1, 3.55, 2.9, -2), ('n-c1', .05, -1.95, 2.95, 2), ('n-c5', .1, -.55, 2.4, -3), ('n-c3', .1, -6.5, 2.9, 2), ('t-career', 0, 1.45, 6.3, -1)]
    for i, (n, x, z, w, r) in enumerate(I):
        im = Image.open(P(n)).size; h = w * im[1] / im[0]; y = -.05 - .016 * i; hung(n, x, z, w, r, y, .06, i, .22); ([bpin(x, z + h / 2 - .16, y - .02)] if n[0] == 'p' else [bpin(x + s * (w / 2 - .17), z + h / 2 - (.3 if n[0] == 't' else .15) - s * (w / 2 - .17) * math.sin(R(r)) * -1, y - .02, s=1 if n[0] == 't' else .62) for s in (-1, 1)])
    for n, x, z, w, r in (('*career-and-school-graduation-cap', -3.75, 6.35, 1.35, -12), ('*career-and-school-gold-microphone', 1.6, -6.05, 1.05, 12), ('*career-and-school-stethoscope', -1.75, -2.95, 1.25, -8), ('*career-and-school-gold-trophy', 3.95, 2.0, 1.2, 8), ('*career-and-school-diploma', -3.85, 1.95, 1.5, -10)): hung(n, x, z, w, r, -.34, .03, 5, .3)
    lamp(key=1500, fill=760, front=460, amb=.6); window_sun((-1, 0, 2), (.6, .6, -.42), 2.0, 5.4, 9, 3, 2, .3); camera(9.95, 0, .4, 20, 1, 11)
@scene
def love():
    """Prints on three strings, held by little brass clips."""
    wall('#E7BFB5'); st = mat('string', '#F7EBDD', .8); gd = mat('gold', '#C9A45C', .28, 1)
    def line(z, sag, items):
        f = lambda x: z - sag * (1 - (x / 5.6) ** 2); tube([(x, -.1, f(x)) for x in [-6 + 12 * i / 60 for i in range(61)]], .022, st)
        for i, (n, x, w, r) in enumerate(items):
            im = Image.open(P(n)).size; h = w * im[1] / im[0]; zz = f(x); y = -.13 - .012 * i; o = hung(n, x, zz - h / 2 + .1, w, r, y, .1, i + round(z), .24)
            for dx in ((-w * .3, w * .3) if w > 2.2 else (0,)): box('clip', (.13, .12, .42), gd, (x + dx, y - .03, f(x + dx) - .02), .03); tube([(x + dx - .05, y - .06, f(x + dx) + .16), (x + dx + .05, y - .06, f(x + dx) + .16)], .035, gd)
    line(4.3, .3, [('pr-02-2p', -3.05, 3.45, -1.5), ('n-l1', .12, 2.65, 1), ('pr-02-4p', 3.2, 3.35, 2)]); line(-.25, .32, [('pr-02-6', -3.05, 3.5, 1.5), ('pr-02-9p', .3, 3.15, -1), ('n-l4', 3.4, 2.75, 2)]); line(-4.15, .3, [('n-l5', -3.5, 2.6, -2), ('pr-02-8', -.2, 3.75, 1), ('pr-02-5', 3.35, 2.8, -2)])
    lamp(key=1150, fill=620, front=360, amb=.62); window_sun((-1, 0, 1.5), (.6, .6, -.42), OPT.get('sun', 2.2), 5.4, 9, 3, 2, .3); camera(10, .1, .4, 20, 1, 11)
@scene
def wallb():
    """The finished board on the wall of a bedroom corner. The words are set over the picture by pins.mjs."""
    wall('#E2BDAF'); console('#7E4F33', 0, 30, 3.0); board(OPT.get('b', 1), 0, 3.42, tapes=None, s=1.13, edge=.2)
    z = books(-2.85, -1.45, 0, [(1.9, 1.35, .3, '#EFE2D0'), (1.75, 1.25, .24, WINE), (1.6, 1.15, .28, CARAMEL)], 4, 6); candle(-2.85, -1.5, .3, .52, '#8C2F40', z); olive(3.32, -1.15, 0, .74, 5, 6)
    lathe('dish', [(0, .03), (.4, .03), (.62, .13), (.64, .15), (.6, .15), (.38, .07), (0, .07)], mat('cer', '#F7EDE0', .5, coat=.2), (.35, -1.75, 0)); dahlia((.35, -1.78, .16), .36, '#8C2F40', 4, (18, 0, 10))
    lamp(key=1050, fill=520, front=300, amb=.6); window_sun((-1.2, 0, 4.6), e=2.7, w=3.6, h=6.4); camera(7.7, 4.75, 4.6, 17, 1.0, 9)
@scene
def three():
    """The three finished boards, one under the other."""
    wall('#EBD3C5')
    for k, x, z in ((0, -2.4, 2.0), (1, 2.4, -1.85), (2, -2.4, -5.7)): board(k, x, z, tapes=None, edge=.16, s=.74)
    lamp(1250, 600, 340, .6); window_sun((-1.5, 0, 2), e=2.3, w=5.4, h=12, rows=4, bar=.32); camera(9.9, -.4, -.2, 22, 1.0, 12)
@scene
def phone():
    """Two doors as phone wallpapers on a bedside table."""
    wall('#5B0E1F'); console('#8A5A3A', 0, 30, 4.5)
    def tel(n, x, y, s, rz, lean):
        w, h = 2.05 * s, 4.44 * s; c = empty((x, y, h / 2 * math.cos(R(lean)) + .02), (R(-lean), 0, R(rz))); slab('body', w, h, .3 * s, 0, .11 * s, mat('alu', '#C9A98A', .28, .9), .03, c); slab('glass', w - .04, h - .04, .28 * s, -.002, .003, mat('bezel', '#0C0A0C', .15, 0, coat=.5), 0, c); slab('screen', w - .15, h - .15, .22 * s, -.004, -.004, picmat(f'{A}/{n}.jpg', .42, .6, .3, .12), 0, c)
    tel('wp/08', -.85, -1.7, 1.12, 9, 9); tel('wp/02', 1.55, -1.05, 1.02, -11, 8)
    books(1.6, -1.05, 0, [], 3); candle(-2.42, -1.5, .26, .62, '#F6E7E1'); dahlia((2.7, -2.35, .32), .5, '#8C2F40', 3, (28, 0, 12)); dahlia((2.1, -2.75, .22), .34, '#D98E8A', 5, (24, 0, -20)); dahlia((-2.2, -2.5, .2), .32, '#8C2F40', 8, (30, 0, 25))
    lamp(key=1150, fill=600, front=360, amb=.6); window_sun((-.6, 0, 4.6), e=2.4, w=3.4, h=6); camera(5.9, 3.55, 3.1, 15, 1.5, 9)
@scene
def kit():
    """Everything that is inside, on one table. The words are set over the picture by pins.mjs."""
    tabletop(OPT.get('c', '#E0B7AB'), 1.5); W = 2.78
    for x, y, l in ((-3.35, 2.68, (('2-13', -5, .1, .1), ('3-14', 5, -.05, .05), ('2-4', -1, 0, 0))), (3.35, 2.68, (('2-25', 7, .1, .12), ('1-31', 3, .06, .06), ('1-19', -1.5, 0, 0))), (-3.35, -2.36, (('2-33', -4, -.1, .1), ('2-3', 1.5, 0, 0))), (3.35, -2.36, (('1-7', -4, -.1, .1), ('2-10', 1.5, 0, 0))), (0, -2.36, (('4-28', -4, -.1, .1), ('1-46', 1, 0, 0)))):
        for i, (n, r, dx, dy) in enumerate(l): sheet(n, x + dx, y + dy, W, r, .012 + i * .03, .05 if i == len(l) - 1 else .006)
    sheet('b0', 0, 2.78, 3.55, 0, .06, .03)
    for i, (n, x, y, r) in enumerate((('22-1', -1.85, -6.75, 5), ('23-3', .2, -6.7, -5), ('22-4', -3.8, -6.7, -3))): sheet(n, x, y, 2.0, r, .012 + i * .02)
    for i, (n, x, y, r) in enumerate((('35-1', 3.0, -6.4, 4), ('33-3', 3.2, -7.2, -3))): sheet(n, x, y, 2.9, r, .012 + i * .02)
    above(10.4, 0, .1)
@scene
def stickers():
    """A table full of the real stickers (places from pack.py of the kit)."""
    tabletop('#E7C6BD', 1.6)
    for i, (n, x, y, w, r) in enumerate(json.load(open(OPT['pack']))): f = f'{A}/pst/{n}.png'; sheet(f if os.path.exists(f) else f'{A}/s/{n}.png', x, y, w, r, .02 + (i % 7) * .006, .05, alpha=True, seed=i, glow=.3)
    above(9, 0, 0)
@scene
def month():
    """January with its plan, filled in by hand."""
    tabletop('#EACBC0'); sheet('1-3', 1.75, .55, 3.3, -7, .012, .05); sheet('january', -.55, -1.3, 4.3, 2.5, .05, .06); sheet('22-1', 2.05, -3.05, 1.75, 8, .1, .04); p0 = Vector((-1.9, -4.3, .1)); stylus(p0, p0 + Vector((2.0, -.12, .02)), .06, '#5B0E1F')
    lay([('*flowers-burgundy-dahlia', -2.3, 2.15, 1.4, 10, .05)], 3); above(6.4, 0, .25)
@scene
def digits():
    """2027 as four thick numbers with the pictures of the kit on the front."""
    wall('#EFDDD0'); console('#7E4F33', 0, 30, 3.4); wine = mat('side', '#5B0E1F', .45, coat=.25); H = 5.6; dg = bpy.context.evaluated_depsgraph_get
    for k, (ch, x, z, y) in enumerate((('2', -2.42, 5.75, -.62), ('0', 2.3, 5.75, -.62), ('2', -2.42, .02, -.62), ('7', 2.3, .02, -.62))):
        t = text(ch, 'bod', 7.6, '#5B0E1F', 0, 0, 0, .3, .03, rough=.4); bpy.context.view_layer.update(); me = bpy.data.meshes.new_from_object(t.evaluated_get(dg())); bpy.data.objects.remove(t); v = np.array([q.co[:] for q in me.vertices]); a, b_ = v.min(0), v.max(0); s = H / (b_[1] - a[1])
        me.materials.clear(); me.materials.append(wine); me.materials.append(picmat(f'{A}/pc/dig-{k}.jpg', .7, .28, .5)); uv = me.uv_layers.new(name='UVMap') if not me.uv_layers else me.uv_layers[0]; w = max(b_[0] - a[0], (b_[1] - a[1]) * 1500 / 1900)
        for p in me.polygons:
            front = p.normal.z > .98 and p.center.z > b_[2] - .002; p.material_index = 1 if front else 0
            for li in p.loop_indices: q = me.vertices[me.loops[li].vertex_index].co; uv.data[li].uv = (.5 + (q.x - (a[0] + b_[0]) / 2) / w, (q.y - a[1]) / (b_[1] - a[1]))
        o = obj('dig', me, wine, (0, 0, 0), (math.pi / 2, 0, 0), smooth=False); o.scale = (s, s, s); o.location = (x - s * (a[0] + b_[0]) / 2, y, z - s * a[1])
    lamp(key=1250, fill=620, front=380, amb=.62); window_sun((-1.2, 0, 6), e=2.3, w=5, h=9, bar=.3); camera(10.7, 6.75, 5.4, 22, 1.0, 11)
