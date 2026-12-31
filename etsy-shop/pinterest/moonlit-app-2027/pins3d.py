# 3D scenes of the Moonlit Library pins (2:3), in the world of the app's own listing photos. Words are added later by pins.mjs.
#   python pins3d.py <assets> moon <scene> <out.png> [width] [samples] [json options]        1 unit = 10 cm, the picture is 3 units wide
import os, sys
F4 = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../four-3d'); _wp = os.path.join(F4, 'world.py')
exec(compile(open(_wp).read().replace('os.path.abspath(__file__)', repr(os.path.abspath(_wp)), 1).split("if GO[2] != 'none'")[0], 'world', 'exec')); SCENES.clear()
if os.environ.get('COVERS'): COV = lambda n: f"{os.environ['COVERS']}/{n:02d}.jpg"   # the same covers, drawn bigger
# world.py also loads moon.py: its rooms, books, phones and shelf friends
def cam(fw=3.0, mid=1.95, focus=.15, fstop=5.6, **k): camera(fw, mid, 2.05, 8.9, focus, fstop, **k); S.camera.data.sensor_fit = 'HORIZONTAL'
def wall(stops, glow=.42, top=4.9): paint(stops, -.2, top, glow)
def lying(x, y, z, name, c, t, w=1.1, turn=0, fs=1.05):
    """One book lying flat, its spine to the camera."""
    g = empty((x, y, z + t / 2), (0, 0, R(turn))); a = empty((0, 0, 0), (0, R(-90), 0), g); b = empty((0, 0, 0), (0, 0, R(90)), a); tome(None, (0, 0, -w / 2), w, t, (0, 0, 0), b, sc=c, name=name, fs=fs); return z + t + .002
def pillow(loc, s, c, rot=(0, 0, 0), sq=1.0):
    """A soft square cushion."""
    n = 28; me = bpy.data.meshes.new('pil'); bm = bmesh.new(); V = {}
    for sg in (-1, 1):
        for i in range(n + 1):
            for j in range(n + 1):
                u, v = 2 * i / n - 1, 2 * j / n - 1; k = (1 - u ** 4) * (1 - v ** 4); e = i in (0, n) or j in (0, n); q = 1 - .10 * (1 - abs(u) ** 2) * (abs(v) ** 6) ; r = 1 - .10 * (1 - abs(v) ** 2) * (abs(u) ** 6)
                V[sg, i, j] = V[-1, i, j] if sg == 1 and e else bm.verts.new((u * s / 2 * r, sg * .19 * s * max(0, k) ** .55, v * s / 2 * sq * q))
    for sg in (-1, 1):
        for i in range(n):
            for j in range(n): f = [V[sg, i, j], V[sg, i + 1, j], V[sg, i + 1, j + 1], V[sg, i, j + 1]]; bm.faces.new(f if sg < 0 else f[::-1])
    bm.to_mesh(me); bm.free(); return obj('pil', me, mat('pil' + c, c, .85, sheen=.8, bump=(60, .15, .004)), loc, tuple(R(a) for a in rot))
def bigcandle(x, y, z=0, r=.17, h=.95, k=1.5, dish='#C58BD6'):
    lathe('cplate', [(0, 0), (r * 2.4, 0), (r * 2.9, .05), (r * 2.8, .06), (r * 2.2, .03), (0, .03)], mat('cpl' + dish, dish, .3, coat=.6), (x, y, z)); lathe('cwax', [(0, .03), (r, .03), (r, h + .03), (r * .91, h + .05), (r * .7, h + .025), (0, h + .015)], mat('cwx', '#FFF1DC', .45, sss=.35, glow=.06), (x, y, z)); flame3(x, y, z + h + .03, k)

@scene
def nook():
    std('#4A3A9C', '#C98FC4', None, INKM, None, 1.6, tint=(.86, .80, 1), key=150, sun=0, amb=.40, fill=90, front=70); wall([(0, '#7A55B8'), (.4, '#5A44AE'), (.75, '#3A2F8E'), (1, '#262067')], .36)
    window(0, 1.58, .98, 2.02, 2.86, .60, .10, 1.72, '#7C6BE6', cat=False, name='nook', phase=.87, power=9)
    for s, ids in ((-1, [[36, 24, 'roses'], [1, 2, 3], ['trailing', 4, 5], [6, 7, 8]]), (1, [[30, 'sunny', 9], [10, 11, 12], [13, 14, 'globe'], [15, 16, 17]])):
        a, b = (-2.05, -1.22) if s < 0 else (1.22, 2.05); bay(a, b, (1.0, 1.92, 2.84, 3.76), 4.7, d=.50); 
        for r, z in enumerate((1.0, 1.92, 2.84, 3.76)):
            for q in range(4): spine((r * 4 + q + (0 if s < 0 else 13)) % 26, a + .16 + q * .165 if s > 0 else b - .16 - q * .165, 1.20, z, .62 + .05 * ((q * 3 + r) % 3), .152, 26)
    box('seat', (5, 1.05, .92), mat('seat', '#6C5BD0', .5, coat=.2), (0, 1.02, .46), .03)
    for i in range(5): slab('pn', .86, .62, .04, 0, .03, mat('pan', '#7C6BE6', .5, coat=.2), .015, empty(((i - 2) * .98, .488, .44)))
    c = box('cush', (4.6, 1.0, .20), mat('cush', '#F3A3C4', .85, sheen=.8), (0, 1.0, 1.02), .09)
    pillow((-1.02, 1.12, 1.42), .74, '#FFD978', (-16, 6, 14)); pillow((-.62, .92, 1.36), .60, '#FF86AD', (-20, -9, 8)); pillow((1.10, 1.10, 1.40), .70, '#5FC9C0', (-16, -8, -14))
    catblack((.42, .86, 1.12), .62); z = 1.12
    for t, c, h in ((READ[14], RAIN[9], .13), (READ[24], RAIN[13], .12), (READ[9], RAIN[4], .13)): z = lying(-.18, .70, z, t, c, h, .62, (4, -5, 3)[int(z * 7) % 3])
    bigcandle(-.18, .70, z, .075, .26, .9, '#FFD978'); mp('home', (.98, .56, 1.12), .92, -10, 12)
    lights(-1.75, 1.75, 4.12, 1.30, 18, .16, 3); box('rug', (5, 2.2, .03), mat('rug', '#8E63C9', .95, sheen=.8, bump=(40, .5, .02)), (0, -.35, .0), .01); fig('monstera', (-1.12, .05, .0), 1.08, 8); z = 0
    for i, (t, h) in enumerate(((READ[21], .16), (READ[2], .14), (READ[19], .15), (READ[12], .13))): z = lying(.95, .10, z + (.016 if not z else 0), t, RAIN[(1, 5, 11, 14)[i]], h, .80, (-5, 4, -2, 6)[i])
    fig('mug', (.95, .06, z), .42, -6); cam()
@scene
def shelf():
    std('#FFF3E9', '#FFF7F0', None, INKM, None, 1.6, tint=(1, .95, .92), sun=1.5)
    Z = (0, .86, 1.72, 2.58); bay(-1.98, 1.98, Z[1:], 3.42, d=.56, wood='#FFFDF8', back='#FFD9E0', t=.075)
    ids = [('monstera', 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 'cat'), (10, 11, 12, 13, 'ghost', 14, 15, 16, 17, 18, 19), ('sunny', 20, 21, 22, 23, 24, 25, 'frog', 26, 27, 28), (29, 30, 31, 32, 33, 'mushroom', 34, 35, 36, 37, 'lavender', 38)]
    rnd = random.Random(7); T = [b['title'] for b in BOOKS]; short = {'The Strange Case of Dr Jekyll and Mr Hyde': 'Jekyll & Hyde', 'The Adventures of Sherlock Holmes': 'Sherlock Holmes', "Alice's Adventures in Wonderland": 'Alice in Wonderland', 'The Hound of the Baskervilles': 'The Baskervilles'}
    for r, row_ in enumerate(ids):
        z = Z[3 - r]; bw = [.17 + .035 * rnd.random() if isinstance(k, int) else .46 for k in row_]; sc = 3.30 / sum(bw); x = -1.65
        for k, b in zip(row_, bw):
            b *= sc; c = x + b / 2
            if isinstance(k, int): tome(None, (c, 1.26, z), .60 + .10 * rnd.random(), b * .94, (0, 0, 90), sc=RAIN[min(15, k * 16 // 39)], name=short.get(T[k], T[k]), fs=1.1)
            else: fig(k, (c, 1.05, z), .64)
            x += b
    fig('catnap', (.95, 1.3, 3.55), .66, -6); fig('trailing', (-1.05, 1.3, 3.55), .60, 6); cam()
@scene
def lib():
    L = LIB['night']; box('desk', (16, 3.4, .5), woodm(mixc(L['wood'], '#C27A48', .58), .5, 'desk'), (0, .75, -.25), .03); W, H = 10.4, 7.8; plate('view', [(-W / 2, -H / 2), (W / 2, -H / 2), (W / 2, H / 2), (-W / 2, H / 2)], W, H, 0, 0, picmat(f'{A}/../o/room_night.png', .0, 1.25, .9), 0, empty((-2.45, 5.2, 2.05)))
    area((-4.4, -4.6, 5.2), (0, .2, 1.0), 2.6, 250, (1, .82, .62)); area((5.0, -3.2, 4.0), (.4, .2, 1.0), 2.4, 165, L['rim']); area((0, -8, 4.5), (0, 0, 1.2), 5, 130, (1, .92, .86)); area((2.8, 3.6, 3.4), (0, .4, .8), 1.6, 70, L['rim'])
    w_ = bpy.data.worlds.new('w'); S.world = w_; w_.use_nodes = True; b = w_.node_tree.nodes['Background']; b.inputs[0].default_value = rgb(mixc(L['back'], '#8A7AB0', .4)); b.inputs[1].default_value = .55; kw = dict(body='#A9A4C2', glow=1.05, base=.10)
    z = oldbooks(0, 1.05, [(2.45, 1.1, .25, L['cloth'][0], 'MIDDLEMARCH'), (2.25, 1.0, .23, L['cloth'][1], 'LITTLE WOMEN'), (2.35, 1.05, .24, L['cloth'][3], 'ANNA KARENINA'), (2.2, 1.0, .22, L['cloth'][4], 'JANE EYRE')], 0, 0, 3); laptop('W-L-home', (0, 1.42, z), 2.30, 0, 7, keys='#3A3656', **kw)
    phone('W-P-library', (.92, -.40, 0), 1.36, -9, 8, **kw); catsit((-.98, -.10, 0), .72, 12); pillar(-.36, -.36, 0, .13, .46); pillar(-.02, -.62, 0, .10, .26); pillar(-1.30, -.70, 0, .09, .22); cam(fstop=3.2, focus=.3)
@scene
def jar_():
    std('#FF9A7E', '#FFE9DC', None, INKM, None, 1.6, tint=(1, .9, .85), sun=1.7); s = 2.55
    g = jar(-.44, .55, 0, s, None, 0, lid='#FF6F9A'); rnd = random.Random(3); q = empty((0, -.322, .50), (0, R(-3), 0), g); slab('lbl', .38, .125, .03, 0, .006, mat('lblp', '#FFFDF7', .7), .002, q); text('read me next', 'cv', .105, INKM, 0, -.028, -.002, .002, .0008, parent=q, fit=.34)
    for i in range(74): a, r_ = rnd.uniform(0, 6.28), .215 * math.sqrt(rnd.random()); c = RAIN[(i * 7) % 16]; box('slip', (.17, .07, .026), mat('slj' + c, c, .75), (r_ * math.cos(a), r_ * math.sin(a), .05 + .56 * i / 74), .008, (rnd.uniform(-.5, .5), rnd.uniform(-.5, .5), rnd.uniform(0, 6)), g)
    for i in range(9): c = RAIN[(i * 5) % 16]; box('slip', (.34, .14, .022), mat('slip' + c, c, .8), (-.95 + .30 * i + rnd.uniform(-.08, .08), -.62 + rnd.uniform(-.14, .22), .012), .006, (0, 0, R(rnd.uniform(-70, 70))))
    mp('tbr', (.82, -.22, 0), 1.86, -7, 7, r='day', body='#F1D3DE'); fig('ghost', (-1.18, -.32, 0), .62, 10); cam()
@scene
def stars():
    std('#FFC247', '#FFF3DC', None, INKM, None, 1.6, tint=(1, .95, .84), sun=1.2); G = mat('dimst', '#FFE2A0', .55)
    for r in range(5):
        z = 2.56 - r * .645; box('ledge', (6, .34, .06), mat('lw', '#FFF8EA', .4, coat=.3), (0, 1.42, z - .03), .012)
        for i in range(5): star3((-1.42 + i * .335, 1.36, z + .165), .172, '#FF5F8F', (-4, 0, 0), m=mat('st%d' % r, ('#E93D7C', '#FF6A4D', '#8A5BE0', '#2E9BE0', '#21A67A')[r], .3, coat=.7) if i < 5 - r else G)
    cam()
@scene
def burst():
    std('#FF5C93', '#FFD0DF', None, INKM, None, 1.9, tint=(1, .88, .93), sun=1.5); mp('library', (0, -.05, 0), 2.62, 0, 5, r='day', body='#FFE3EC')
    B = [(6, -1.20, .30, 1.72, -14, 16, .98), (9, 1.18, .25, 1.80, 12, -18, .98), (24, -1.16, -.35, .52, 11, 18, .92), (30, 1.20, -.40, .60, -12, -16, .94), (25, -.80, .95, 2.62, 9, 12, .84), (4, .86, 1.0, 2.66, -10, -14, .84), (38, 1.42, 1.1, 1.22, 8, -10, .72), (19, -1.42, 1.1, 1.14, -8, 12, .72)]
    for n, x, y, z, roll, turn, h in B: c = empty((x, y, z), (R(-6), R(roll), R(turn))); tome(n, (0, 0, -h / 2), h, .13, (0, 0, 0), c)
    for i, (x, y, z, s) in enumerate(((-.98, -.5, 2.44, .10), (1.02, -.4, 2.36, .11), (1.36, .2, 2.72, .07), (-1.36, .1, 2.36, .07), (.74, -.7, .22, .08), (-.72, -.7, .26, .09))): star3((x, y, z), s, '#FFD45E', (0, R(20 * i), 0), m=mat('sty', '#FFD45E', .3, coat=.6, glow=.15))
    cam(fstop=7)
@scene
def candle_():
    std('#4A1E4F', '#8E4F86', None, INKM, None, 1.6, tint=(1, .78, .86), key=120, sun=0, amb=.42, fill=110, front=80); wall([(0, '#B4557F'), (.45, '#74356F'), (1, '#3A1A52')], .46); lights(-1.9, 1.9, 3.12, 1.40, 17, .20, 2, .042); area((-1.6, -1.2, 2.2), (-.8, 1.6, 1.4), .8, 38, (1, .68, .40))
    window(.62, 1.58, 1.06, 1.36, 1.86, .40, .06, 1.22, '#B0608F', cat=False, name='cdl', phase=.87, sky=[(0, '#1B0D2C'), (.45, '#4A1E5F'), (.8, '#A6476F'), (1, '#F29A7B')], hills=('#6B2A58', '#4C1E48', '#331436'), power=7); mp('session', (.52, -.14, 0), 2.14, -6, 7, r='')
    bigcandle(-.86, .12, 0, .21, 1.22, 1.9, '#FFB86B')
    z = oldbooks(-.80, .95, [(1.3, .8, .20, '#8E2F55', ''), (1.2, .75, .17, '#D98A4A', '')], 0, 4, 4); fig('roses', (-1.12, .92, z), .86, 6)
    for i, (x, y, r, h) in enumerate(((-1.28, -.42, .09, .30), (-.42, -.62, .08, .18), (1.30, -.46, .09, .24))): pillar(x, y, 0, r, h, '#FFB86B')
    fig('catnap', (1.02, -.72, 0), .50, -8); fig('mug', (-.92, -.74, 0), .44, 6); cam(fstop=4.5)
@scene
def rooms_():
    std('#C9B4F5', '#EFE6FF', None, INKM, None, 1.6, tint=(.95, .9, 1), sun=1.3); box('ledge', (6, .55, .08), mat('lw2', '#FFFDFF', .4, coat=.3), (0, .30, 1.60), .015)
    for i, (r, n) in enumerate(ROOMS_): q, k = divmod(i, 3); x = (k - 1) * .93; z = 1.64 if q == 0 else 0; mp('home', (x, .16 if q == 0 else -.10, z), 1.40, 0, 6, r=r, body=('#C9C2F0', '#C79A6E', '#C98BB0', '#6FA9B8', '#F1D3DE', '#D9C9A4')[i])
    cam(mid=1.90)
@scene
def tower():
    std('#8FC4FF', '#EAF4FF', None, INKM, None, 1.6, tint=(.92, .96, 1), sun=1.6); z = 0; rnd = random.Random(11)
    for i in range(25, -1, -1): z = lying(-.62 + rnd.uniform(-.035, .035), .30, z, READ[i], rain(i), .092 + .016 * rnd.random(), 1.24 + .10 * rnd.random(), rnd.uniform(-4, 4), 1.15)
    catsit((-.62, .28, z), .58, 12); print('TOP', z); mp('stats', (.86, -.25, 0), 1.62, -8, 7, r='day', body='#DCE6FF'); fig('mug', (.20, -.62, 0), .40, 0); cam()
@scene
def devices_():
    std('#FBC6D3', '#FFF1F2', None, INKM, None, 1.6, tint=(1, .93, .95), sun=1.5); box('ledge', (6, 1.30, .08), mat('lw3', '#FFFDFB', .4, coat=.3), (0, .95, 1.56), .015)
    laptop('W-L-home', (0, 1.18, 1.68), 1.98, 0, 8, body='#F1D3DE', keys='#FFF8F6', glow=.72, base=.35); fig('monstera', (-1.36, .9, 1.60), .84, 8); fig('cat', (1.36, .9, 1.60), .74, -8); mt('library', (-.36, .10, 0), 1.36, 5, 8, r='day', body='#F1D3DE'); mp('session', (.88, -.36, 0), 1.46, -9, 7, body='#F1D3DE'); cam()

if GO[2] != 'none': SCENES[GO[2]](); exec(compile(_b.replace('WPX * 3 // 4', 'WPX * 3 // 2'), 'render', 'exec'))
