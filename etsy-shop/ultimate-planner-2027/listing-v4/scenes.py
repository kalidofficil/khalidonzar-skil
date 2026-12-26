# Every scene of the listing. Loaded by world.py.
SCENES = {}
def scene(f): SCENES[f.__name__] = f; return f
NAVY, PURPLE, PINK, BLUE, GOLD = '#26315A', '#6A4FB3', '#C4567B', '#3F76B4', '#A87726'

DEEP = '#3F2A8C'

def star_pts(r, k=.5, n=5):
    return [((r if i % 2 == 0 else r * k) * math.sin(math.pi * i / n), (r if i % 2 == 0 else r * k) * math.cos(math.pi * i / n)) for i in range(2 * n)]
def star(x, y, z, r, color='#F4CF86', rot=0, string=True, metal=.9, glow=.1, k=.5):
    c = empty((x, y, z), (0, R(rot), 0)); plate('star', star_pts(r, k), 2 * r, 2 * r, -r * .16, r * .16, mat('star' + color, color, .3, metal, glow=glow), r * .13, c)
    if string: lathe('thread', [(.0035, 0), (.0035, 4)], mat('thread', '#D9CFF0', .8), (x, y, z + r * .92), 6)
def moonlamp(x, y, r, z=0, color='#FFE3AE', power=9):
    m = mat('moon', color, .8, glow=1.25); n, l = m.node_tree.nodes, m.node_tree.links; b = n['Principled BSDF']; tc = n.new('ShaderNodeTexCoord'); t = n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = 5; t.inputs['Detail'].default_value = 7; rp = n.new('ShaderNodeValToRGB')
    rp.color_ramp.elements[0].position = .38; rp.color_ramp.elements[0].color = rgb('#E3AE67'); rp.color_ramp.elements[1].position = .6; rp.color_ramp.elements[1].color = rgb('#FFEFC9'); l.new(tc.outputs['Object'], t.inputs['Vector']); l.new(t.outputs['Fac'], rp.inputs[0]); l.new(rp.outputs[0], b.inputs['Emission Color'])
    me = bpy.data.meshes.new('moon'); bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=64, v_segments=40, radius=r); bm.to_mesh(me); bm.free(); obj('moon', me, m, (x, y, z + r + .05))
    lathe('foot', [(0, 0), (r * .5, 0), (r * .5, .05), (r * .36, .09), (0, .09)], mat('wood', '#B98A63', .5, bump=(14, .1, .01)), (x, y, z))
    p = bpy.data.lights.new('p', 'POINT'); p.energy = power; p.color = (1, .78, .5); p.shadow_soft_size = r; o = bpy.data.objects.new('p', p); col.objects.link(o); o.location = (x, y - r * 1.25, z + r + .1)

def head(t, sub=None, wy=1.3, c=NAVY, sc=DEEP, size=.6, z=2.76, glow=0, gap=.36, ss=.215):
    y = wy - .02; text(t, 'dm', size, c, 0, z, y, .018, .005, 1.0, fit=4.25, glow=glow)
    if sub: text(sub, 'qs', ss, sc, 0, z - gap, wy - .006, .003, .0015, 1.0, fit=4.3, glow=glow)
def on_screen(c, u, v, y=-.02):
    """Point on a tablet's screen (u, v from its top left corner) in the tablet's own space."""
    W, H = c['wh']; bz = .068; return ((u - .5) * (W - 2 * bz), y, (.5 - v) * (H - 2 * bz))
def tube(pts, r, m, parent=None):
    cu = bpy.data.curves.new('tube', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = 5; cu.use_fill_caps = True; sp = cu.splines.new('POLY'); sp.points.add(len(pts) - 1)
    for p, q in zip(sp.points, pts): p.co = (*q, 1)
    cu.materials.append(m); o = bpy.data.objects.new('tube', cu); col.objects.link(o); o.parent = parent; return o
def arrow(p0, p1, up=.5, out=.5, r=.03, color='#D9487A'):
    p0, p1 = Vector(p0), Vector(p1); m = p0.lerp(p1, .5) + Vector((0, -out, up)); B = lambda t: p0 * (1 - t) ** 2 + m * 2 * t * (1 - t) + p1 * t * t
    M = mat('arr' + color, color, .35, coat=.4); tube([B(i / 40 * .93) for i in range(41)], r, M); d = (B(1) - B(.93)).normalized()
    o = lathe('tip', [(0, 0), (r * 3, 0), (r * 3, .01), (0, r * 6)], M, B(.93), 32); o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = Vector((0, 0, 1)).rotation_difference(d)
def ring(c, u, v, rad, color='#D9487A'):
    x, y, z = on_screen(c, u, v, -.03); tube([(x + rad * 1.25 * math.cos(a / 48 * 2 * math.pi), y, z + rad * math.sin(a / 48 * 2 * math.pi)) for a in range(50)], .013, mat('arr' + color, color, .35, coat=.4), c)
def tape(x, z, y, w=.36, rot=0, color='#B79CE8'):
    c = empty((x, y, z), (0, R(rot), 0)); slab('tape', w, .1, .004, -.002, .002, mat('tape' + color, color, .7), 0, c)
def coins(x, y, n, r=.15, seed=1):
    rnd = random.Random(seed); m = mat('coin', '#F0C15E', .28, 1, glow=.05)
    for i in range(n): lathe('coin', [(0, 0), (r - .008, 0), (r, .008), (r, .034), (r - .008, .042), (r - .03, .042), (r - .034, .036), (0, .036)], m, (x + rnd.uniform(-.012, .012), y + rnd.uniform(-.012, .012), i * .043), 64)
def arch(x, y, w, h, color):
    r = w / 2; pts = [(r, -h / 2), (r, h / 2 - r)] + [(r * math.cos(R(a)), h / 2 - r + r * math.sin(R(a))) for a in range(6, 180, 6)] + [(-r, h / 2 - r), (-r, -h / 2)]
    c = empty((x, y, h / 2)); plate('arch', pts, w, h, 0, .08, mat('arch' + color, color, .85, bump=(5, .15, .02)), .012, c)
FACTS = '775+ LINKED PAGES  •  302 STICKERS  •  DARK MODE'
def std(wall, shelf, edge=None, ecol=DEEP, wy=1.3, **k): room(wall, shelf, wy=wy, sf=.5, sh=.34, edge=edge, esize=.125, ecol=ecol); light(wy, **k); camera(4.95, 1.34)
def night(edge=None, **k): std('#2C3670', '#46518F', edge, '#FFE9BF', key=210, sun=.9, amb=.55, tint=(.72, .74, 1), fill=120, front=80, **k)
CREAM, LILAC = '#FFE3A8', '#E3D6FF'

@scene
def thumb_a():
    std('#C6B4EE', '#F1EBFC', FACTS); y = 1.28
    text('2027', 'dm', 1.16, NAVY, 0, 2.54, y, .024, .007, 1.02); text('Digital Planner', 'dm', .545, DEEP, 0, 2.08, y, .016, .005, 1.0)
    tablet('lilac-P-m202703', (0, -.06, 0), 1.96, 0, 5, glow=.64); tablet('lilac-P-vision', (-1.11, .32, 0), 1.8, 9, 6, '#EBC3D2', glow=.64); tablet('night-P-d20270316', (1.11, .32, 0), 1.8, -9, 6, '#5B6596', glow=.8)
    vase(-2.1, .2, s=1.0, seed=5); sticker(237, (-1.3, -.3, .3), .6, (-6, 0, 12)); sticker(257, (1.32, -.3, .28), .57, (-6, 0, -12)); sticker('florals-01', (2.0, -.1, .41), .82, (-6, 0, -12))

@scene
def thumb_b():
    night(FACTS); y = 1.28
    text('2027', 'dm', 1.16, CREAM, 0, 2.54, y, .024, .007, 1.02, glow=.42); text('Digital Planner', 'dm', .545, LILAC, 0, 2.08, y, .016, .005, 1.0, glow=.4)
    tablet('night-P-m202703', (0, -.06, 0), 1.96, 0, 5, '#6A75AC', glow=.8); tablet('lilac-P-vision', (-1.11, .32, 0), 1.8, 9, 6, '#C9B9EC', glow=.64); tablet('rose-P-home', (1.11, .32, 0), 1.8, -9, 6, '#EBC3D2', glow=.64)
    vase(-2.1, .2, s=1.0, seed=5, color='#E9E1FB'); moonlamp(2.12, .35, .37); sticker(237, (-1.3, -.3, .3), .6, (-6, 0, 12)); sticker(257, (1.32, -.3, .28), .57, (-6, 0, -12))
    for x, z, r, a in ((-1.98, 2.62, .15, 8), (-1.5, 2.95, .09, -10), (1.95, 2.78, .13, -8), (1.52, 2.42, .08, 12), (-1.72, 2.2, .07, 10)): star(x, .5, z, r, rot=a)

@scene
def tap():
    std('#B9D0F2', '#EDF3FD', '26,000+ LINKS IN EVERY PLANNER', BLUE); head('Tap a date, land on its page', 'Months, weeks and days are all linked', sc='#2F5F98')
    a = tablet('lilac-P-m202703', (-1.02, .1, 0), 2.12, 6, 5, glow=.64); b = tablet('lilac-P-d20270316', (1.02, .1, 0), 2.12, -6, 5, '#EBC3D2', glow=.64)
    ring(a, .266, .452, .1); arrow((-1.32, -.16, 1.3), (.42, -.25, 1.5), .62, .35)
    stylus((-.35, -.36, .043), (.95, -.3, .043)); sticker(283, (2.2, .2, .32), .58, (-6, 0, -10)); vase(-2.22, .4, s=.86, seed=9)

@scene
def start_now():
    std('#CDBCF1', '#F1EBFC', '14 MONTHS  •  NOVEMBER 2026 TO DECEMBER 2027'); head('Start today', 'Nov and Dec 2026 are already inside', size=.72)
    tablet('lilac-L-m202612', (0, 0, 0), 2.14, 0, 5, glow=.64); sticker(279, (-1.94, -.2, .5), 1.0, (-6, 0, 10)); sticker(263, (1.93, -.2, .37), .74, (-6, 0, -10)); sticker(283, (1.98, -.1, 1.06), .5, (0, 0, -10))

@scene
def daily():
    std('#F5C3D1', '#FDF0F4', '426 DAILY PAGES', PINK); head('A full page for every day', 'Schedule, to do, water, mood and habits', sc='#A93F64')
    tablet('lilac-L-d20270316', (0, 0, 0), 2.16, 0, 5, '#EBC3D2', glow=.64); sticker(237, (-1.8, -.24, .36), .72, (-6, 0, 12)); sticker(290, (1.84, -.24, .32), .62, (-6, 0, -12)); stylus((-.7, -.38, .043), (.62, -.34, .043)); vase(2.12, .55, s=.95, seed=8)

@scene
def weekly():
    std('#B5CFF0', '#EDF3FD', 'WEEKLY PAGE  •  WEEKLY RESET  •  MEAL PLAN  •  GROCERY LIST', BLUE); head('Your whole week, one look', 'Plus a reset page with your meal plan', sc='#2F5F98')
    tablet('lilac-L-w21', (-.52, -.02, 0), 2.1, 4, 5, '#BFD3EE', glow=.64); tablet('lilac-P-w21r', (1.62, .42, 0), 2.0, -9, 6, glow=.64); sticker(251, (.95, -.34, .28), .54, (-6, 0, -8)); sticker(240, (-1.95, -.28, .34), .66, (-6, 0, 10))

@scene
def monthly():
    room('#CDBCF1', wy=1.3, floor=False); light(1.3); camera(4.95, 1.34); y = 1.27; head('7 pages for every month', None, z=2.86)
    P = [('m202703', 'Calendar'), ('m202703-goals', 'Goals'), ('m202703-habits', 'Habits'), ('m202703-well', 'Wellness'), ('m202703-budget', 'Budget'), ('m202703-mem', 'Memories'), ('m202703-reset', 'Reset')]
    for i, (p, n) in enumerate(P):
        r = i // 4; x = (i % 4 - 1.5) * 1.34 if r == 0 else (i % 4 - 1) * 1.34; z = 1.88 - r * 1.71; a = (-1.6, 1.2, -1, 1.7, 1.4, -1.3, 1.1)[i]
        card('lilac-P-' + p, (x, y - .05, z), 1.5, (-1.5, a, 0), base=.7, glow=.2); tape(x, z + .75, y - .075, .34, a - 3, ('#B79CE8', '#F2A9BE', '#93B7E0', '#E4C07E')[i % 4]); pill(n.upper(), x, z - .76, y - .12, .135, ('#6A4FB3', '#C4567B', '#3F76B4', '#A87726')[i % 4])
    sticker(272, (-2.2, y - .06, -.05), .84, (0, 0, 0)); sticker(283, (2.2, y - .06, -.05), .84, (0, 0, 0))

@scene
def dark():
    night('EVERY PAGE IN MIDNIGHT NAVY'); head('Dark mode included', 'Made for quiet evening planning', c=CREAM, sc=LILAC, glow=.42)
    tablet('night-L-w21', (0, 0, 0), 2.16, 0, 5, '#6A75AC', glow=.85); moonlamp(2.0, .1, .34); candle(-1.9, -.12, .21, .42, '#E9E1FB'); sticker(268, (-1.5, -.34, .28), .54, (-6, 0, 10))
    for x, z, r, a in ((-2.3, 2.5, .13, 8), (2.35, 2.62, .15, -8), (-2.05, 1.95, .08, -10), (2.1, 2.1, .07, 10)): star(x, .5, z, r, rot=a)

@scene
def colours():
    std('#E9E0F8', '#F7F3FD', 'ALL 3 INCLUDED, EVERY PAGE IN EVERY LOOK'); head('3 looks, one download', None, size=.62, z=2.62)
    for x, k, c, b, n, f in ((-1.5, 'lilac-P-home', '#BFA9EC', '#CFC3EA', 'LAVENDER DREAM', '#6A4FB3'), (0, 'rose-P-home', '#F4B6C8', '#EBC3D2', 'BLUSH RIBBON', '#C4567B'), (1.5, 'night-P-home', '#2C3670', '#6A75AC', 'MIDNIGHT NAVY', '#26315A')):
        arch(x, .92, 1.42, 2.44, c); tablet(k, (x, .3, 0), 1.74, 0, 5, b, glow=.8 if 'night' in k else .64); pill(n, x, .16, -.12, .1, f)
    
@scene
def orient():
    std('#CDBCF1', '#F1EBFC', 'ALL VERSIONS ARE INCLUDED'); head('Portrait and landscape', 'Start your week on Monday or Sunday')
    tablet('rose-L-m202703-sun', (-.62, .1, 0), 2.0, 5, 5, '#EBC3D2', glow=.64); tablet('lilac-P-m202703', (1.46, .1, 0), 2.1, -7, 5, glow=.64); pill('SUNDAY START', -.62, .16, -.32, .115, PINK); pill('MONDAY START', 1.46, .16, -.32, .115, PURPLE)

@scene
def stickers():
    room('#DCCFF6', wy=1.3, floor=False); light(1.3); camera(4.95, 1.34); y = 1.2; L = [n for n in range(237, 291) if n not in (245, 250, 270, 277, 278, 287)]; rnd = random.Random(4); rnd.shuffle(L)
    text('302 stickers', 'dm', .84, NAVY, 0, 1.28, 1.28, .024, .007, 1.0, fit=4.2); text('In the planner and as PNG files', 'qs', .23, DEEP, 0, .9, 1.294, .003, .0015, 1.0)
    P = [((i - 3.5) * .74 + (.12 if j % 2 else -.12), 3.02 - j * .72) for j in range(6) for i in range(8)]; P = [(x, z) for x, z in P if not (abs(x) < 2.35 and .6 < z < 2.1)]
    for k, (x, z) in enumerate(P): sticker(L[k % len(L)], (x + rnd.uniform(-.04, .04), y, z + rnd.uniform(-.04, .04)), .78, (0, rnd.uniform(-12, 12), 0))

@scene
def money():
    std('#F2DDAE', '#FDF6E6', 'BUDGET  •  BILLS  •  SAVINGS  •  DEBT  •  NO-SPEND  •  NET WORTH', '#86601C'); head('Know where your money goes', 'A monthly budget plus 8 money pages', sc='#86601C')
    tablet('lilac-L-m202703-budget', (-.5, 0, 0), 2.08, 4, 5, '#E9D5A8', glow=.64); tablet('lilac-P-fin2', (1.6, .42, 0), 1.98, -9, 6, glow=.64); sticker(257, (.98, -.3, .33), .66, (-6, 0, -10)); coins(-1.98, -.1, 6); coins(-1.66, -.26, 3, seed=2); coins(-2.25, .15, 9, seed=3)

@scene
def goals():
    std('#F5C3D1', '#FDF0F4', '6 GOAL PAGES  •  4 QUARTERS  •  27 THINGS FOR 2027  •  YEAR REVIEW', PINK); head('Dream it, then plan it', 'Vision board and goals, side by side', sc='#A93F64')
    tablet('lilac-P-vision', (-.92, .1, 0), 2.14, 6, 5, '#EBC3D2', glow=.64); tablet('lilac-P-goals', (.92, .1, 0), 2.14, -6, 5, glow=.64); vase(-2.15, .2, s=.95, seed=5); sticker(282, (2.12, -.1, .36), .7, (-6, 0, -10)); sticker(285, (0, -.36, .24), .46, (-6, 0, 6))

@scene
def habits():
    std('#CDBCF1', '#F1EBFC', 'HABITS  •  MOOD  •  SLEEP  •  WATER  •  WORKOUTS'); head('Small habits, big year', 'Fill a circle a day, watch the month bloom')
    tablet('lilac-P-m202703-habits', (0, -.06, 0), 2.14, 0, 5, glow=.64); tablet('lilac-P-m202703-well', (-1.52, .4, 0), 1.96, 10, 6, '#BFD3EE', glow=.64); tablet('lilac-P-pixels', (1.52, .4, 0), 1.96, -10, 6, '#EBC3D2', glow=.64); sticker(269, (-.98, -.32, .3), .58, (-6, 0, 8)); sticker(266, (.98, -.32, .29), .56, (-6, 0, -8))

@scene
def life():
    std('#E6C4DC', '#FBF1F7', 'MONEY  •  HOME  •  TRAVEL  •  READING  •  MEALS  •  WELLNESS  •  PROJECTS', '#8A4B75'); head('38 pages for real life', 'Trips, books, workouts, cleaning and more', sc='#8A4B75')
    for x, y, t, h, p in ((-1.95, .62, 12, 1.72, 'wel2'), (1.95, .62, -12, 1.72, 'hom1'), (-1.06, .3, 7, 1.9, 'rea1'), (1.06, .3, -7, 1.9, 'fin2'), (0, -.02, 0, 2.08, 'tra1')): card('lilac-P-' + p, (x, y, h / 2 + .004), h, (-6, 0, t), t=.03, base=.72, glow=.18)
    sticker(274, (-.62, -.34, .27), .52, (-6, 0, 8)); sticker(241, (.66, -.34, .25), .5, (-6, 0, -8))

@scene
def covers():
    room('#E2D7F7', wy=1.3, floor=False); light(1.3); camera(4.95, 1.34); head('18 covers to choose from', None, z=2.86, size=.58)
    C = [page('lilac-P-' + k) for k in ('cover', 'cov2', 'cov3', 'cov4', 'cov5', 'cov6', 'cov7', 'cov8')] + [f'{A}/covers/{k}.jpg' for k in ('Pastel-Bows', 'Blush-Quilted', 'Powder-Blue-Garden', 'Mauve-Marble', 'Navy-Starry-Bows', 'Pearl-Quilted', 'Lilac-Toile', 'Velvet-Night', 'Hydrangea-Garden', 'Lilac-Marble')]
    order = [8, 0, 10, 1, 9, 12, 14, 3, 11, 2, 16, 4, 6, 13, 5, 17, 7, 15]
    for i, k in enumerate(order):
        x = (i % 6 - 2.5) * .87; z = 2.16 - (i // 6) * 1.13; c = card('', (x, .98, z), .96, (0, 0, (-7, 5, -4, 6, -5, 7)[i % 6]), r=.03, t=.1, path=C[k], base=.7, glow=.28)
    for j in range(3): box('sh', (5.6, .5, .05), mat('shelf', '#FBF8FF', .5, coat=.15), (0, 1.05, 2.16 - j * 1.13 - .505), .01)

@scene
def calendar():
    std('#B9D0F2', '#EDF3FD', 'OPENS YOUR CALENDAR APP  •  NOTHING SYNCS BACK', BLUE); head('Add any day to your calendar', 'Opens in Google Calendar or Outlook', sc='#2F5F98')
    c = card('', (-.78, .2, 1.06), 2.08, (-5, 0, 4), ratio=1.249, path=f'{A}/crop-cal.png', r=.07, t=.04, base=.7, glow=.22)
    w, h = 2.08 * 1.249, 2.08; u, v = .7, .592; px, pz = (u - .5) * w, (.5 - v) * h
    tube([(px - .05 + .58 * math.copysign(abs(math.cos(a / 48 * 2 * math.pi)) ** .5, math.cos(a / 48 * 2 * math.pi)), -.02, pz + .1 * math.sin(a / 48 * 2 * math.pi)) for a in range(50)], .012, mat('arr#D9487A', '#D9487A', .35, coat=.4), c)
    pill('+ Google Cal', 1.5, 1.74, .05, .225, '#C4567B', t=.09); pill('+ Outlook', 1.5, 1.2, .05, .225, '#3F76B4', t=.09); arrow((.27, -.04, .98), (.78, -.05, 1.46), .05, .12, .026)
    sticker(249, (1.5, -.12, .45), .9, (-6, 0, -8))

@scene
def steps():
    std('#CDBCF1', '#F1EBFC', 'FOR iPAD AND ANDROID TABLETS'); head('Ready in 3 steps', 'From download to your first page', size=.7)
    G = []
    for i, (n, t, c) in enumerate((('1', 'Download', '#6A4FB3'), ('2', 'Open in your app', '#C4567B'), ('3', 'Tap and write', '#3F76B4'))):
        g = empty(((i - 1) * 1.6, .1, 1.04), (R(-4), 0, R((1 - i) * 4))); slab('b', 1.46, 2.04, .12, 0, .06, mat('board', '#FFFDFA', .6), .014, g); G.append(g)
        q = empty((-.54, -.04, .84), (0, 0, 0), g); slab('n', .4, .4, .199, -.03, .03, mat('num' + c, c, .4, coat=.3), .01, q); text(n, 'dm', .3, '#FFFFFF', 0, -.1, -.032, .003, .001, parent=q); text(t, 'qs', .17, NAVY, 0, -.82, -.004, .004, .001, parent=g, fit=1.3)
    for n, x, z, h in ((251, 0, .06, 1.3), (283, .42, .66, .46)): sticker(n, (x, -.05, z), h, (0, 0, 0), parent=G[0])
    for k, a in enumerate(('GoodNotes', 'Notability', 'Noteshelf', 'Samsung Notes', 'Xodo')): z = .5 - k * .235; o = empty((0.02, -.02, z), (0, 0, 0), G[1]); slab('p', 1.16, .19, .094, -.015, .015, mat('ap' + 'EBE1FA', '#EBE1FA', .5), .006, o); text(a, 'qs', .125, NAVY, 0, -.043, -.018, .002, .0005, parent=o)
    card('lilac-P-d20270316', (.1, -.03, .13), 1.42, (0, 0, 0), r=.03, t=.02, parent=G[2]); sticker(243, (.5, -.09, -.36), .74, (0, 0, 0), parent=G[2])

@scene
def numbers():
    room('#CDBCF1', wy=1.3, floor=False); light(1.3); camera(4.95, 1.34); head('Everything in one planner', None, z=2.84, size=.62); sm = mat('shelf', '#FBF8FF', .5, coat=.15)
    N = [('775+', 'LINKED PAGES', '#6A4FB3', 247), ('426', 'DAILY PAGES', '#C4567B', 237), ('302', 'STICKERS', '#3F76B4', 283), ('38', 'LIFE PAGES', '#A8577F', 266), ('18', 'COVERS', '#A87726', 284), ('12', 'NOTEBOOKS', '#5B459E', 243)]
    for i, (n, t, c, s) in enumerate(N):
        x = (i % 2 - .5) * 2.62; z = 1.63 - (i // 2) * 1.02; o = text(n, 'dm', 1.0, c, x - .22, z, .9, .08, .016, 1.0); bpy.context.view_layer.update(); w = o.dimensions.x
        text(t, 'qs', .17, NAVY, x, z - .185, .69, .003, .001, 1.03); sticker(s, (x - .22 + w / 2 + .42, .76, z + .3), .68, (-5, 0, -8))
    for k in range(3): box('sh', (6.4, .6, .25), sm, (0, 1.0, 1.63 - k * 1.02 - .127), .014)

@scene
def files():
    std('#DCCFF6', '#F7F3FD', '5 INSTANT DOWNLOADS  •  NOTHING IS SHIPPED'); head('What you get', 'All 3 looks are inside every planner file')
    F = [('PORTRAIT', 'Monday start', '#8B78C4', 'lilac-P-home'), ('PORTRAIT', 'Sunday start', '#C8728F', 'rose-P-home'), ('LANDSCAPE', 'Monday start', '#5F8BBD', 'lilac-L-home'), ('LANDSCAPE', 'Sunday start', '#A8698C', 'rose-L-m202703-sun')]
    for i, (a, b, c, p) in enumerate(F):
        x = (i - 1.5) * .99 - .5; g = empty((x, .15, .98), (R(-4), 0, R((1.5 - i) * 3))); slab('b', .92, 1.92, .08, 0, .12, mat('bx' + c, c, .5, coat=.2), .014, g); text(a, 'qs', .115, '#FFFFFF', 0, .7, -.002, .003, .001, 1.02, parent=g, fit=.8); text(b, 'qs', .115, '#FFFFFF', 0, .52, -.002, .003, .001, parent=g, fit=.8)
        L = '-L-' in p; card(p, (0, -.03, -.25), 1.08 if not L else .61, (0, 0, 0), ratio=.75 if not L else 4 / 3, r=.03, t=.02, parent=g)
    g = empty((1.97, .1, .98), (R(-4), 0, R(-8))); slab('b', .94, 1.92, .08, 0, .12, mat('bxs', '#D2A24E', .5, coat=.2), .014, g); text('STICKERS', 'qs', .125, '#FFFFFF', 0, .7, -.002, .003, .001, 1.02, parent=g); text('+ bonus covers', 'qs', .115, '#FFFFFF', 0, .52, -.002, .003, .001, parent=g, fit=.82)
    for n, x, z, h in ((237, -.2, .2, .46), (257, .2, .12, .44), ('florals-01', -.18, -.3, .46), (283, .23, -.26, .42), (282, .06, -.68, .38)): sticker(n, (x, -.03, z), h, (0, 0, 0), t=.03, parent=g)

@scene
def info():
    std('#E9E0F8', '#F7F3FD', 'QUESTIONS? SEND US A MESSAGE, WE ARE HAPPY TO HELP'); head('Good to know', None, size=.66, z=2.66)
    g = empty((0, .3, 1.26), (R(-4), 0, 0)); slab('b', 4.0, 2.5, .14, 0, .06, mat('board', '#FFFDFA', .6), .014, g)
    T = [('Digital download', ['PDF planners and PNG stickers. Nothing is shipped.']), ('You need a PDF note app', ['GoodNotes, Notability, Noteshelf, Samsung Notes, Xodo...']), ('For personal use', ['Use it on your own tablets as often as you like.']), ('How it was made', ['Made by The QuietWins Studio with the help of AI tools for', 'design and production. The photo stickers and the', '10 bonus covers are AI art.'])]
    for i, (a, L) in enumerate(T):
        z = .97 - i * .515; c = ('#6A4FB3', '#C4567B', '#3F76B4', '#A87726')[i]; q = empty((-1.72, -.02, z + .055), (0, 0, 0), g); slab('n', .2, .2, .099, -.02, .02, mat('num' + c, c, .4, coat=.3), .008, q); text(a, 'qs', .18, NAVY, -1.5, z, -.003, .003, .001, parent=g, align='LEFT')
        for j, b in enumerate(L): text(b, 'qs', .125, '#4A5280', -1.5, z - .19 - j * .165, -.003, .002, .0005, parent=g, align='LEFT', fit=3.3)
