# The cabinet of small wins: a big plum display cabinet with six lit rooms, one per product family. Built and lit in Blender Cycles from code. No AI pictures.
#   python world.py <assets> look <view> <out.png> [width] [samples] [json]        1 unit = 10 cm; view = wide or 1..6
# plates.py loads this file too. The basics (materials, laptop, phone, books, piggy bank, light) come from ../../four-3d/world.py.
import sys, os, json
SF = os.path.dirname(os.path.abspath(__file__)); AR = sys.argv[1:]; F4_ = os.path.join(SF, '../../four-3d/world.py')
sys.argv = ['world.py', AR[0], 'books', 'none', 'none'] + (AR[4:] if AR[1] == 'look' else ['800', '16'])
exec(compile(open(F4_).read().replace('os.path.abspath(__file__)', repr(os.path.abspath(F4_)), 1), 'four', 'exec'))
KIT = f'{A}/kit'

# ---------- the cabinet: three columns, two rows ----------
RW, RH, DV, BD, FR, FY, BY = 4.2, 2.5, .20, .32, .30, -.80, 1.15       # room width and height, divider, board, outer frame, front, back wall
CX = lambda c: (c - 1) * (RW + DV)
ORDER = [(0, 0), (1, 0), (2, 0), (2, 1), (1, 1), (0, 1)]                  # the way the coin travels: (column, row), row 0 is the upper one
Z0 = lambda r: BD + (1 - r) * (RH + BD); TOP = 3 * BD + 2 * RH; HALF = 1.5 * RW + DV + FR
ORG = [(CX(c), Z0(r)) for c, r in ORDER]
LACQ, GILT = '#5E2147', '#E9B65C'
COL = [dict(wall='#F2A9BF', side='#EC98B2', floor='#FFF0EE', ink='#5A1F43', edge='ADHD-FRIENDLY & 2027 PLANNERS', head='Pick one thing.'),
       dict(wall='#C3ABEB', side='#B499E2', floor='#F8F3FF', ink='#43256F', edge='VISION PLANNER APP', head='See your year.'),
       dict(wall='#C9794C', side='#B9683D', floor='#F8E9DC', ink='#FFF3E4', edge='PRINTABLE VISION BOARD KIT', head='Cut, pin, dream.'),
       dict(wall='#A5D3B4', side='#90C5A2', floor='#F4FCF2', ink='#1E4A36', edge='BUDGET APPS & SPREADSHEETS', head='Know what’s left.'),
       dict(wall='#F4BF62', side='#EAAF4C', floor='#FFF7E4', ink='#5A1F43', edge='DEBT PAYOFF PLANNERS', head='Shrink the debt.'),
       dict(wall='#8A2F5A', side='#7A264D', floor='#D9A06B', ink='#FFF1DC', edge='READING JOURNALS & BOOK TRACKERS', head='Fill your shelf.')]

def made(fn, off=(0, 0, 0)):
    a = set(col.objects); r = fn(); n = [o for o in col.objects if o not in a]
    for o in n:
        if o.parent is None: o.location = Vector(o.location) + Vector(off)
    bpy.context.view_layer.update(); return r, n
def solid(objs): return [o for o in objs if o.type in ('MESH', 'CURVE', 'FONT')]

def cabinet():
    M = mat('lacq', LACQ, .62, coat=0, bump=(7, .03, .006)); G = goldm(GILT, .22); yc, dp = (FY + BY) / 2 + .05, BY - FY + .1
    box('wall', (40, .1, 24), mat('wall', '#4A1A38', .92, bump=(4, .25, .03)), (0, BY + .30, 3), .001)
    for r in range(3): box('board', (2 * HALF, dp, BD), M, (0, yc, BD / 2 + r * (RH + BD)), .03)
    for x, w in [(-HALF + FR / 2, FR), (HALF - FR / 2, FR)] + [(s * (RW + DV) / 2, DV) for s in (-1, 1)]:
        for r in range(2): box('post', (w, dp, RH + .02), M, (x, yc, BD + r * (RH + BD) + RH / 2), .02)
    box('cap', (2 * HALF + .36, dp + .22, .13), M, (0, yc - .04, TOP + .065), .035); box('plinth', (2 * HALF - .3, dp - .18, .66), mat('plinth', '#4F1A3B', .4, coat=.3), (0, yc + .05, -.33), .03)
    for i, (x, z) in enumerate(ORG):
        k = COL[i]; W = mat(f'w{i}', k['wall'], .88, bump=(9, .12, .01)); Sd = mat(f's{i}', k['side'], .88, bump=(9, .12, .01))
        box('back', (RW, .05, RH), W, (x, BY + .025, z + RH / 2), .001)
        for s in (-1, 1): box('side', (.012, dp - .03, RH), Sd, (x + s * (RW / 2 - .006), yc + .01, z + RH / 2), .001)
        box('ceil', (RW, dp - .03, .012), Sd, (x, yc + .01, z + RH - .006), .001)
        box('floor', (RW, dp - .02, .02), woodm('#C98950') if i == 5 else mat(f'f{i}', k['floor'], .45, coat=.2, bump=(9, .05, .008)), (x, yc + .005, z - .002), .004)
        for a, b, w, h in ((0, .012, RW + .05, .03), (0, RH - .012, RW + .05, .03), (-RW / 2, RH / 2, .03, RH), (RW / 2, RH / 2, .03, RH)): box('gilt', (w, .03, h), G, (x + a, FY - .012, z + b), .008)
        box('valance', (RW, .05, .11), Sd, (x, FY + .10, z + RH - .055), .004)                                # hides the light strip
def decor(i):
    """What is painted or mounted on the back wall of a room."""
    y = BY - .004; k = COL[i]
    if i == 0:
        for x, w, h, c in ((-.42, 2.7, 1.86, '#F7C3D2'), (-.42, 2.3, 1.66, '#FBD8E1')): arch_(x, y - (.012 if w < 2.5 else 0), w, h, c)
    if i == 1:
        for r, c in ((1.74, '#CFBAF1'), (1.44, '#DCCBF7'), (1.14, '#EADFFC')): disc(.26, y - (1.8 - r) * .02, .0, r, c, half=True, up=True)
    if i == 3:
        for r in range(3):
            for q in range(9): disc(-1.92 + q * .48 + (r % 2) * .24, y - .001 * (3 - r), 1.32 - r * .42, .24, ('#B4DCC0', '#BFE3CA', '#CBEAD5')[r], half=True)
    if i == 4:
        for a in range(-80, 81, 20): ray(-.35, y - .004, .1, 1.72, a, '#F8CE80')
        disc(-.35, y - .02, .1, 1.05, '#FBDDA0', half=True, up=True)
def shape(name, pts, y, c, t=.008): return plate(name, pts, 4, 4, y - t, y, mat('dc' + c, c, .88, bump=(9, .12, .01)), .002)
def disc(x, y, z, r, c, half=False, up=False):
    A0, A1 = (0, 180) if up else (180, 360) if half else (0, 360); shape('disc', [(x + r * math.cos(R(a)), z + r * math.sin(R(a))) for a in np.linspace(A0, A1, 60, endpoint=half)], y, c)
def ray(x, y, z, L, a, c): a0, a1 = R(90 - a - 4.5), R(90 - a + 4.5); shape('ray', [(x, z), (x + L * math.cos(a0), z + L * math.sin(a0)), (x + L * math.cos(a1), z + L * math.sin(a1))], y, c)
def arch_(x, y, w, h, c): r = w / 2; shape('arch', [(x + r, 0), (x + r, h - r)] + [(x + r * math.cos(R(a)), h - r + r * math.sin(R(a))) for a in range(6, 180, 6)] + [(x - r, h - r), (x - r, 0)], y, c) if h > r else shape('arch', [(x + r * math.cos(t), h * math.sin(t)) for t in np.linspace(0, math.pi, 50)], y, c)
def words(i):
    k = COL[i]; o = text(k['head'], 'fr', .56, k['ink'], 0, 1.955, BY - .034, .026, .008, .985, fit=3.5 if i == 3 else 3.86, rough=.85, glow=.10 if k['ink'].startswith('#FFF') else 0); o.data.materials[0].node_tree.nodes['Principled BSDF'].inputs['Specular IOR Level'].default_value = .08
    text(k['edge'], 'nu', .150, '#F6C97C', 0, -BD / 2 - .054, FY - .004, .008, .002, 1.05, fit=3.9, glow=.22)

# ---------- the rooms (each around x = 0, floor at z = 0). dev = the thing with the live screen, props = quiet things, mov = things that arrive ----------
SCR = dict(glow=.62, base=.42); BODY = '#EBC9D3'
def tilekey(n): return f'{KIT}/{n}'
def piece(path, x, z, h, rot=0, y=.86, border=.022, t=.016, dy=0):
    """One cut piece of the kit, pinned to the board."""
    im = _I.open(path); r = im.size[0] / im.size[1]; w = h * r; c = empty((x, y - dy, z), (0, R(rot), 0)); slab('piece', w + 2 * border, h + 2 * border, .006, 0, t, mat('pc', '#FFFFFF', .8), .003, c); slab('pic', w, h, .004, -.0014, -.0014, picmat(path, .80, .20, .55), 0, c); return c
def cutout(path, x, z, h, rot=0, y=.84):
    """A die-cut sticker: the picture with its own outline."""
    im = _I.open(path); w = h * im.size[0] / im.size[1]; c = empty((x, y, z), (0, R(rot), 0)); m = picmat(path, .80, .16, .4, .3); n, l = m.node_tree.nodes, m.node_tree.links; t = next(q for q in n if q.type == 'TEX_IMAGE'); l.new(t.outputs['Alpha'], n['Principled BSDF'].inputs['Alpha']); slab('sticker', w, h, .001, 0, 0, m, 0, c); return c
def pin(x, z, y, c): o = ball((x, y, z), .028, mat('pin' + c, c, .2, coat=.8)); return o
PIECES = [('ph/04-4.jpg', -1.44, 1.24, .76, -3), ('c/27-49.png', -1.44, .54, .40, 2), ('ph/06-2.jpg', -.76, 1.10, 1.02, 1.5), ('ph/07-16.jpg', -.76, .34, .40, -2), ('ph/08-9.jpg', .10, 1.40, .52, 2), ('w/debt-free.png', .10, .985, .20, -1.5),
          ('ph/09-5.jpg', -.06, .52, .68, -2), ('ph/07-18.jpg', .52, .36, .34, 3), ('ph/03-4.jpg', .88, 1.23, .80, -2), ('ph/12-8.jpg', 1.48, 1.10, .92, 2), ('w/booked-and-busy.png', 1.36, .47, .22, -2), ('s/caramel-crown.png', .57, .74, .32, 8), ('s/caramel-butterfly.png', -1.10, .60, .30, -10)]
def room1():
    d, dev = made(lambda: ipad_('G-rose-day', (-.44, .02, 0), 1.60, 3, 6)); _, pr = made(lambda: (tablet('lilac-P-d20270316', (1.24, .50, 0), 1.70, -9, 6, '#D9C9F2', **SCR), tulips(-1.76, .66, 0, .74, 4, 6), stylus((.62, -.52, .043), (1.92, -.40, .043), .036)))
    mv = [('tick%d' % j, *made(lambda: tick3((.98 + .34 * j, -.16, .17), .30, ('#C2456F', '#E0457F', '#8E2A5B')[j]))) for j in range(3)]; return d, dev, pr, mv
def ipad_(name, loc, h, turn, lean): bz = .055; W = (h - 2 * bz) * 1366 / 1024 + 2 * bz; return tablet3(name, loc, W, h, bz, .12, .07, turn, lean, BODY, t=.06, **SCR)
def tick3(loc, s, c):
    g = empty(loc, (R(-5), 0, 0)); slab('tk', s, s, s * .26, -.045, .045, mat('tk' + c, c, .25, coat=.6), .016, g); tube([(-.24 * s, -.058, .0), (-.06 * s, -.058, -.19 * s), (.26 * s, -.058, .19 * s)], s * .062, mat('tkw', '#FFFFFF', .3, coat=.4), g); return g
def room2():
    d, dev = made(lambda: lap('L-vision-berry', .26, 2.12, 0, 13, -.74, 1.02, body='#EFD3DB', keys='#FFF8F6', **SCR)); _, pr = made(lambda: cup(1.72, -.36, 0, .62, '#FFF6F1'))
    P = [('travel', 'sunset trip', -1.70, 1.50, .60, -5), ('books', '24 books', -1.14, 1.42, .60, 4), ('home', 'a cozy home', -1.46, .76, .60, 3), ('flowers', 'flowers', 1.74, 1.46, .60, 5), ('camera', 'learn photography', 1.68, .84, .56, -4)]
    mv = [('pola%d' % j, *made(lambda: polaroid(k, (x, BY - .07, z), h, (0, a, 0), cap, '#F2D9E4'))) for j, (k, cap, x, z, h, a) in enumerate(P)]; return d, dev, pr, mv
def room3():
    dz = -.045
    def board():
        slab('bframe', 3.74, 1.70, .06, .0, .07, woodm('#8A5230'), .014, empty((0, .90, .89), (R(0), 0, 0))); slab('bfelt', 3.60, 1.56, .03, -.012, .0, mat('felt', '#F6E4D2', .95, bump=(70, .4, .004), sheen=.3), .004, empty((0, .90, .89)))
    d, dev = made(board); _, pr = made(lambda: (sheets3(.95, -.24), candle(1.86, .28, .13, .24, '#F3E2D4')))
    def one(j, p, x, z, h, a):
        z += dz
        if p.startswith('s/'): return cutout(f'{KIT}/{p}', x, z, h, a)
        lift = .018 if h < .3 else 0; c = piece(f'{KIT}/{p}', x, z, h, a, .884 - lift, .02)
        if not p.startswith('w/'): pin(x, z + h / 2 - .045, .862 - lift, ('#B24B79', '#E9B65C', '#5B0E1F')[j % 3])
        return c
    mv = [('pc%d' % j, *made(lambda: one(j, *q))) for j, q in enumerate(PIECES)]; return d, dev, pr, mv
def sheets3(x, y):
    """A small pile of printed pages from the kit with a pair of gold scissors on top."""
    for j, (p, a) in enumerate((('p/1-13.jpg', 9), ('p/1-25.jpg', -7), ('p/1-5.jpg', 2))):
        c = empty((x, y, .006 + .012 * j), (R(-90), 0, R(a))); slab('sheet', .62, .80, .004, 0, .008, mat('pc', '#FFFFFF', .8), .001, c); slab('sheetp', .60, .78, .003, -.0012, -.0012, picmat(f'{KIT}/{p}', .85, .12, .6), 0, c)
    G = goldm(GILT, .22); z = .062
    for s in (-1, 1):
        tube([(x + s * (.10 + .062 * math.cos(t)), y - .20 + .078 * math.sin(t), z) for t in np.linspace(0, 2 * math.pi, 30)], .017, G)
        b = plate('blade', [(-.026, -.12), (.026, -.12), (.022, .20), (0, .34), (-.018, .20)], .1, .5, -.006, .006, mat('steel', '#D9D4D0', .18, 1), .003, empty((x + s * .012, y - .02, z + .008 * s), (R(-90), 0, R(s * 11))))
    lathe('screw', [(0, .016), (.018, .016), (.018, 0), (0, 0)], G, (x, y - .02, z + .01), 24)
def room4():
    d, dev = made(lambda: phone('A-P-home', (-.80, -.30, 0), 1.70, 9, 7, '#CFE3D4', **SCR)); d2, bk = made(lambda: lap('S-L-dash', .52, 1.92, -5, 13, -.52, 1.02, body='#D8E6DB', keys='#FFFFFF', **SCR)); _, pr = made(lambda: (piggy(1.58, -.32, 0, .60, -24, coin_=False), pilea(-1.72, .62, 0, .86, 4, 15)))
    mv = [('coin0', *made(lambda: coin((1.58 + .015, -.32 + .033, .605), .105, (0, 90, -24), '$')))]; return d, dev + bk, pr, mv
def room5():
    d, dev = made(lambda: lap('D-L-dash', -.46, 2.04, 0, 13, -.74, 1.02, body='#EAD3DB', keys='#FFFFFF', **SCR)); V = [44320, 32445, 18813, 4065]; cols = ('#5B1F42', '#8E2A5B', '#C2456F', '#EB7FA6'); H = 1.22; X = [.96 + .265 * j for j in range(4)]
    def bar(j): h = H * V[j] / V[0]; c = empty((X[j], .30, 0)); box('bar', (.225, .26, h), mat('br' + cols[j], cols[j], .3, coat=.45), (0, 0, h / 2), .022, parent=c); text(('NOW', '2027', '2028', '2029')[j], 'nu', .066, '#5A1F43', 0, .018, -.42, .003, .001, 1.0, parent=c, fit=.22); text(('$44K', '$32K', '$19K', '$4K')[j], 'nu', .088, '#5A1F43', 0, h + .035, -.13, .006, .002, 1.0, parent=c); return c
    mv = [('bar%d' % j, *made(lambda: bar(j))) for j in range(4)] + [('flag', *made(lambda: flag((1.99, .30, 0), 1.60, .72, .40, ('Debt-free', 'Apr 2030'), '#D83F77', side=-1)))]; _, pr = made(lambda: tulips(-1.80, .62, 0, .66, 7, 6, (('#FFF1C9', '#F0A63C'), ('#FFE3E6', '#F0A3BA')), '#FFF6EC')); return d, dev, pr, mv
def room6():
    d, dev = made(lambda: ipad_('shelf-L-', (-.02, .02, 0), 1.60, 0, 6))
    def pr_():
        z = pile([(28, .16), (12, .14)], -1.62, .34, 0, .86, 3, 4); cat3(-1.66, .30, z, .60, 8); fairy(2.485, BY - .1, 26, x0=-2.05, x1=2.05, sag=.055, swags=5); candle(1.32, -.48, .10, .20, '#F6DDD3')
    _, pr = made(pr_); mv = []; x = 1.17
    for j, (n, h) in enumerate(((9, .98), (18, 1.06), (6, .92), (20, 1.02), (14, .95), (7, 1.05))):
        t = .148; mv.append(('book%d' % j, *made(lambda: tome(n, (x + t / 2, .36, 0), h, t, (0, 0, 90), glow=.2)))); x += t + .006
    return d, dev, pr, mv

# ---------- top of the cabinet: the title, plants, a lamp ----------
def tline(parts, z, y, gap, ext, bev):
    obs = [text(t, f, sz, c, 0, z, y, ext, bev, .97, align='LEFT', glow=g) for t, f, sz, c, g in parts]; bpy.context.view_layer.update(); w = sum(o.dimensions.x for o in obs) + gap * (len(obs) - 1); u = -w / 2
    for o in obs: o.location.x = u - min(v[0] for v in o.bound_box); u += o.dimensions.x + gap
    print('title width', round(w, 2)); return obs[0]
ZT = TOP + .13; CR, SC = '#FFF1E6', '#F7A9C6'
COIN = (-1.72, -.50, .20)                                                 # where a room's gold tick stands (its centre), and its radius
def token_():
    r = COIN[2]; pts = [(r * math.cos(2 * math.pi * i / 90), r * math.sin(2 * math.pi * i / 90)) for i in range(90)]; plate('tok', pts, 2 * r, 2 * r, -.036, .036, goldm('#F0B94F'), .012); plate('tokr', [(r * .82 * math.cos(2 * math.pi * i / 90), r * .82 * math.sin(2 * math.pi * i / 90)) for i in range(90)], 2 * r, 2 * r, -.041, -.030, goldm('#F0B94F'), .004)
    tube([(-.42 * r, -.047, .02 * r), (-.12 * r, -.047, -.30 * r), (.45 * r, -.047, .33 * r)], r * .095, mat('tkd', '#5A1F43', .35, coat=.4))
def title1(): return tline([('A', 'fr', 1.36, CR, .16), ('calmer', 'fi', 1.36, SC, .16), ('2027', 'fr', 1.36, CR, .16)], ZT + .03, .1, .34, .09, .014)
def title2(): return tline([('The', 'fr', 1.18, CR, .16), ('QuietWins', 'fi', 1.18, SC, .16), ('Studio', 'fr', 1.18, CR, .16)], ZT + .03, .1, .26, .08, .012)
def base1(): return text('one small win at a time', 'cv', .62, '#FFE2B4', 0, -.46, FY + .13 - .012, .010, .003, 1.0, glow=.20)
def base2(): return text('Pay once.  Download today.  Start small.', 'fr', .40, '#FFE2B4', 0, -.46, FY + .13 - .012, .010, .003, 1.0, glow=.20)
def tops():
    pilea(-5.95, .15, ZT, 1.32, 4, 19, '#F3D9D0'); z = pile([(24, .20), (33, .17)], -4.82, .15, ZT, .92, 5, 5); candle(-4.82, .12, .15, .26, '#F6DDD3', z)
    tulips(5.95, .15, ZT, 1.06, 5, 9, (('#F4B7C6', '#D8527F'), ('#FFE3E6', '#F0A3BA')), '#F0CDC4'); z = pile([(27, .19), (8, .17), (37, .15)], 4.86, .15, ZT, .9, 9, -5); moonlamp_(4.86, .12, z)
def moonlamp_(x, y, z): ball((x, y, z + .27), .25, mat('moonb', '#FFE2B0', .8, glow=.95)); lathe('mfoot', [(0, 0), (.15, 0), (.15, .03), (.10, .06), (0, .06)], goldm(GILT), (x, y, z), 40)

# ---------- light: one group for the evening, one for the title, one per room ----------
GROUPS = ['amb', 'top'] + [f'r{i}' for i in range(1, 7)]
def lgrp(o, g): o.lightgroup = g; return o
def strip(loc, target, sx, sy, e, c, spread=180):
    a = bpy.data.lights.new('st', 'AREA'); a.shape = 'RECTANGLE'; a.size, a.size_y = sx, sy; a.energy = e; a.color = c; a.spread = R(spread); o = bpy.data.objects.new('st', a); col.objects.link(o); o.location = loc; o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); o.visible_camera = False; return o
def lighting():
    vl = S.view_layers[0]
    for g in GROUPS: vl.lightgroups.add(name=g)
    w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; b = w.node_tree.nodes['Background']; b.inputs[0].default_value = (.80, .74, .92, 1); b.inputs[1].default_value = .16; w.lightgroup = 'amb'
    lgrp(area((-7, -13, 9), (-1, 0, 2.5), 5, 520, (1, .93, .95)), 'amb'); lgrp(area((8, -14, 6), (1, 0, 2.5), 6, 330, (.92, .90, 1)), 'amb')
    lgrp(strip((0, -4.2, 9.6), (0, .3, 6.5), 9, .8, 150, (1, .88, .74), 100), 'top')
    lgrp(strip((0, .98, TOP + .22), (0, BY + .30, TOP + 2.4), 11.5, .12, 260, (1, .70, .62)), 'top')                                                                            # a glow on the wall behind the title
    for i, (x, z) in enumerate(ORG):
        g = f'r{i + 1}'; c = (1, .90, .80) if i != 5 else (1, .82, .66)
        lgrp(strip((x, FY + .24, z + RH - .05), (x, .95, z + 1.5), RW * .84, .14, 17, c), g)                                                                                  # the strip behind the valance
        lgrp(strip((x + .8, -7.6, z + 3.0), (x, .1, z + .85), 1.5, 1.2, 58, (1, .95, .91), 36), g); lgrp(strip((x - 1.9, -.55, z + 1.5), (x + .3, .6, z + .7), .5, 1.2, 2.5, (1, .92, .88)), g)

# ---------- cameras: one per room and one for the whole cabinet. Pinhole, a little wider than any shot. ----------
VIEWS = {'wide': dict(x=0, z=3.35, h=3.6, fw=16.6, D=30.0)}
for i, (x, z) in enumerate(ORG): VIEWS[str(i + 1)] = dict(x=x, z=z + 1.10, h=z + 1.55, fw=6.5, D=8.6)          # D = distance to the front of the cabinet (y = FY)
def camera_(v, dof=False):
    k = VIEWS[v]; c = bpy.data.cameras.new('c'); c.sensor_width = 36; c.lens = 36 * k['D'] / k['fw']; c.shift_y = (k['z'] - k['h']) / k['fw']; o = bpy.data.objects.new('c' + v, c); col.objects.link(o); o.location = (k['x'], FY - k['D'], k['h']); o.rotation_euler = (math.pi / 2, 0, 0); c.clip_end = 100; S.camera = o; return o

# ---------- build ----------
def build():
    B = {}; _, B['bg'] = made(cabinet); T = []
    for i, (x, z) in enumerate(ORG):
        _, d = made(lambda: decor(i), (x, 0, z)); _, w = made(lambda: words(i), (x, 0, z)); B['bg'] += d + w; T += w
    B['bg'] = solid(B['bg']); B['rooms'] = []
    for i, fn in enumerate((room1, room2, room3, room4, room5, room6)):
        x, z = ORG[i]; out = {}
        def go(): out['r'] = fn()
        _, al = made(go, (x, 0, z)); d, dev, pr, mv = out['r']; L_ = [o for o in al if o.type == 'LIGHT']
        for o in L_: o.lightgroup = f'r{i + 1}'
        B['rooms'].append(dict(d=d, dev=solid(dev), props=solid(pr), mov=[(n, c, solid(o)) for n, c, o in mv], org=(x, z)))
    B['titles'] = [(n, *(lambda r: (r[0], solid(r[1])))(made(f))) for n, f in (('title1', title1), ('title2', title2), ('base1', base1), ('base2', base2))]
    _, tp = made(tops); [setattr(o, 'lightgroup', 'top') for o in tp if o.type == 'LIGHT']; B['tops'] = solid(tp); lighting()
    for o in B['tops']: o.lightgroup = 'top'
    for i, r in enumerate(B['rooms']):
        for o in r['dev'] + r['props'] + [q for m in r['mov'] for q in m[2]]: o.lightgroup = f'r{i + 1}'
    for o in B['bg']: o.lightgroup = 'amb'
    for i in range(6):
        for o in T[2 * i:2 * i + 2]: o.lightgroup = f'r{i + 1}'
    for n, _, o in B['titles']:
        for q in o: q.lightgroup = 'top'
    return B
if AR[1] == 'look':
    B = build(); W_ = int(AR[4]); OPT = json.loads(AR[6]) if len(AR) > 6 else {}; r = S.render
    for n, _, o in B['titles']:
        for q in o: q.hide_render = n in ('title2', 'base2')
    r.engine = 'CYCLES'; S.cycles.device = 'CPU'; S.cycles.samples = int(AR[5]); S.cycles.use_denoising = True; S.cycles.denoiser = 'OPENIMAGEDENOISE'; S.cycles.max_bounces = 6; S.cycles.use_adaptive_sampling = True; S.cycles.adaptive_threshold = .04; S.cycles.sample_clamp_indirect = 4
    r.resolution_x = W_; r.resolution_y = W_ * 9 // 16; r.image_settings.file_format = 'PNG'; S.view_settings.view_transform = 'Khronos PBR Neutral'; S.view_settings.exposure = OPT.get('exp', 0); r.use_persistent_data = True
    if OPT.get('threads'): r.threads_mode = 'FIXED'; r.threads = OPT['threads']
    import time
    for v in AR[2].split(','): t0 = time.time(); camera_(v); r.filepath = AR[3].replace('%', v); bpy.ops.render.render(write_still=True); print('LOOK', v, round(time.time() - t0), 's', flush=True)
