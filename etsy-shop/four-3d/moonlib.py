# The old library at night: a warm, moody room with a moon window behind a walnut desk. Loaded by moon.py.
#   1. scenes room_night, room_plum, room_forest: the room far out of focus -> 2. python3 moonlib-bg.py <renders> <assets> darkens the place of the title -> 3. scenes lib_* use it as the view behind the desk.
LIB = {'night': dict(wood='#3A2230', back='#140E22', glow='#FFD2A6', sky=[(0, '#0C1238'), (.45, '#22306E'), (.8, '#5C4C9C'), (1, '#C978A8')], cloth=('#2B3F7E', '#7A2E46', '#8A5A34', '#2F5D55', '#C08A3E', '#4B3A7A', '#A8455C', '#23305C', '#6B4630'), curtain='#2A2F6E', rim=(.55, .62, 1)),
       'plum': dict(wood='#43201F', back='#1C0A12', glow='#FFCBA2', sky=[(0, '#1B0D2C'), (.45, '#4A1E4F'), (.8, '#96405F'), (1, '#E58A6B')], cloth=('#7A1F36', '#5A1830', '#A34A3A', '#8A5A34', '#C08A3E', '#3E2436', '#B06A52', '#6B2A4A', '#59402F'), curtain='#6E142C', rim=(1, .62, .72)),
       'forest': dict(wood='#33261C', back='#0A1512', glow='#FFD9AE', sky=[(0, '#07201F'), (.45, '#14463F'), (.8, '#3F7A62'), (1, '#E0B071')], cloth=('#2F5D45', '#1F4038', '#8A5A34', '#C08A3E', '#6B7A3E', '#7A3A2E', '#4E7A6B', '#59402F', '#A8803E'), curtain='#1E4A38', rim=(.6, 1, .82))}
def dots(P, r, c, glow):
    """Many small lamps as one mesh; out of focus they become soft discs."""
    me = bpy.data.meshes.new('dots'); bm = bmesh.new()
    for p in P: bmesh.ops.create_icosphere(bm, subdivisions=3, radius=r, matrix=Matrix.Translation(p))
    bm.to_mesh(me); bm.free(); o = obj('dots', me, mat('dot' + c + str(glow), c, .5, glow=glow)); o.visible_shadow = False; return o
def bookwall(x0, x1, y, L, rows=5, sh=1.32, seed=1, t=.09, d=.9, lit=1.0):
    """A bookcase up to the ceiling, full of old cloth and leather books with gold lines."""
    rnd = random.Random(seed); W_ = mat('lw' + L['wood'], L['wood'], .45, coat=.2, bump=(3, .2, .02)); w = x1 - x0; xm = (x0 + x1) / 2; box('lb', (w, .04, rows * sh), mat('lbk' + L['back'], L['back'], .9), (xm, y, rows * sh / 2), .001)
    for x in (x0, x1): box('ls', (t * 1.6, d, rows * sh + .2), W_, (x, y - d / 2, rows * sh / 2), .02)
    B = {}
    for k in range(rows + 1):
        z = k * sh; box('lz', (w, d, t), W_, (xm, y - d / 2, z), .015); X = x0 + .14
        if k == rows: break
        while X < x1 - .3:
            if rnd.random() < .06: X += rnd.uniform(.15, .45); continue
            b, h, c = rnd.uniform(.11, .25), rnd.uniform(.78, 1.08), rnd.choice(L['cloth']); B.setdefault(c, []).append((X + b / 2, y - .36 - rnd.uniform(0, .06), z + t / 2 + h / 2, b * .95, .62, h))
            for q in rnd.sample((-.40, -.34, .28, .36, .42), rnd.randint(1, 3)): B.setdefault('gold', []).append((X + b / 2, y - .37, z + t / 2 + h / 2 + q * h, b * .955, .63, .022))
            X += b
        for lx in [x0 + w * f for f in ((.3, .75) if w > 3 else (.5,))]: pl = bpy.data.lights.new('sl', 'POINT'); pl.energy = 16 * lit * rnd.uniform(.5, 1.1); pl.color = rgb(L['glow'])[:3]; pl.shadow_soft_size = .1; o = bpy.data.objects.new('sl', pl); col.objects.link(o); o.location = (lx, y - 1.15, z + sh * .86)
    for c, V in B.items():
        me = bpy.data.meshes.new('bw'); bm = bmesh.new()
        for x, yy, z, a, b, h in V: bmesh.ops.create_cube(bm, size=1, matrix=Matrix.Translation((x, yy, z)) @ Matrix.Diagonal((a, b, h, 1)))
        bm.to_mesh(me); bm.free(); obj('bw', me, goldm('#D9A24A', .35) if c == 'gold' else mat('bwc' + c, c, .6, sheen=.2, coat=.08), smooth=False)
def curtain(x0, x1, y, h, c, n=9, amp=.13, seed=1):
    N = 160; rnd = random.Random(seed); ph = [rnd.uniform(0, 6) for _ in range(3)]; me = bpy.data.meshes.new('cur'); bm = bmesh.new(); f = lambda u, v: Vector((x0 + (x1 - x0) * u, y + amp * (math.sin(u * n * 6.283 + ph[0]) + .35 * math.sin(u * n * 13.1 + ph[1] + v)) * (.6 + .4 * v), h * (1 - v))); G = [[bm.verts.new(f(i / N, j / 6)) for i in range(N + 1)] for j in range(7)]
    for j in range(6):
        for i in range(N): bm.faces.new((G[j][i], G[j][i + 1], G[j + 1][i + 1], G[j + 1][i]))
    bm.to_mesh(me); bm.free(); return obj('cur', me, mat('cur' + c, c, .75, sheen=.7))
def libroom(k):
    L = LIB[k]; box('lfl', (24, 14, .1), mat('lfl', L['wood'], .5), (0, 0, -.1), .001); bookwall(-7.4, -3.35, 5, L, seed=3, lit=1.15); bookwall(-3.2, 1.35, 5.4, L, seed=8, lit=.55)
    box('wl', (6, .1, 8), mat('lwall' + L['back'], mixc(L['back'], L['wood'], .55), .9), (5.6, 5.9, 4), .001)
    window(3.55, 5.75, .9, 3.3, 4.9, .74, .50, 2.25, mixc(L['wood'], '#8A5A3A', .25), cat=False, phase=.87, sky=L['sky'], hills=[mixc(L['sky'][2][1], '#0A0818', f) for f in (.35, .6, .8)], fr=.13, name='L' + k)
    for x in (3.55,): box('mu', (.06, .07, 4.3), mat('mu' + L['wood'], L['wood'], .5), (x, 5.5, 3.0), .01)
    for z in (3.0,): box('mu', (3.2, .07, .06), mat('mu' + L['wood'], L['wood'], .5), (3.55, 5.5, z), .01)
    rnd = random.Random(4); dots([(rnd.uniform(2.1, 5.0), 5.35, rnd.uniform(1.0, 2.0) ** 1.0) for _ in range(34)], .022, '#FFC98A', 16); dots([(rnd.uniform(2.1, 5.0), 5.35, rnd.uniform(1.0, 2.3)) for _ in range(16)], .02, '#8FB6FF' if k == 'night' else '#FF9FB0' if k == 'plum' else '#A8F0C8', 14)
    curtain(5.05, 7.6, 5.1, 7.2, L['curtain'], 7); curtain(1.42, 2.02, 5.15, 7.2, L['curtain'], 3, .10, 5)
    P = lambda x0, x1, z, y, n, sag=.22, sw=3: [(x0 + (x1 - x0) * (i + .5) / n, y, z - sag * abs(math.sin(math.pi * sw * (i + .5) / n))) for i in range(n)]
    dots(P(-7.2, 1.3, 5.25, 4.1, 46) + P(-7.2, -3.4, 2.62, 3.95, 20, .2, 2), .021, '#FFD08A', 26)
    for x, z in ((-6.6, 1.42), (-4.1, 4.05), (-1.9, 1.40), (.5, 1.40), (-5.3, 2.70)): dots([(x, 3.98, z + .22)], .05, '#FFC070', 30); lathe('cd', [(0, 0), (.09, 0), (.09, .16), (0, .16)], mat('cdl', '#F6E3C4', .6, glow=.35), (x, 3.98, z), 20)
    area((-7, -3, 7), (-2, 5, 2), 4, 210, rgb(L['glow'])[:3]); area((3.6, 4.6, 4.2), (0, -2, 0), 2.5, 90, L['rim']); area((6.8, -2, 5), (5.6, 5, 3), 2, 160, rgb(mixc(L['curtain'], '#FFFFFF', .35))[:3]); W = bpy.data.worlds.new('w'); S.world = W; W.use_nodes = True; b = W.node_tree.nodes['Background']; b.inputs[0].default_value = rgb(L['back']); b.inputs[1].default_value = .5
    camera_at((0, -9.5, 2.7), (0, 5, 2.72), 10.2, .75, 4.4)
@scene
def room_night(): libroom('night')
@scene
def room_plum(): libroom('plum')
@scene
def room_forest(): libroom('forest')

# ---------- the desk in front of the room ----------
def catsit(loc, h=.8, turn=0, c='#1B1430', eye='#FFD05A'):
    """The black cat of the app, sitting and looking at you."""
    g = empty(loc, (0, 0, R(turn))); g.scale = (h,) * 3; M = mat('kcat', c, .5, sheen=.9, coat=.15); lathe('cb', [(0, 0)] + spline([(.27, 0), (.33, .08), (.30, .30), (.20, .52), (.13, .64), (0, .68)]), M, (0, 0, 0), 48, g); ball((0, -.05, .76), .20, M, g, (1.12, .95, .92))
    for s in (-1, 1):
        plate('ear', [(-.085, 0), (.085, 0), (s * .035, .18)], .2, .2, -.035, .035, M, .018, empty((s * .125, -.04, .87), (0, R(s * 8), 0), g)); ball((s * .082, -.225, .775), .036, mat('keye' + eye, eye, .2, glow=1.1, coat=1), g, (1, .5, 1.05)); ball((s * .082, -.243, .775), .021, mat('kpu', '#0A0612', .2, coat=1), g, (.62, .5, 1.5)); ball((s * .11, -.27, .03), .062, M, g, (1, 1.3, .6))
    ball((0, -.238, .722), .014, mat('knose', '#FF9DB4', .4), g, (1.2, .7, .8)); tube([(.27 + .16 * math.sin(a), -.06 - .20 * a / 3, .05 + .02 * a) for a in np.linspace(0, 3.0, 24)], .045, M, g); return g
def oldbooks(x, y, items, z=0, turn=0, seed=1):
    """A pile of old clothbound books with gold lines on the spine. items = (width, depth, thickness, colour, words)."""
    rnd = random.Random(seed)
    for w, d, t, c, s in items:
        g = empty((x + rnd.uniform(-.03, .03), y, z + t / 2), (0, 0, R(turn + rnd.uniform(-5, 5)))); M = mat('ob' + c, c, .55, bump=(120, .22, .004), sheen=.25, coat=.12)
        for q in (-1, 1): box('oc', (w, d, .022), M, (0, 0, q * (t / 2 - .011)), .008, parent=g)
        box('os', (w, .035, t), M, (0, -d / 2 + .014, 0), .014, parent=g); box('op', (w - .05, d - .05, t - .04), mat('opages', '#E9D6B4', .9, bump=(90, .3, .004)), (0, .012, 0), .004, parent=g); G = goldm('#F2C66A', .32)
        for q in (-.44, -.40, .40, .44): box('ol', (.007, .004, t * .92), G, (q * w, -d / 2 - .004, 0), 0, parent=g)
        if s: o = text(s, 'fr', t * .50, '#E2B25A', 0, -t * .17, -d / 2 - .004, .002, .0006, 1.04, parent=g, fit=w * .7); o.data.materials.clear(); o.data.materials.append(G)
        z += t
    return z
def pillar(x, y, z=0, r=.13, h=.5, dish_='#C9974A'):
    if dish_: lathe('dish', [(0, 0), (r * 1.5, 0), (r * 1.95, .045), (r * 2.0, .06), (r * 1.5, .022), (0, .02)], goldm(dish_, .3), (x, y, z))
    lathe('pc', [(0, .02), (r, .02), (r * 1.01, h * .5), (r * .98, h), (r * .92, h + .012), (r * .6, h - .02), (0, h - .03)], mat('wax2', '#FFE9C9', .45, sss=.4, glow=.10), (x, y, z), 48); flame3(x, y, z + h - .035, 1.0)
def desk(k, bg=''):
    """Walnut desk, the blurred room behind it, candle light from the left and moonlight from the right."""
    L = LIB[k]; box('desk', (16, 3.4, .5), woodm(mixc(L['wood'], '#C27A48', .58), .5, 'desk'), (0, .75, -.25), .03); W, H = 8.24, 6.18; plate('view', [(-W / 2, -H / 2), (W / 2, -H / 2), (W / 2, H / 2), (-W / 2, H / 2)], W, H, 0, 0, picmat(f'{A}/cut/_bg_{k}{bg}.png', .0, 1.3, .9), 0, empty((0, 5.2, .98)))
    area((-4.4, -4.6, 5.2), (0, .2, 1.0), 2.6, 250, (1, .82, .62)); area((5.0, -3.2, 4.0), (.4, .2, 1.0), 2.4, 165, L['rim']); area((0, -8, 4.5), (0, 0, 1.2), 5, 130, (1, .92, .86)); area((2.8, 3.6, 3.4), (0, .4, .8), 1.6, 70, L['rim'])
    W = bpy.data.worlds.new('w'); S.world = W; W.use_nodes = True; b = W.node_tree.nodes['Background']; b.inputs[0].default_value = rgb(mixc(L['back'], '#8A7AB0', .4)); b.inputs[1].default_value = .55; camera(4.95, 1.22, focus=.4, fstop=2.8)
def badge(loc, s, l1, l2, bg, fg='#1D1440', rot=(3, 0, -5)):
    """A round enamel badge with two short lines you can read on a phone."""
    c = empty(loc, tuple(R(a) for a in rot)); r = s / 2; M = mat('bdg' + bg, bg, .32, coat=.6, glow=.42); plate('bd', [(r * math.cos(2 * math.pi * i / 140), r * math.sin(2 * math.pi * i / 140)) for i in range(140)], s, s, -.05, .04, M, .02, c); tube([(r * .87 * math.cos(2 * math.pi * i / 90), -.052, r * .87 * math.sin(2 * math.pi * i / 90)) for i in range(91)], s * .009, mat('bdr' + fg, fg, .5), c)
    text(l1, 'fr', s * .29, fg, 0, s * .015, -.052, .005, .002, .97, parent=c, fit=s * .70); text(l2, 'nu', s * .150, fg, 0, -s * .205, -.052, .004, .0014, 1.02, parent=c, fit=s * .66); return c
def cover_lib(k, back, front, ph, accent, seals):
    """Words, devices and badges all stand inside the middle square; only candles, books and the cat are outside it."""
    desk(k); y = .95; mat('pill' + accent, accent, .4, coat=.4, glow=.5)
    text('The Cozy', 'sa', .50, accent, -.52, 2.78, y, .010, .004, 1.0, glow=.8); text('Book Tracker', 'fr', 1.0, '#FFF6E6', 0, 2.135, y, .030, .008, .98, fit=3.66, glow=.62); pill('APP', .98, 2.89, y - .02, .18, accent, '#1D1440', .16, font='nu')
    text('Shelves  |  Series  |  TBR jar  |  Wishlist  |  Reviews  |  Stats', 'nu', .15, '#FFFFFF', 0, 1.90, y, .003, .001, 1.02, fit=3.60, glow=.8)
    kw = dict(body='#A9A4C2', keys='#3A3656', glow=1.05, base=.10)
    for s, n in zip((-1, 1), back): z = oldbooks(s * 1.32, 1.55, [(1.5, .95, .19, LIB[k]['cloth'][0], ''), (1.42, .9, .15, LIB[k]['cloth'][3], '')], 0, 0, 3 + s); laptop(n, (s * 1.30, 2.02, z), 1.86, s * -7, 5, **kw)
    lap(front, -.14, 2.22, 0, 8, front=-.62, back=1.0, **kw); phone(ph, (1.27, -.62, 0), 1.24, -9, 8, body='#A9A4C2', glow=1.05, base=.10)
    for (x, yy, z, a, b), c in zip(seals, ('#FF9EC0', '#FFD978', '#9FC2FF', '#A9E8C6')): badge((x, yy, z), .54, a, b, c)
    C = LIB[k]['cloth']; z = oldbooks(-2.20, .05, [(1.0, .72, .20, C[1], 'JANE EYRE'), (.94, .68, .18, C[3], 'DRACULA'), (.9, .64, .17, C[6], 'EMMA')], 0, 8, 2); pillar(-2.16, .05, z, .13, .44); pillar(-2.0, -.62, 0, .11, .26)
    z = oldbooks(2.28, .30, [(1.0, .75, .21, C[3], 'MOBY-DICK'), (.94, .7, .18, C[0], 'PERSUASION')], 0, -8, 5); catsit((2.18, .22, z), .84, -12)
SEALS = [(-1.36, -.95, .10, 'Spice', '& STARS'), (-.68, -1.0, .07, 'Works', 'OFFLINE'), (.0, -.98, .10, 'One', 'PAYMENT'), (1.45, -.5, 1.53, 'Free', 'DEMO')]
@scene
def lib_night(): cover_lib('night', ('W-L-dash', 'W-L-library'), 'W-L-home', 'W-P-tbr', '#FFC46B', SEALS)
@scene
def lib_plum(): cover_lib('plum', ('W-L-shelves-plum', 'W-L-library-plum'), 'W-L-home-plum', 'W-P-library-plum', '#FFC46B', SEALS)
@scene
def lib_forest(): cover_lib('forest', ('W-L-shelves-forest', 'W-L-library-forest'), 'W-L-home-forest', 'W-P-library-forest', '#FFD07A', SEALS)

def item(x, z, f, a, b, y=.3, c='#FFC46B'):
    """One line of the list: a little shelf friend of the app on a round tile, what it is, and what it does."""
    g = empty((x, y, z)); r = .142; plate('it', [(r * math.cos(2 * math.pi * i / 90), r * math.sin(2 * math.pi * i / 90)) for i in range(90)], 2 * r, 2 * r, 0, .05, mat('itm' + c, c, .4, coat=.4, glow=.40), .015, g); fig(f, (x, y - .05, z - .098), .205, glow=.55, t=.04)
    text(a, 'nu', .145, '#FFFFFF', x + .27, z + .035, y, .004, .001, 1.02, align='LEFT', glow=.8); text(b, 'n7', .118, '#EAD9F2', x + .27, z - .115, y, .002, .0006, 1.0, align='LEFT', glow=.7)
@scene
def lib_home():
    desk('night', '-l'); text('Your', 'sa', .46, '#FFC46B', -1.60, 2.72, .95, .010, .004, 1.0, glow=.8); text('Reading Room', 'fr', .56, '#FFF6E6', .28, 2.62, .95, .025, .007, .98, glow=.62); text('Log a book once. Every part updates by itself.', 'nu', .15, '#FFFFFF', 0, 2.33, .95, .003, .001, 1.02, glow=.8)
    for i, (f, a, b, c) in enumerate((('moonlamp', 'Yearly goal', 'the moon fills up as you read', '#9FC2FF'), ('stack', 'Reading now', 'pages or audiobook minutes', '#FF9EC0'), ('plant', 'Shelves that fill up', 'in rainbow order or by date', '#A9E8C6'), ('clock', 'Charts', 'stars, genres, months, week', '#FFD978'), ('jar', 'Up next', 'from your TBR jar', '#CDB6FF'), ('roses', 'Wishlist', 'prices and release dates', '#FF9EC0'))): item(-2.14, 1.87 - i * .325, f, a, b, y=-.1, c=c)
    lap('W-L-home', 1.42, 3.10, -3, 7, front=-.46, back=2.2, body='#A9A4C2', keys='#3A3656', glow=1.05, base=.10); pillar(-.42, -.30, 0, .11, .30); pop('w-genres', (.42, -.62, .345), .98, (-14, 0, 4), glow=.95, base=.12, edge='#FF9EC0'); pop('w-months', (1.60, -.64, .345), 1.16, (-14, 0, -4), glow=.95, base=.12, edge='#9FC2FF')

# ---------- plates of the walk-through films (video/walk.mjs + video/walk-film.py): title on top, and a dark window on the desk that the film fills with the running app ----------
WIN = (3.868, 2.294)   # window in units; the camera makes 1 unit = 387.9 px at y = 0 in a 1920 px picture
def filmroom(k, w1, w2, x1, x2):
    L = LIB[k]; desk(k); S.camera.data.shift_y = (1.40 - S.camera.location.z) / 4.95; bpy.data.cameras[0].dof.focus_distance = 8.9; accent = '#FFC46B'
    slab('win', WIN[0], WIN[1], .075, 0, .07, mat('win', '#171433', .35, coat=.3), .012, empty((0, 0, WIN[1] / 2 + .004)))
    text(w1, 'sa', .60, accent, x1, 2.62, .12, .012, .005, 1.0, glow=.85); text(w2, 'fr', .56 if len(w2) > 8 else .62, '#FFF6E6', x2, 2.62, .12, .025, .007, .98, glow=.62)
    C = L['cloth']; z = oldbooks(-2.34, .52, [(.86, .72, .20, C[1], ''), (.80, .68, .18, C[3], ''), (.78, .64, .17, C[6], '')], 0, 8, 2); pillar(-2.24, .46, z, .12, .42); pillar(-2.17, -.42, 0, .11, .26)
    z = oldbooks(2.36, .42, [(.9, .75, .21, C[3], ''), (.84, .7, .18, C[0], '')], 0, -8, 5); catsit((2.16, .40, z), .92, -10)
for _k in ('night', 'plum', 'forest'):
    for _n, _a in (('look', ('Look', 'Inside the App', -1.50, .48)), ('read', ('Add, Read', '& Rate', -.62, 1.10))): SCENES[f'film_{_n}_{_k}'] = (lambda k=_k, a=_a: filmroom(k, *a))
