# Every photo of the ADHD Digital Planner 2027 listing: a sunny butter-yellow desk, a berry planner on tablets, a pink brain that finally rests, sticky notes and a dopamine menu. Loaded by world.py.
# Every page is a real page of the planner (G-<colour>-<page>), with sample handwriting; the single boxes are cut p-*.
INKP, ROSE_, BERR, PINKP, BUTR, CRMP, HOTP = '#4E1A3B', '#B24B79', '#8E2F5E', '#F2A9C0', '#F9D67C', '#FFF7E3', '#D93A78'
def butter(edge=None, fl='#F2C964', **k): std('#FADB88', '#FFFCF1', edge, BERR, fl, **{'tint': (1, .97, .86), **k})
def rosy(edge=None, fl='#F0AFC4', **k): std('#F8CBD8', '#FFF8F8', edge, BERR, fl, **{'tint': (1, .92, .95), **k})
def plumw(edge=None, fl='#4A1838', **k): std('#5A2046', '#F6DDE6', edge, INKP, fl, **{'tint': (1, .84, .95), 'key': 250, 'sun': 1.1, 'amb': .45, 'fill': 120, 'front': 80, **k})
def hp(t, sub=None, c=INKP, sc='#C22F68', **k): head(t, sub, c=c, sc=sc, **{'z': 2.80, **k})
def slate(name, loc, h=1.9, turn=0, lean=7, body='#F3E3DE', **k):
    """A tablet with a whole planner spread on it (4:3)."""
    bz = .055; W = (h - 2 * bz) * 1366 / 1024 + 2 * bz; return tablet3('G-' + name, loc, W, h, bz, .11, .055, turn, lean, body, t=.06, **k)
def brain(x, y, z=0, s=1, turn=0, c='#F58FB2', face=True, sleepy=False, tilt=0):
    """A glossy pink brain with a small face."""
    m = mat('brain' + c, c, .28, coat=.75, sss=.25); g = empty((x, y, z), (0, R(tilt), R(turn))); g.scale = (s,) * 3; npz('brain', m, (0, 0, 0), 1, (0, 0, 0), g); V = np.load(f'{A}/bal/brain.npz')['v']; g['z0'] = float(V[:, 2].min())
    if not face: return g
    def on(u, w): d = V[(abs(V[:, 0] - u) < .03) & (abs(V[:, 2] - w) < .03)]; return float(d[:, 1].min()) if len(d) else -.4
    ink = mat('brink', '#5A1A3C', .25, coat=.8); zc = float((V[:, 2].max() + V[:, 2].min()) / 2) - .06
    for k in (-1, 1):
        ex = k * .15
        if sleepy: P = [(ex + .06 * math.cos(t), 0, zc + .02 - .035 * math.sin(t)) for t in np.linspace(0, math.pi, 11)]; tube([(p[0], on(p[0], p[2]) - .012, p[2]) for p in P], .014, ink, g)
        else: y_ = on(ex, zc) - .006; ball((ex, y_, zc), .042, ink, g, (1, .55, 1.2)); ball((ex + .013, y_ - .021, zc + .019), .012, mat('gleam', '#FFFFFF', .3, glow=.6), g, (1, .5, 1))
        ball((k * .25, on(k * .25, zc - .075) - .002, zc - .075), .042, mat('blsh', '#F0557F', .6), g, (1, .22, .62))
    P = [(.055 * math.cos(t), 0, zc - .055 - .042 * math.sin(t)) for t in np.linspace(0, math.pi, 11)]; tube([(p[0], on(p[0], p[2]) - .012, p[2]) for p in P], .012, ink, g); return g
def sticky(lines, loc, w=.6, c='#FFE27A', rot=(0, 0, 0), ink='#4E1A3B', parent=None, size=.15, h=None):
    """A sticky note, a little bent at the bottom, with real handwriting letters."""
    h = h or w; g = empty(loc, tuple(R(a) for a in rot), parent); f = lambda u, v: (u * w - w / 2, -.05 * (1 - v) ** 2 * w - .002, v * h - h / 2); m = mat('st' + c, c, .78, sss=.05, bump=(60, .08, .002)); n = 14; me = bpy.data.meshes.new('sticky'); V = [f(i / n, j / n) for j in range(n + 1) for i in range(n + 1)]; F = [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for j in range(n) for i in range(n)]
    me.from_pydata(V, [], F); me.update(); o = obj('sticky', me, m, parent=g); o.modifiers.new('s', 'SOLIDIFY').thickness = .008
    L = lines if isinstance(lines, (list, tuple)) else [lines]; z = (len(L) - 1) * size * .5 - size * .25
    for s in L: v = (z + h / 2) / h; text(s, 'cv', size, ink, 0, z, -.05 * (1 - v) ** 2 * w - .012, .001, .0003, parent=g, fit=w * .86); z -= size * 1.0
    return g
def donut(x, y, z=0, r=.2, c='#EE6E9A', rot=(62, 0, 0), seed=3):
    g = empty((x, y, z), tuple(R(a) for a in rot)); q = empty((0, 0, 0), (R(-90), 0, 0), g); ring3((0, 0, 0), r, r * .52, mat('dough', '#E2A562', .7, sss=.1), parent=q); o = ring3((0, -.012, 0), r, r * .535, mat('ice' + c, c, .22, coat=.8, sss=.1), parent=q); me = o.data; bm = bmesh.new(); bm.from_mesh(me); [bm.faces.remove(f) for f in list(bm.faces) if f.calc_center_median().y > -.02 + .03 * math.sin(7 * math.atan2(f.calc_center_median().x, f.calc_center_median().z)) * r / .2]; bm.to_mesh(me); bm.free(); rnd = random.Random(seed)
    for i in range(26): a = rnd.uniform(0, 6.28); rr_ = r + rnd.uniform(-.28, .28) * r; b = math.sqrt(max(0, (r * .54) ** 2 - (rr_ - r) ** 2)); box('spr', (.034, .011, .011), mat('spr%d' % (i % 5), ('#FFFFFF', '#F9D67C', '#8FD3C1', '#B79BDC', '#F8A15C')[i % 5], .4), (rr_ * math.sin(a), -b - .014, rr_ * math.cos(a)), .004, (0, rnd.uniform(0, 3), 0), q)
    return g
def ring3(loc, R0, r, m1, m2=None, rot=(0, 0, 0), parent=None):
    nu, nv = 96, 28; me = bpy.data.meshes.new('ring3'); V = [((R0 + r * math.cos(b)) * math.sin(a), -r * math.sin(b), (R0 + r * math.cos(b)) * math.cos(a)) for a in [2 * math.pi * i / nu for i in range(nu)] for b in [2 * math.pi * j / nv for j in range(nv)]]; F = [(i * nv + j, i * nv + (j + 1) % nv, ((i + 1) % nu) * nv + (j + 1) % nv, ((i + 1) % nu) * nv + j) for i in range(nu) for j in range(nv)]
    me.from_pydata(V, [], F); me.update(); bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free(); return obj('ring3', me, m1, loc, tuple(R(a) for a in rot), parent=parent)
def cupcake(x, y, z=0, s=1, c='#F7A9C2', case_='#B24B79'):
    g = empty((x, y, z)); g.scale = (s,) * 3; n = 40; me = bpy.data.meshes.new('cc'); V = [(r * (1 + (.035 if k % 2 else -.02)) * math.cos(2 * math.pi * k / n), r * (1 + (.035 if k % 2 else -.02)) * math.sin(2 * math.pi * k / n), h) for r, h in ((.17, 0), (.245, .26)) for k in range(n)]; F = [(k, (k + 1) % n, n + (k + 1) % n, n + k) for k in range(n)] + [tuple(range(n))[::-1]]; me.from_pydata(V, [], F); me.update(); obj('cc', me, mat('cc' + case_, case_, .55), smooth=False, parent=g)
    lathe('cake', [(0, .22), (.24, .24), (.262, .28), (.22, .32), (0, .33)], mat('cake', '#D99A5B', .8, bump=(50, .4, .01)), (0, 0, 0), 48, g); P = [((.20 * (1 - t) ** .9 + .005) * math.cos(t * 18), (.20 * (1 - t) ** .9 + .005) * math.sin(t * 18), .34 + .26 * t) for t in np.linspace(0, 1, 90)]; tube(P, .062, mat('crm' + c, c, .45, sss=.25, coat=.2), g); ball((0, 0, .655), .06, mat('chry', '#D8203F', .15, coat=.9), g); tube([(0, 0, .70), (.02, 0, .76), (.05, 0, .81)], .007, mat('pepg2', '#5A7F3A', .5), g); return g
def alarm(x, y, z=0, s=1, turn=0, c=ROSE_, hh=9, mm=0):
    g = empty((x, y, z), (0, 0, R(turn))); g.scale = (s,) * 3; f = empty((0, 0, .44), (R(90), 0, 0), g); M = mat('al' + c, c, .3, coat=.7); lathe('ab', [(0, -.14), (.32, -.14), (.37, -.08), (.38, .04), (.35, .08), (.325, .05), (0, .05)], M, (0, 0, 0), 80, f); lathe('af', [(0, .054), (.32, .054)], mat('aface', '#FFFBF2', .5), (0, 0, 0), 80, f); q = empty((0, -.06, .44), (0, 0, 0), g); gd = goldm()
    for i in range(12): a = math.pi * i / 6; box('tk', (.016, .006, .045 if i % 3 == 0 else .025), mat('ink' + INKP, INKP, .5), (.275 * math.sin(a), 0, .275 * math.cos(a)), 0, (0, a, 0), q)
    for a, l, w in ((2 * math.pi * (hh + mm / 60) / 12, .15, .026), (2 * math.pi * mm / 60, .22, .018)): box('hand', (w, .01, l), mat('ink' + INKP, INKP, .5), (l / 2 * math.sin(a), -.012, l / 2 * math.cos(a)), .004, (0, a, 0), q)
    ball((0, -.018, 0), .022, mat('hub', HOTP, .3), q)
    for k in (-1, 1): b = empty((k * .20, .03, .83), (0, R(k * 28), 0), g); lathe('bell', [(0, .10), (.06, .095), (.12, .05), (.135, 0), (.12, 0), (0, .06)], gd, (0, 0, 0), 48, b); lathe('aleg', [(0, 0), (.022, 0), (.028, .14), (0, .14)], gd, (0, 0, 0), 24, empty((k * .24, .03, 0), (0, R(-k * 22), 0), g))
    box('ham', (.03, .03, .10), gd, (0, .03, .87), .008, parent=g); return g
def moon3(loc, r=.4, c='#F9D67C', rot=(0, 14, 0), parent=None):
    g = empty(loc, tuple(R(a) for a in rot), parent); a0 = math.acos(.30); P = [(r * math.cos(a), r * math.sin(a)) for a in np.linspace(R(52), R(308), 60)]; cx = r * .50; x1, y1 = P[-1]; rr2 = math.hypot(x1 - cx, y1); b0 = math.atan2(y1, x1 - cx); P += [(cx + rr2 * math.cos(a), rr2 * math.sin(a)) for a in np.linspace(b0, -b0 - 2 * math.pi, 50)[1:-1]] if False else [(cx + rr2 * math.cos(a), rr2 * math.sin(a)) for a in np.linspace(2 * math.pi + b0, -b0, 50)[1:-1]]
    plate('moon3', P, 2 * r, 2 * r, -r * .16, r * .16, mat('moon' + c, c, .32, coat=.5, glow=.35), r * .13, g, 6); return g
def pen(p0, p1, c='#FFFFFF'): return stylus(p0, p1, .038, c)
FOOTP = '343 PAGES  •  10,000+ LINKS  •  GOODNOTES, NOTABILITY + MORE'

def cover_(ink, sub, dark=False):
    text('ADHD Planner', 'fr', .80, ink, 0, 2.52, .95, .045, .007, .97, fit=4.5); text('2027', 'fr', .54, sub, -1.66, 1.98, .95, .034, .005, .98); text('digital  •  daily', 'nu', .165, ink, -1.66, 1.74, .95, .012, .003, 1.02)
    slate('plumnight-day' if not dark else 'blush-week', (1.38, .52, 0), 1.72, -9, 7, '#6B3A58' if not dark else '#F3E3DE'); slate('rose-day', (.34, -.12, 0), 2.00, 0, 8); pop('p-one', (.50, -.80, .235), 1.84, (-10, 0, -2), t=.05, pad=.035, edge='#FFFFFF' if not dark else '#FFE9F0'); brain(-1.60, -.24, 0, 1.05, 14); sticky(['one thing', 'at a time'], (1.86, -.62, .40), .54, '#FFE27A' if dark else '#FF9FBB', (-6, 0, -10), size=.165)
@scene
def thumb_a(): butter(FOOTP, None); cover_(INKP, HOTP)
@scene
def thumb_b(): plumw(FOOTP, None); cover_('#FFE9F0', '#F9D67C', True)
@scene
def onething():
    rosy('EVERY DAY OF 2027 HAS ITS OWN PAGE', None); hp('Just one thing a day', 'so you always know where to start'); slate('rose-day', (-.10, .30, 0), 2.05, 0, 7); pop('p-one', (-.04, -.55, .52), 2.86, (-8, 0, 0), t=.06, pad=.05); brain(1.90, -.12, 0, .80, -14); alarm(-1.98, -.12, 0, .92, 12, hh=9, mm=0)
@scene
def inside():
    butter('DATED AND UNDATED, MONDAY AND SUNDAY START', None); hp('All of this in one planner', None, z=2.82)
    L = [('343', 'pages'), ('10,000+', 'links to tap'), ('365', 'daily pages'), ('57', 'weekly spreads'), ('13', 'months'), ('32', 'tools'), ('5', 'colours'), ('5', 'covers')]; C = ['#D93A78', '#8E2F5E', '#F08A55', '#B24B79', '#5E3A8C', '#C2668D', '#6E2350', '#E8A93A']
    for i, (n, t) in enumerate(L):
        r, k = divmod(i, 4); g = empty(((k - 1.5) * 1.17, .5, 1.93 - r * 1.10), (R(-3), 0, R((1.5 - k) * 2))); slab('tl', 1.08, .98, .13, 0, .12, mat('tl' + C[i], C[i], .32, coat=.6), .02, g); text(n, 'fr', .44 if len(n) < 6 else .30, '#FFFFFF', 0, -.03, -.004, .03, .005, .97, parent=g, fit=.92); text(t, 'nu', .118, '#FFFFFF', 0, -.31, -.003, .006, .0015, parent=g, fit=.92)
    brain(1.86, -.42, 0, .55, -10); sticky('tap, tap, done', (-1.86, -.48, .24), .5, '#FF9FBB', (-10, 0, 10), size=.12, h=.42)
@scene
def daily():
    rosy('TIME BLOCKS, TOP 3, WATER, FOOD, REST, SPENT TODAY, ONE WIN', None); hp('A calm page for each day', 'two days side by side'); slate('rose-day', (0, .25, 0), 2.10, 0, 7)
    for n, x, y, z, w, r in (('p-top3', -1.82, -.35, 1.42, .86, 8), ('p-basics', -1.77, -.55, .60, .88, 8), ('p-dump', 1.80, -.35, 1.30, .86, -8), ('p-win', 1.70, -.58, .42, 1.0, -8)): pop(n, (x, y, z), w, (-5, 0, r), t=.05, pad=.035)
@scene
def weekly():
    butter('57 WEEKS, ONE THING PER DAY, A BRAIN DUMP AND YOUR WINS', None); hp('3 things a week, not 30', 'and a box for what can wait'); slate('rose-week', (0, .35, 0), 2.10, 0, 7); pop('p-w3', (-1.28, -.50, .56), 1.62, (-7, 0, 6), t=.06, pad=.045); pop('p-notw', (1.28, -.50, .56), 1.62, (-7, 0, -6), t=.06, pad=.045)
@scene
def monthly():
    rosy('DEC 2026 TO DEC 2027, PLUS A YEAR AT A GLANCE', None); hp('13 months, dates and bills', 'habits, plans, what worked'); slate('rose-month', (-.42, .30, 0), 2.12, 3, 7); calblock('MAR', '2027', (1.70, .0, 1.50), .86, ROSE_, (-4, 0, -8), INKP); pop('p-bills', (1.66, -.52, .56), 1.0, (-8, 0, -8), t=.05, pad=.035)
@scene
def braindump():
    butter('A BRAIN DUMP ON EVERY DAILY PAGE, TOO', None); hp('Empty your head here', 'then sort it: today, a day, help, let go'); brain(-1.30, .05, 0, 1.42, 8)
    for s, x, y, z, r, c in ((['birthday', 'card'], -2.12, .3, 1.86, 9, '#FF9FBB'), (['call', 'grandma'], -1.36, .45, 1.92, -5, '#FFE9A8'), (['dentist', 'forms'], -.60, .3, 1.78, -10, '#BFE3D2'), (['return the', 'parcel'], -1.88, -.66, .27, 12, '#D9C8F2'), (['herb', 'garden!'], -.50, -.62, .27, -12, '#FFC49B')): sticky(s, (x, y, z), .54, c, (-5, 0, r), size=.145, h=.54 if isinstance(s, list) else .36)
    for i, n in enumerate(('p-bd1', 'p-bd2', 'p-bd3', 'p-bd4')): r, k = divmod(i, 2); pop(n, (.74 + k * 1.02, .15 - r * .3, 1.72 - r * 1.08), .92, (-5, 0, -4), t=.05, pad=.03, edge=('#D93A78', '#F4B94A', '#8FD3C1', '#B79BDC')[i])
@scene
def dopamine():
    rosy('FILL IT ONCE, PICK FROM IT ON HARD DAYS', None); hp('A menu for low days', 'your own dopamine menu')
    for i, n in enumerate(('p-start', 'p-mains', 'p-sides', 'p-dess')): pop(n, ((i - 1.5) * 1.17, .35, 1.44), 1.06, (-4, 0, (1.5 - i) * 3), t=.06, pad=.03, edge=('#8FD3C1', '#F4B94A', '#B79BDC', '#EE6E9A')[i])
    cup(-1.80, -.42, 0, .80, '#8FD3C1'); donut(-.62, -.46, .24, .205, '#EE6E9A', (70, 0, -10)); cupcake(.50, -.40, 0, .82); donut(1.24, -.58, .10, .16, '#B79BDC', (0, 0, 0), 5); brain(1.86, -.30, 0, .60, -14)
@scene
def links():
    butter('MONTH TABS ON THE SIDE, ONE BAR ON EVERY PAGE', None); hp('Tap a date, land on that day', 'more than 10,000 links inside', size=.53); slate('rose-year', (-1.14, .25, 0), 1.78, 6, 7); slate('rose-day', (1.14, .05, 0), 1.78, -6, 7); arrow((-1.08, -.35, 1.74), (.60, -.35, 1.80), HOTP, .045, .52); pen((-.52, -.55, 1.10), (-.10, -.95, .42), '#FFFFFF')
    for i, s in enumerate(('Start', 'Year', 'Today', 'Brain dump', 'Toolkit', 'Money', 'Notes')): pill(s, (-2.02, -1.44, -.80, 0, .82, 1.46, 2.02)[i], .10, -.62, .098, ROSE_ if i % 2 == 0 else '#FFFFFF', '#FFFFFF' if i % 2 == 0 else BERR, font='nu')
@scene
def tools():
    rosy('FOCUS, FEELINGS, HABITS, REST, MONEY AND LIFE ADMIN', None); hp('32 tools for real life', 'use one, or ignore them all')
    for i, (n, t) in enumerate((('energy', 'Energy budget'), ('habits', 'Habit tracker'), ('smaller', 'Make it smaller'), ('meals', 'Meal plan'), ('projects', 'Projects'), ('rough', 'Rough day plan'), ('reset', 'Weekly reset'), ('goals', 'Gentle goals'))): r, k = divmod(i, 4); x, y, z = (k - 1.5) * (1.17, 1.12)[r], .66 - r * .75, (1.72, .60)[r]; card('G', (x, y, z), .82, (-4, 0, (1.5 - k) * 2), 1366 / 1024, .05, .04, page('G-rose-' + n), .62, .38); pill(t, x, z - .47, y - .10, .108, (ROSE_, HOTP, BERR, '#8A64B8', '#D9822B', '#6E2350', ROSE_, HOTP)[i], '#FFFFFF', font='nu')
@scene
def rough():
    plumw('THE MINIMUM THAT COUNTS AS A GOOD DAY, THEN 10 TINY STEPS', None); hp('For days when it all slips', 'missing days is normal here', '#FFE9F0', '#F9D67C'); slate('rose-rough', (.38, .30, 0), 2.12, -3, 7); brain(-1.78, -.10, 0, 1.06, 12, sleepy=True); cup(1.98, -.60, 0, .60, '#F9D67C'); moon3((-1.86, .75, 1.86), .30)
@scene
def money_():
    butter('BUDGET, BILLS, SUBSCRIPTIONS, SAVINGS AND DEBT', None); hp('Money pages, minus the maths', 'write it once, tick it off'); slate('rose-money', (-.30, .30, 0), 2.12, 3, 7); stack(1.72, .05, 7, .19, seed=4); stack(2.14, -.12, 4, .19, seed=6); coin((1.66, -.52, .20), .20, (84, 0, -14)); coin((1.18, -.70, .02), .17); brain(-1.92, -.46, 0, .52, 14)
SCENES['money'] = SCENES.pop('money_')
@scene
def dark():
    plumw('PLUM NIGHT: EVERY PAGE IN DARK MODE, INCLUDED', None, key=190); hp('Softer on tired eyes', 'the whole planner in dark mode', '#FFE9F0', '#F9D67C'); slate('plumnight-day', (0, .10, 0), 2.16, 0, 7, '#8A5576'); moon3((1.98, .55, 1.72), .34); cloud(1, (-1.94, .55, 1.62), .62, '#E9C3D3', .05); cloud(2, (2.02, .35, 1.22), .46, '#E9C3D3', .05); brain(1.86, -.42, 0, .62, -12, sleepy=True); candle(-1.96, -.40, .17, .34, '#F9D67C'); 
@scene
def colours():
    butter('BLUSH, ROSE, BERRY, PLUM AND PLUM NIGHT', None); hp('5 colours, all included', 'change your mind any time')
    for i, (n, x, y, z, t) in enumerate((('blush-week', -1.50, .72, .98, 4), ('rose-week', 0, .80, 1.06, 0), ('berry-week', 1.50, .72, .98, -4), ('plum-week', -.82, -.12, 0, 3), ('plumnight-week', .82, -.12, 0, -3))): 
        if i < 3: box('riser', (1.62, .5, z), mat('rs', '#FFF4D2', .6), (x, y + .12, z / 2), .02)
        slate(n, (x, y, z), 1.08 if i < 3 else 1.18, t, 6)
@scene
def covers():
    rosy('SWAP THEM IN YOUR NOTE APP', None); hp('5 covers to start with', 'plus 2 pages of stickers'); ledge2(1.24)
    for i, n in enumerate(('cover', 'cover2')): card('G', ((i - .5) * 1.66, 1.02, 1.74), .92, (-5, 0, 0), 1366 / 1024, .05, .05, page('G-rose-' + n), .62, .34)
    for i, n in enumerate(('cover3', 'cover4', 'cover5')): card('G', ((i - 1) * 1.46, .15, .56), 1.0, (-6, 0, (1 - i) * 4), 1366 / 1024, .05, .05, page('G-rose-' + n), .62, .34)
def ledge2(z, y=1.3, d=.36, w=4.3): box('ledge', (w, d, .07), mat('ldg', '#FFF4F2', .5, coat=.2), (0, y - d / 2, z - .035), .012)
@scene
def stickers():
    butter('COPY AND PASTE THEM ON ANY PAGE', None); hp('Stickers that get it', 'words, moods, batteries, progress bars'); slate('rose-stickers2', (-.62, .30, 0), 2.10, 5, 7)
    for i, (s, x, y, z, r) in enumerate((('Brain break', 1.62, .1, 2.02, -4), ('Small steps', 1.74, .0, 1.62, 3), ('I did it!', 1.52, -.1, 1.22, -3), ('Body double', 1.72, -.2, .84, 4), ('Snack break', 1.60, -.4, .46, -3))): pill(s, x, z, y, .165, (ROSE_, '#FFFFFF', HOTP, '#FFFFFF', BERR)[i], ('#FFFFFF', BERR, '#FFFFFF', BERR, '#FFFFFF')[i], font='nu', rot=r)
@scene
def versions():
    rosy('YOU GET ALL FOUR, IN EVERY COLOUR', None); hp('Dated 2027 or undated', 'week starts Monday or Sunday')
    for x, m, d, t, s in ((-1.18, 'DATED', '2027', '343 pages, every date linked', '#D93A78'), (1.18, 'UNDATED', 'any year', '109 pages, start any month', '#8E2F5E')): calblock(m, d, (x, .4, 1.46), 1.42, s, (-3, 0, -3 if x > 0 else 3), INKP); pill(t, x, .46, -.05, .115, s, '#FFFFFF', font='nu'); [pill(w, x + k * .46, .12, -.42, .115, '#FFFFFF', BERR, font='nu') for k, w in ((-1, 'Monday'), (1, 'Sunday'))]
@scene
def works():
    butter('ANY APP THAT CAN WRITE ON A PDF', None); hp('Works where you write', 'iPad, Android tablet, Chromebook, computer'); lap('G-rose-week', -.95, 2.25, 6, body='#EBDDD6', keys='#FFFFFF', back=1.1); slate('rose-day', (1.18, -.05, 0), 1.62, -7, 8)
    for i, s in enumerate(('GoodNotes', 'Notability', 'Noteshelf', 'Xodo', 'Samsung Notes', 'Flexcil', 'Penly')): pill(s, (-1.62, -.40, .78, 1.78, -1.10, .28, 1.34)[i], 2.06 if i < 4 else 1.80, .55, .118, '#FFFFFF' if i % 2 else ROSE_, BERR if i % 2 else '#FFFFFF', font='nu')
@scene
def files():
    rosy('INSTANT DOWNLOAD  •  NOTHING IS SHIPPED', None); hp('What you download', '5 zips, one for each colour')
    for i, (n, c) in enumerate((('Blush', '#C2668D'), ('Rose', '#B24B79'), ('Berry', '#8E2F5E'), ('Plum', '#6E2350'), ('Plum Night', '#38152F'))):
        g = empty(((i - 2) * .94, .45, 1.50), (R(-4), 0, R((2 - i) * 3))); slab('fd', .86, 1.06, .09, 0, .10, mat('fd' + c, c, .38, coat=.5), .016, g); slab('fdt', .40, .14, .05, .01, .09, mat('fd' + c, c, .38, coat=.5), .01, empty((-.18, 0, .56), (0, 0, 0), g)); slab('fdp', .70, .68, .04, -.012, .0, mat('fdp', '#FFF8FA', .6), .004, empty((0, 0, .08), (0, 0, 0), g)); text(n, 'fr', .14, c if i < 4 else '#38152F', 0, .245, -.014, .004, .001, parent=g, fit=.62)
        for j, s in enumerate(('2027  Mon', '2027  Sun', 'undated  Mon', 'undated  Sun')): text(s, 'n7', .086, INKP, 0, .115 - j * .095, -.014, .0015, .0004, parent=g)
        text('ZIP', 'nu', .11, '#FFFFFF', 0, -.42, -.003, .003, .001, parent=g)
    for i, s in enumerate(('+ How to start guide', '1  unzip your colour', '2  open it in your app', '3  tap Start')): pill(s, (0, -1.50, .12, 1.58)[i], (.60, .16, .16, .16)[i], (.05, -.45, -.45, -.45)[i], .122, ('#F9D67C', ROSE_, BERR, HOTP)[i], (INKP, '#FFFFFF', '#FFFFFF', '#FFFFFF')[i], font='nu')
@scene
def info():
    butter('QUESTIONS? SEND US A MESSAGE, WE ARE HAPPY TO HELP', None); hp('Good to know', None, z=2.78); c = empty((0, .5, 1.25)); slab('inf', 4.5, 2.44, .1, 0, .05, mat('infb', '#FFFDFB', .6), .01, c)
    L = [(HOTP, 'Digital download', ['Nothing is shipped. The tablet, pen and note app are not included.']), ('#F4B94A', 'ADHD-friendly layout', ['Few boxes, big targets, no guilt. It is a planner, not a medical product.']), ('#8A64B8', 'Landscape PDF', ['For personal use. Colours can look a little different on each screen.']), (ROSE_, 'How it was made', ['Designed by The QuietWins Studio with the help of AI tools. Every photo', 'and video shows the real planner pages with sample handwriting.', 'The sunny desks are 3D renders.'])]; z = .98
    for k, t, ls in L:
        ball((-2.0, -.02, z + .035), .075, mat('dot' + k, k, .3, coat=.6), c, (1, .35, 1)); text(t, 'nu', .145, INKP, -1.80, z, -.002, .003, .001, align='LEFT', parent=c); z -= .205
        for l in ls: text(l, 'n7', .112, '#6B4358', -1.80, z, -.002, .001, .0003, align='LEFT', parent=c, fit=3.9 if len(l) > 62 else 0); z -= .168
        z -= .105

