# Every photo of the Cozy Library Book Tracker listing: a warm raspberry reading corner with a real wooden bookcase. Loaded by world.py.
# The covers are the product's own example covers (public-domain classics, illustrated by the studio); every number is on the example pages.
import colorsys
BK = os.path.join(F4, '../book-tracker'); COV = lambda n: f'{BK}/covers/{n:02d}.png'; BOOKS = json.load(open(BK + '/books.json')); INKB, CREAMB, GOLDB, RASP, ROSEB = '#4A1732', '#FFF1DC', '#F4B94A', '#A3325F', '#C2456F'
GCOL = {'Romance': '#EBA0B3', 'Romantasy': '#CDB6EA', 'Fantasy': '#A9CDE4', 'Mystery': '#A5DBC4', 'Thriller': '#F4CB86', 'Horror': '#F6B49A', 'Gothic': '#B79BDC', 'Classic': '#F5C1CE', 'Literary Fiction': '#EBA0B3', 'Historical Fiction': '#CDB6EA', 'Adventure': '#A9CDE4', 'Sci-Fi': '#A5DBC4', 'Contemporary': '#F4CB86', 'Young Adult': '#F6B49A', "Children's": '#B79BDC', 'Cozy': '#F5C1CE', 'Non-fiction': '#EBA0B3', 'Memoir': '#CDB6EA', 'Poetry': '#A9CDE4', 'Graphic Novel': '#A5DBC4'}
def lum(c): r, g, b = (int(c[i:i + 2], 16) / 255 for i in (1, 3, 5)); return .3 * r + .59 * g + .11 * b
_cc = {}
def ccol(n):
    """The colour of a cover, taken from its left edge."""
    if n not in _cc: im = np.array(_I.open(COV(n)).convert('RGB').resize((48, 72)))[8:64, 2:5].reshape(-1, 3); _cc[n] = '#%02X%02X%02X' % tuple(int(v) for v in np.median(im, 0))
    return _cc[n]
WOOD = '#C98950'
def woodm(c=WOOD, k=1.0, name='woodg'):
    """Oiled wood: long soft grain."""
    m = mat(name + c, c, .42, coat=.18, bump=(3, .04, .01)); n, l = m.node_tree.nodes, m.node_tree.links
    if 'grain' in n: return m
    tc = n.new('ShaderNodeTexCoord'); mp = n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (.55 * k, 5 * k, 5 * k); w = n.new('ShaderNodeTexNoise'); w.name = 'grain'; w.inputs['Scale'].default_value = 3.2; w.inputs['Detail'].default_value = 8; w.inputs['Distortion'].default_value = .8; r = n.new('ShaderNodeValToRGB')
    r.color_ramp.elements[0].position = .32; r.color_ramp.elements[0].color = rgb(mixc(c, '#3A1608', .34)); r.color_ramp.elements[1].position = .66; r.color_ramp.elements[1].color = rgb(mixc(c, '#FFE3B8', .16)); l.new(tc.outputs['Object'], mp.inputs[0]); l.new(mp.outputs[0], w.inputs['Vector']); l.new(w.outputs['Fac'], r.inputs[0]); l.new(r.outputs[0], n['Principled BSDF'].inputs['Base Color']); return m
def tome(n, loc, h=.8, t=.13, rot=(0, 0, 0), parent=None, sc=None, title=True, w=None, name=None, glow=.16, fs=1):
    """A real hardcover with our own cover picture. loc = middle of the bottom edge; it faces the camera, or shows its spine with rot z = 90."""
    w = w or h * 2 / 3; c = empty(loc, tuple(R(a) for a in rot), parent); q = empty((0, 0, h / 2), (0, 0, 0), c); cc = sc or (ccol(n) if n is not None else '#C2456F'); M = mat('cloth' + cc, cc, .62, bump=(150, .16, .003), sheen=.2, coat=.1); b = .016
    slab('bkf', w, h, .012, -t / 2, -t / 2 + b, M, .004, q); slab('bkb', w, h, .012, t / 2 - b, t / 2, M, .004, q)
    if n is not None: slab('bkp', w - .004, h - .004, .012, -t / 2 - .0012, -t / 2 - .0012, picmat(COV(n), .74, glow, .42, .3), 0, q)
    box('bkpages', (w - .045, t - 2 * b, h - .04), mat('pages', '#FBF1E3', .9, bump=(90, .3, .004)), (.012, 0, 0), .002, parent=q)
    sp = box('spine', (.03, t, h), M, (-w / 2 + .012, 0, 0), .013, parent=q)
    if title and (name or n is not None):
        s = name or BOOKS[n]['title'].split(' (')[0]; fg = '#4A1732' if lum(cc) > .56 else '#FFF1DC'; sz = min(t * .56, .13) * fs
        text(s, 'fr', sz, fg, -w / 2 - .0035, 0 if False else 0, sz * .33, .0012, .0004, .98, rot=(math.pi / 2, math.pi / 2, -math.pi / 2), parent=q, fit=h * .80)
        for z in (-.44, .44): box('band', (.002, t * .98, .008), mat('band' + fg, fg, .4), (-w / 2 - .0036, 0, z * h), 0, parent=q)
    c['w'] = w; return c
def row(items, x, y, z=0, gap=.004, seed=1, lean=0):
    """Books side by side, spines to the front. items: cover number, or (number, height, thickness, colour, name)."""
    rnd = random.Random(seed)
    for it in items:
        n, h, t, c, nm = (tuple(it) + (None,) * 5)[:5] if isinstance(it, (tuple, list)) else (it, None, None, None, None); h = h or rnd.uniform(.60, .76); t = t or rnd.uniform(.10, .15)
        tome(n, (x + t / 2, y + h / 3, z), h, t, (0, 0, 90), sc=c, name=nm); x += t + gap
    return x
def pile(items, x, y, z=0, h=.8, seed=2, turn=0):
    """Books lying in a pile, spines to the front."""
    rnd = random.Random(seed)
    for it in items:
        n, t = it if isinstance(it, tuple) else (it, .13); c = empty((x + rnd.uniform(-.02, .02), y, z + t / 2), (0, 0, R(turn + rnd.uniform(-5, 5)))); g = empty((0, 0, 0), (0, R(-90), 0), c); g2 = empty((0, 0, 0), (0, 0, R(90)), g); tome(n, (0, 0, -h / 2), h, t, (0, 0, 0), g2); z += t + .001
    return z
def case(xs=(-2.62, -1.36, 1.36, 2.62), zs=(1.10,), top=2.16, y=1.3, d=.62, wood=WOOD, back='#6E1F43', tt=.17):
    """The bookcase: sides, shelves, a thick top board and a coloured back."""
    M = woodm(wood); yc = y - d / 2; box('casebk', (xs[-1] - xs[0], .03, top), mat('cb' + back, back, .8, bump=(5, .15, .02)), ((xs[0] + xs[-1]) / 2, y - .02, top / 2), .001)
    for x in xs: box('caseside', (.075, d, top), M, (x, yc, top / 2), .012)
    for z in zs:
        for a, b in ((xs[0], xs[1]), (xs[-2], xs[-1])): box('caseshelf', (b - a - .07, d - .01, .07), M, ((a + b) / 2, yc, z - .035), .01)
    box('casetop', (xs[-1] - xs[0] + .2, d + .07, tt), M, ((xs[0] + xs[-1]) / 2, yc - .02, top + tt / 2), .016); return top + tt
def ledge(z, y=1.3, d=.34, w=4.9, t=.075, wood=WOOD): box('ledge', (w, d, t), woodm(wood), (0, y - d / 2, z - t / 2), .012); box('lip', (w, .03, .05), woodm(wood), (0, y - d + .015, z + .015), .008)
def star3(loc, s, color='#F0B94F', rot=(0, 0, 0), parent=None, half=False, m=None):
    c = empty(loc, tuple(R(a) for a in rot), parent); P = [((s if i % 2 == 0 else s * .48) * math.sin(math.pi * i / 5), (s if i % 2 == 0 else s * .48) * math.cos(math.pi * i / 5)) for i in range(10)]
    if half: P = [p for p in P if p[0] < 1e-6] ; P = [(0, s)] + sorted([p for p in P if abs(p[0]) > 1e-6], key=lambda p: -p[1]) + [(0, -s * .48)]
    plate('star', P, 2 * s, 2 * s, -s * .16, s * .16, m or goldm(color, .25), s * .10, c, 5); return c
def pepper(loc, s=1, rot=(0, 0, 0), color='#E2352B', parent=None):
    """A little chilli for the spice rating."""
    c = empty(loc, tuple(R(a) for a in rot), parent); c.scale = (s,) * 3; P = [Vector((.16 * math.sin(a * 1.5) - .06, 0, .30 - .62 * a)) for a in np.linspace(0, 1, 26)]; rad = [.098 * (min(1, (i / 3.5 + .35)) ** .5) * (1 - (i / 25) ** 2.3) + .004 for i in range(26)]; sweep('pepper', P, rad, mat('pep' + color, color, .16, coat=.9, sss=.08), c)
    sweep('pepcap', [Vector((-.06, 0, .292 + .012 * i)) for i in range(6)], [.092, .088, .07, .045, .026, .02], mat('pepg', '#4E8E3C', .4, coat=.4), c); sweep('pepst', [Vector((-.06 - .05 * (i / 9) ** 2, 0, .34 + .016 * i)) for i in range(10)], [.018] * 9 + [.022], mat('pepg', '#4E8E3C', .4, coat=.4), c); return c
def sweep(name, P, rad, m, parent=None, n=28):
    V, F = [], []
    for i, p in enumerate(P):
        d = (P[min(i + 1, len(P) - 1)] - P[max(i - 1, 0)]).normalized(); a = Vector((0, 1, 0)); b = d.cross(a).normalized()
        for k in range(n): t = 2 * math.pi * k / n; V.append(p + a * rad[i] * math.cos(t) + b * rad[i] * math.sin(t))
    for i in range(len(P) - 1):
        for k in range(n): F.append((i * n + k, i * n + (k + 1) % n, (i + 1) * n + (k + 1) % n, (i + 1) * n + k))
    F += [tuple(range(n)), tuple(range((len(P) - 1) * n, len(P) * n))[::-1]]; me = bpy.data.meshes.new(name); me.from_pydata([tuple(v) for v in V], [], F); me.update(); bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free(); return obj(name, me, m, parent=parent)
def cat3(x, y, z, s=.62, turn=0, c='#EDA05A'):
    """The cat of the shop, asleep."""
    m = mat('fur' + c, c, .85, bump=(46, .35, .006), sheen=.6, sss=.1); g = empty((x, y, z), (0, 0, R(turn))); g.scale = (s,) * 3; npz('cat', m, (0, 0, 0), 1, (0, 0, 0), g); V = np.load(f'{A}/bal/cat.npz')['v']
    def on(u, w): d = V[(abs(V[:, 0] - u) < .035) & (abs(V[:, 2] - w) < .035)]; return float(d[:, 1].min()) if len(d) else -.4
    ink = mat('catink', '#5A2A1C', .5); hx, hz = -.475, .40
    for k in (-1, 1):
        P = [(hx + k * .115 + .058 * math.cos(t), 0, hz + .02 - .036 * math.sin(t)) for t in np.linspace(0, math.pi, 11)]; tube([(p[0], on(p[0], p[2]) - .004, p[2]) for p in P], .0085, ink, g)
        P = [(hx + k * .028 + .028 * math.cos(t), 0, hz - .075 - .022 * math.sin(t)) for t in np.linspace(0, math.pi, 9)]; tube([(p[0], on(p[0], p[2]) - .004, p[2]) for p in P], .006, ink, g)
    ball((hx, on(hx, hz - .055) - .002, hz - .055), .02, mat('catnose', '#E58A93', .4), g, (1.25, .6, .8)); return g
def slips(x, y, z=0, s=1, lid='#E9B44C', n=26, label=None, seed=5, out=()):
    """The TBR jar: folded paper slips in soft colours."""
    g = jar(x, y, z, s, label, 0, lid=lid, lc=INKB); rnd = random.Random(seed); C = ['#F7C6CF', '#D9C8F2', '#BFE3D2', '#FBE3A6', '#BFDDF0', '#FBD0B8', '#FFFFFF']
    for i in range(n): a, r = rnd.uniform(0, 6.28), .19 * math.sqrt(rnd.random()); zz = .07 + .56 * i / n; box('slip', (.17, .07, .022), mat('slip' + C[i % 7], C[i % 7], .8), (r * math.cos(a), r * math.sin(a), zz), .006, (rnd.uniform(-.7, .7), rnd.uniform(-.7, .7), rnd.uniform(0, 6)), g)
    return g
def rasp(edge=None, fl='#8F2A53', **k): std(RASP, WOOD, edge, CREAMB, fl, **{'key': 250, 'sun': 1.3, 'amb': .5, 'tint': (1, .80, .80), 'fill': 130, 'front': 85, **k}); oak()
def blush(edge=None, fl='#F1B7C4', **k): std('#F7CBD4', '#FFF7F1', edge, ROSEB, fl, **k)
def lilac(edge=None, fl='#BBA2E6', **k): std('#CBB6EE', '#FBF7FF', edge, '#6A4BA8', fl, tint=(.93, .88, 1), **k)
def oak():
    for o in col.objects:
        if o.name.startswith('shelf'): o.data.materials.clear(); o.data.materials.append(woodm())
def warm(x=0, y=-1.2, z=2.6, e=60, s=1.6): area((x, y - 2, z + 1.2), (x, .6, 1.3), s, e, (1, .80, .55))
def hb(t, sub=None, on='dark', **k): d = on == 'dark'; head(t, sub, c=CREAMB if d else INKB, sc='#FFC98B' if d else ROSEB, **{'z': 2.76, **k})
def book(name, x, w, turn=0, **k): return lap('B-L-' + name, x, w, turn, **{'body': '#EFD3DB', 'keys': '#FFFFFF', 'back': 1.1, **k})
def tag_(loc, s, w=.36, rot=(0, 0, 0), bg='#FFF6E6', fg=INKB, parent=None): c = empty(loc, tuple(R(a) for a in rot), parent); slab('tag', w, w * .5, .04, 0, .02, mat('tagb' + bg, bg, .6), .004, c); text(s, 'fr', w * .27, fg, 0, -w * .095, -.002, .003, .0008, parent=c, fit=w * .84); return c

def cover_(mood):
    dark = mood == 'eve'
    if dark: rasp('13 TABS  •  REAL COVERS  •  TBR JAR  •  2 THEMES', None); wood, back = WOOD, '#641C3E'
    else: blush('13 TABS  •  REAL COVERS  •  TBR JAR  •  2 THEMES', None); wood, back = '#FFF4EC', '#D9C6F3'
    z = case(wood=wood, back=back, top=2.26, zs=(1.14,)); ink = CREAMB if dark else INKB
    text('Book Tracker', 'fr', .90, ink, 0, z + .07, .86, .05, .008, .97, fit=4.52); text('SPREADSHEET FOR GOOGLE SHEETS & EXCEL', 'nu', .102, CREAMB if dark else ROSEB, 0, z - .127, .632, .003, .001, 1.04, fit=4.0)
    row([9, 6, 12, 20], -2.55, .78, 1.14, seed=4); tome(19, (-1.66, .86, 1.14), .80, .12, (-6, 0, 6)); row([14, 7, 25, 21, 34, 24], 1.42, .78, 1.14, seed=8); tome(33, (2.36, .80, 1.14), .72, .12, (-8, 0, -8))
    if dark: fairy(2.20, .64, 30, sag=.10, swags=5); warm(e=36)
    book('shelves', 0, 2.46, 0)
    tome(18, (-2.13, .50, 0), .88, .15, (-7, 0, 10)); tome(37, (-1.70, .06, 0), .74, .13, (-8, 0, 14)); cup(-1.98, -.56, 0, .66, '#F6B8C6' if dark else '#CDB6EA'); zz = pile([(28, .16), (12, .14)], 1.98, -.22, 0, .98, 3, 3); cat3(1.86, -.26, zz, .70, 6)
@scene
def thumb_a(): cover_('eve')
@scene
def thumb_b(): cover_('day')

@scene
def inside():
    rasp('START HERE, 11 COZY TABS AND A SETUP TAB', None, **{'front': 100}); hb('13 tabs, one cozy library', 'add a book once, every tab fills in', z=2.80); ledge(1.17, d=.6); C = ['#EBA0B3', '#8E3357', '#F4CB86', '#5F4B9C', '#A5DBC4', '#C2456F', '#A9CDE4', '#F6B49A', '#4A2C5E', '#F5C1CE', '#3F6E63', '#CDB6EA', '#F4B94A']
    T_ = ['Start Here', 'Dashboard', 'Library', 'Bookshelves', 'Cover Gallery', 'Book Page', 'Series Tracker', 'TBR & Wishlist', 'Reading Habit', 'Challenge', 'Calendar', 'Year in Books', 'Setup']; t = .325; x = -(13 * (t + .012)) / 2
    for i, n in enumerate(T_): tome(None, (x + t / 2, 1.02, 1.17), .90 + .05 * math.sin(i * 2.1), t, (0, 0, 90), sc=C[i], name=n, fs=1.32); x += t + .012
    for i, n in enumerate(('dash', 'gallery', 'shelves', 'tbr', 'wrapped')): x = (i - 2) * .915; c = empty((x, -.12 - .10 * (i % 2), .37), (R(-7), 0, R((2 - i) * 4))); slab('wb', .95, .645, .035, 0, .035, mat('wbe', '#FFFFFF', .5, coat=.2), .006, c); slab('wf', .91, .607, .025, -.0014, -.0014, picmat(page('B-L-' + n), .6, .42, .45, .08), 0, c)
@scene
def shelves():
    lilac('EVERY SHELF HAS A DROPDOWN: READ, FAVORITES, TBR OR ANY GENRE', None); hb('Your shelves fill themselves', 'spines are coloured by genre', 'day', z=2.80); pop('b-shelf', (0, .55, 1.56), 4.35, (-3, 0, 0), t=.06, pad=.05, edge='#FFFFFF')
    x = -2.36
    for i, n in enumerate([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 14, 15, 16, 17, 18, 19, 20, 'c', 21, 22, 23, 24, 25, 26, 27]):
        if n == 'c': candle(x + .14, .05, .11, .24); x += .29; continue
        t = .155; tome(n, (x + t / 2, .30, 0), .66 + .07 * ((i * 5) % 4) / 3, t, (0, 0, 90), sc=GCOL[BOOKS[n]['genre']], fs=1.1); x += t + .004
@scene
def gallery():
    blush('FILTER BY GENRE, FORMAT OR STARS, AND SORT 6 WAYS', None); hb('Every cover on one page', 'your whole year, face out', 'day', z=2.80); ledge(1.42, d=.30, wood='#D9A06B')
    for i, n in enumerate((24, 25, 23, 20, 27, 22, 21, 18)): tome(n, ((i - 3.5) * .585, 1.10, 1.42), .78, .10, (-7, 0, 0))
    ipad('B-T-gallery', (0, .10, .0), 1.42, 0, 9)
    for n, x, y, r in ((9, -2.05, .35, 14), (31, -1.55, .05, 10), (17, 1.55, .05, -10), (43, 2.05, .35, -14)): tome(n, (x, y, 0), .86, .13, (-7, 0, r))
def barcode(c, w, s='9780141439686'):
    slab('bc', w, w * .62, .02, 0, .004, mat('bcp', '#FFFFFF', .6), .001, c); rnd = random.Random(7); x = -w * .42; blk = mat('bcb', '#241018', .6)
    while x < w * .41: d = rnd.choice((.006, .010, .016)) * w / .5; box('bar', (d, .002, w * .40), blk, (x + d / 2, -.002, w * .055), 0, parent=c); x += d + rnd.choice((.006, .009, .014)) * w / .5
    text(s, 'n7', w * .115, '#241018', 0, -w * .27, -.002, .001, .0003, parent=c, fit=w * .84)
@scene
def isbn():
    rasp('OR PASTE A LINK TO ANY COVER PICTURE YOU LIKE', None); hb('Type the ISBN, get the cover', 'it comes from the free Open Library', z=2.80)
    ledge(.52, d=.9); c = tome(12, (-1.35, .82, .52), 1.50, .20, (-5, 0, 0), title=False); b = empty((-1.35, .60, 1.27), (R(-5), 0, 0)); cc = ccol(12); slab('bback', 1.0, 1.5, .012, -.012, 0, mat('cloth' + cc, cc, .62, bump=(150, .16, .003), sheen=.2, coat=.1), .004, b); q = empty((.10, -.02, -.40), (0, 0, 0), b); barcode(q, .72)
    for i, w in enumerate((.74, .78, .70, .76, .42)): box('ln', (w, .003, .02), mat('lnc', '#E9B3C2', .6), (-.41 + w / 2, -.0135, .52 - i * .085), .001, parent=b)
    arrow((-.60, .30, 1.45), (.46, .30, 1.45), GOLDB, .042, .22); tome(12, (1.25, .75, .52), 1.62, .20, (-5, 0, -10)); pop('b-row', (0, -.35, .27), 4.25, (-8, 0, 0), t=.05, pad=.045, edge='#FFFFFF')
@scene
def bookpage():
    blush('RATING, SPICE, TROPE, DATES, QUOTE AND REVIEW', None); hb('One page for every book', 'pick a title and it opens', 'day', z=2.80); book('book', -.42, 2.72, 0); tome(12, (1.70, .30, 0), 1.42, .20, (-6, 0, -16)); c = empty((1.0, -.72, .36), (R(-9), 0, R(-4))); slab('q', 2.36, .66, .06, 0, .05, mat('qe', '#FFFDFB', .5, coat=.2), .01, c); slab('qs', .05, .46, .02, -.012, .02, mat('qk', ROSEB, .4, coat=.3), .006, empty((-1.04, 0, 0), (0, 0, 0), c)); text('You pierce my soul. I am', 'fr', .155, INKB, .06, .07, -.002, .004, .001, parent=c); text('half agony, half hope.', 'fr', .155, INKB, .06, -.17, -.002, .004, .001, parent=c)
@scene
def dash():
    rasp('21 OF 52 BOOKS: THE EXAMPLE YEAR IN YOUR FILE', None); hb('Your reading at a glance', 'charts and totals draw themselves', z=2.80); book('dash', 0, 2.72, 0)
    for n, x, y, z, w, r in (('b-read', -1.86, -.25, 1.20, .80, 8), ('b-pages', -1.83, -.55, .42, .84, 10), ('b-goal', 1.86, -.25, 1.20, .80, -8), ('b-rating', 1.83, -.55, .42, .84, -10)): pop(n, (x, y, z), w, (-6, 0, r), t=.05, pad=.035, edge='#FFFFFF')
@scene
def tbr():
    lilac('PICK A MOOD AND A PAGE LIMIT, OR LET IT SURPRISE YOU', None); hb("Can't choose? Ask the jar", 'it picks your next read', 'day', z=2.80); slips(-1.45, .15, 0, 1.72, label='TBR', n=34)
    for x, y, z, r, c in ((-.72, -.55, .012, 20, '#F7C6CF'), (-2.2, -.6, .012, -30, '#FBE3A6'), (-.55, -.25, .012, 70, '#BFE3D2')): box('slip', (.30, .12, .02), mat('slip' + c, c, .8), (x, y, z), .006, (0, 0, R(r)))
    tome(38, (.42, .50, 0), 1.60, .20, (-7, 0, 10)); pop('b-next', (1.36, -.45, .44), 1.72, (-7, 0, -6), t=.05, pad=.04, edge='#F4CB86'); arrow((-1.35, -.1, 1.74), (.10, .1, 1.90), ROSEB, .036, .34)
@scene
def series():
    rasp('SEE WHICH BOOKS YOU READ, WHAT IS ON YOUR TBR AND WHAT IS MISSING', None); hb('Always know what is next', 'every series, in order', z=2.80); pop('b-serhead', (0, .62, 1.66), 4.30, (-3, 0, 0), t=.06, pad=.05, edge='#FFFFFF')
    for i, (n, s) in enumerate(((0, 'read'), (1, 'read'), (10, 'read'), (None, 'not added'), (34, 'next up'))):
        x = (i - 2) * .92; k = GOLDB if n == 34 else CREAMB
        if n is not None: tome(n, (x, .10, 0), 1.04 if n == 34 else .94, .15, (-6, 0, 0))
        else: g = mat('ghost', '#F7C6CF', .5); [box('gh', s_, g, p_, .008) for s_, p_ in (((.578, .026, .03), (x, .05, .015)), ((.578, .026, .03), (x, .05, .925)), ((.03, .03, .94), (x - .305, .05, .47)), ((.03, .03, .94), (x + .305, .05, .47)))]; text('?', 'fr', .46, '#F7C6CF', x, .32, .05, .02, .004)
        pill(f'#{[1, 2, 3, 4, 5][i]} {s}', x, .115, -.46, .10, k, INKB, font='nu')
@scene
def ratings():
    blush('GENRE, TROPE, FORMAT AND FAVORITES TOO', None); hb('Half stars and little peppers', 'rate it the way you talk about it', 'day', z=2.80); ledge(1.18, d=.42, wood='#D9A06B')
    for i in range(5): star3((-1.92 + i * .66, .95, 1.55), .33, '#F4B23C', (0, 0, 0), half=i == 4)
    pill('4.5', 1.72, 1.55, .90, .26, '#FFFFFF', INKB, font='fr'); tome(7, (-1.62, .30, 0), 1.02, .15, (-7, 0, 12))
    for i in range(5): pepper((-.52 + i * .47, .10, .47), .92, (0, 8, 0), '#E2352B' if i < 1 else '#F3D6D6')
    pill('spice 1 of 5', .42, .115, -.40, .12, '#C2321F', '#FFFFFF', font='nu'); tome(16, (1.98, .35, 0), .96, .14, (-7, 0, -12))
@scene
def habit():
    lilac('6,989 PAGES ON 236 DAYS: THE EXAMPLE YEAR IN YOUR FILE', None); hb('Colour every reading day', 'type your pages, watch the streak grow', 'day', z=2.80); pop('b-grid', (0, .60, 1.38), 4.05, (-3, 0, 0), t=.06, pad=.06, edge='#FFFFFF')
    for n, x, r in (('b-streak', -1.15, 5), ('b-avg', .10, 0), ('b-days', 1.35, -5)): pop(n, (x, -.45, .31), 1.10, (-9, 0, r), t=.05, pad=.04, edge='#FFFFFF')
    candle(-2.12, -.30, .17, .34, '#FFE9EC')
@scene
def challenge():
    rasp('PROMPTS TICK THEMSELVES WHEN YOU FINISH THE BOOK', None); hb('24 prompts to play with', 'pick a book for each one', z=2.80); pop('b-prompts', (-.60, .40, 1.28), 3.40, (-5, 0, 4), t=.06, pad=.05, edge='#FFFFFF'); zz = pile([(14, .30), (26, .11), (7, .17), (12, .18)], 1.80, .25, 0, 1.02, 6, 6)
    c = empty((1.80, .18, zz + .28), (0, 0, R(-8))); slab('ck', .5, .5, .1, 0, .12, mat('ckb', '#37B884', .25, coat=.7), .03, c); tube([(-.13, -.012, .0), (-.03, -.012, -.11), (.15, -.012, .13)], .034, mat('ckw', '#FFFFFF', .3), c); pop('b-count', (-.85, -.55, .20), 2.5, (-12, 0, 3), t=.05, pad=.055, edge='#F4CB86')
@scene
def calendar():
    blush('STARTS, LIBRARY RETURNS AND NEW RELEASES SHOW UP TOO', None); hb('Your month in covers', 'each book lands on the day you finish it', 'day', z=2.80); ipad('B-T-calendar', (-.78, .30, 0), 2.12, 5, 8)
    box('shelfc', (1.62, .44, .07), woodm('#D9A06B'), (1.50, .55, 1.075), .012)
    for i, (n, d) in enumerate(((23, 6), (24, 10), (25, 13), (26, 15))):
        x, z = 1.13 + (i % 2) * .74, 1.11 if i < 2 else 0; tome(n, (x, .52 if i < 2 else .30, z), .90, .13, (-5, 0, -5)); pill(f'Sep {d}', x - .07, z + .115, .22 if i < 2 else -.02, .098, GOLDB, INKB, font='nu')
@scene
def wrapped():
    rasp('TOP GENRE, TOP TROPE, TOP AUTHOR AND YOUR BUSIEST MONTH', None); hb('Your year, all wrapped up', 'made to screenshot and share', z=2.80)
    for i, n in enumerate(('b-w-read', 'b-w-pages', 'b-w-hours', 'b-w-rating')): pop(n, ((i - 1.5) * 1.16, .55, 1.90), 1.08, (-3, 0, 0), t=.05, pad=.035, edge='#FFFFFF'); pill(('books finished', 'pages turned', 'audiobook hours', 'average rating')[i], (i - 1.5) * 1.16, 1.575, .50, .098, '#FFFFFF', INKB, font='nu')
    for i, (n, t, s) in enumerate(((19, .15, 'favorite'), (14, .36, 'longest'), (26, .07, 'fastest'), (15, .15, 'spiciest'))): x = (i - 1.5) * 1.16; tome(n, (x, .10, 0), 1.18, t, (-6, 0, 16)); pill(s, x + .02, .13, -.55, .135, GOLDB, INKB, font='nu')
@scene
def wishlist():
    lilac('RELEASE DATES COUNT DOWN BY THEMSELVES', None); hb('A wishlist that adds up', 'prices, dates and a total', 'day', z=2.80)
    for i, (n, p, d) in enumerate(((42, '$32.00', '23 days'), (43, '$18.99', '31 days'), (44, '$24.50', '44 days'), (45, '$29.00', '87 days'))): x = (i - 1.5) * 1.16; tome(n, (x, .32, 0), 1.52, .15, (-6, 0, 8)); tag_((x + .33, .10, 1.62), p, .56, (0, 7, 0), GOLDB); pill(d, x + .02, .64, -.02, .115, '#FFFFFF', INKB, font='nu')
    pop('b-total', (0, -.66, .22), 2.2, (-10, 0, 0), t=.05, pad=.05, edge='#FFFFFF')
@scene
def genres():
    blush('ADD YOUR OWN GENRES, TROPES AND FORMATS IN SETUP', None); hb('20 genres, already coloured', 'change any name, make it yours', 'day', z=2.80); ledge(1.17, d=.6, wood='#D9A06B'); K = list(GCOL)
    for i, g in enumerate(K): r = i // 10; tome(None, ((i % 10 - 4.5) * .445, 1.02 if r == 0 else .25, 1.17 if r == 0 else 0), .97 - .05 * ((i * 3) % 4) / 3, .43, (0, 0, 90), sc=GCOL[g], name=g, fs=1.12)
@scene
def themes():
    std('#B9A2E8', '#F9F3FF', 'BOTH THEMES ARE IN YOUR DOWNLOAD', '#5B3FA0', None, tint=(.93, .88, 1)); hb('Blush by day, Night by night', 'the same library in two moods', 'day', z=2.80); book('shelves', -1.22, 2.22, 6); lap('B-L-shelves-n', 1.24, 2.22, -6, body='#6B5490', keys='#3A2E4F', back=1.1); pill('Blush', -1.22, 1.86, .4, .15, ROSEB, '#FFFFFF', font='nu'); pill('Night', 1.24, 1.86, .4, .15, '#2E2342', '#FFFFFF', font='nu')
@scene
def devices():
    rasp('GOOGLE SHEETS, OR EXCEL FOR MICROSOFT 365', None); hb('Laptop, tablet, phone', 'your library goes where you read', z=2.80); book('dash', -.62, 2.60, 4); ipad('B-T-shelves', (1.42, -.05, 0), 1.24, -10, 9); phone('B-P-gallery', (.32, -.66, 0), 1.02, 4, 10); cup(1.95, -.72, 0, .5, '#F6B8C6')
@scene
def files():
    lilac('INSTANT DOWNLOAD  •  NOTHING IS SHIPPED', None); hb('What you download', 'Google Sheets copy links + 4 Excel files', 'day', z=2.80)
    for x, n, nm, bg, r in ((-1.30, 'shelves', 'Blush', ROSEB, 4), (1.30, 'shelves-n', 'Night', '#2E2342', -4)):
        c = empty((x, .45, 1.46), (R(-4), 0, R(r))); slab('wb', 2.16, 1.46, .05, 0, .05, mat('wbe', '#FFFFFF', .5, coat=.2), .008, c); slab('wf', 2.10, 1.40, .035, -.0014, -.0014, picmat(page('B-L-' + n), .6, .42, .45, .08), 0, c)
        pill(nm + '.xlsx  •  example books', x, .52, -.05, .125, bg, '#FFFFFF', font='nu'); pill(nm + '.xlsx  •  blank', x, .24, -.35, .125, bg, '#FFFFFF', font='nu')
    c = empty((0, -.18, .58), (R(-7), 0, 0)); slab('pdf', .90, 1.16, .03, 0, .03, mat('pdfb', '#FFFFFF', .7), .004, c); slab('pdh', .90, .52, .02, -.003, -.001, mat('pdhc', '#F4B94A', .5), 0, empty((0, 0, .32), (0, 0, 0), c)); text('START', 'fr', .19, INKB, 0, .37, -.004, .003, .001, parent=c); text('HERE', 'fr', .19, INKB, 0, .16, -.004, .003, .001, parent=c); text('PDF guide', 'nu', .115, ROSEB, 0, -.09, -.003, .002, .0006, parent=c); text('with your 4', 'n7', .088, '#6B4358', 0, -.25, -.003, .001, .0003, parent=c); text('Google Sheets', 'n7', .088, '#6B4358', 0, -.36, -.003, .001, .0003, parent=c); text('copy links', 'n7', .088, '#6B4358', 0, -.47, -.003, .001, .0003, parent=c)
@scene
def info():
    blush('QUESTIONS? SEND US A MESSAGE, WE ARE HAPPY TO HELP', None); hb('Good to know', None, 'day', z=2.76); c = empty((0, .5, 1.25)); slab('inf', 4.5, 2.44, .1, 0, .05, mat('infb', '#FFFDFB', .6), .01, c)
    L = [('#E05E8A', 'Digital download', ['Nothing is shipped. For personal use.']), ('#F4B94A', 'Covers', ['They load from the free Open Library. Click "Allow access" once.', 'In Excel they need Microsoft 365. No cover there? Paste a link.']), ('#7A5BC0', 'The example books', ['Public-domain classics. We drew the covers. You clear them and add yours.']), ('#37A884', 'How it was made', ['Designed by The QuietWins Studio with the help of AI tools. Every photo', 'and video shows the real spreadsheet with example books.', 'The cozy rooms are 3D renders.'])]; z = 1.01
    for k, t, ls in L:
        ball((-2.0, -.02, z + .035), .075, mat('dot' + k, k, .3, coat=.6), c, (1, .35, 1)); text(t, 'nu', .145, INKB, -1.80, z, -.002, .003, .001, align='LEFT', parent=c); z -= .205
        for l in ls: text(l, 'n7', .112, '#5A3348', -1.80, z, -.002, .001, .0003, align='LEFT', parent=c, fit=3.9 if len(l) > 62 else 0); z -= .168
        z -= .085
