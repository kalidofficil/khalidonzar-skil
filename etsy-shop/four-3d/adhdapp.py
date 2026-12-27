# Every photo of the ADHD Budget Planner App listing: a sunny apricot room, a sage green app, a reward jar, a parking meter for impulse buys and a kitchen timer. Loaded by world.py.
# Every number is on the app's own example screens (Q-P-*, cut q-*).
INKG, SAGE, SAGED, TANG, APR, CRM, BUTT, SOFTG = '#1F3D2F', '#3C6F55', '#24503B', '#E2603A', '#F9B885', '#FFF4E2', '#F6C65B', '#CFE6D6'
def apricot(edge=None, fl='#F4A56C', **k): std(APR, '#FFF6EA', edge, SAGED, fl, **{'tint': (1, .92, .82), 'fill': 140, **k})
def sage(edge=None, fl='#BBDAC6', **k): std('#CBE5D4', '#FCFFFB', edge, SAGED, fl, tint=(.95, 1, .96), **k)
def cream(edge=None, fl='#F6DDB4', **k): std('#FCEBCB', '#FFFBF1', edge, '#B4471F', fl, tint=(1, .96, .88), **k)
def peach(edge=None, fl='#F3B4A0', **k): std('#F9C8B8', '#FFF7F2', edge, '#A53C22', fl, tint=(1, .92, .88), **k)
def deep(edge=None, fl='#285A43', **k): std('#2E684E', '#F4E7CE', edge, SAGED, fl, **{'tint': (.93, 1, .94), 'key': 270, 'amb': .5, 'fill': 140, **k})
def ha(t, sub=None, c=INKG, sc='#C23E1B', **k): head(t, sub, c=c, sc=sc, **{'z': 2.80, **k})
def cell(n, loc, h=1.9, turn=0, lean=7, body='#F3E7D6', **k): return phone('Q-P-' + n, loc, h, turn, lean, **{'body': body, **k})
def leaf3(loc, l, w, rot, c='#5FA56F', parent=None):
    """A thick little leaf, folded along its middle."""
    n, V, F = 14, [], []
    for i in range(n + 1):
        t = i / n; b = w * math.sin(math.pi * t ** .8) ** .9 * (1 - .15 * t)
        for k in range(9): u = k / 4 - 1; V.append((u * b, t * l, .22 * abs(u) * b + .16 * l * math.sin(t * 2.2)))
    for i in range(n):
        for k in range(8): a = i * 9 + k; F.append((a, a + 1, a + 10, a + 9))
    me = bpy.data.meshes.new('leaf3'); me.from_pydata(V, [], F); me.update(); o = obj('leaf3', me, mat('leaf3' + c, c, .42, sss=.2, coat=.3), loc, tuple(R(a) for a in rot), parent=parent); o.modifiers.new('s', 'SOLIDIFY').thickness = .018; o.modifiers.new('u', 'SUBSURF').render_levels = 2; return o
def sprout(x, y, z=0, s=1, pot=TANG, turn=0):
    """The app's own little plant, in a pot."""
    g = empty((x, y, z), (0, 0, R(turn))); g.scale = (s,) * 3; lathe('spot', [(0, 0), (.17, 0), (.185, .02), (.235, .30), (.255, .30), (.262, .32), (.262, .39), (.25, .405), (.225, .405), (.22, .36), (0, .36)], mat('spot' + pot, pot, .5, coat=.35), (0, 0, 0), 72, g); lathe('soil', [(0, .372), (.222, .365)], mat('soil', '#5A3B2B', .95, bump=(40, .8, .02)), (0, 0, 0), 48, g)
    tube([(.0, 0, .36), (.012, 0, .48), (-.005, 0, .60), (.0, 0, .72)], .022, mat('stem3', '#6DAE72', .45, coat=.2), g); leaf3((0, 0, .70), .46, .155, (28, 0, -78), '#5FA56F', g); leaf3((0, 0, .69), .50, .165, (34, 0, 82), '#7BBE7F', g); leaf3((0, 0, .71), .26, .085, (62, 0, 12), '#97D08F', g); return g
def meter(x, y, z=0, s=1, turn=0, t='48', c=TANG):
    """A parking meter for impulse buys."""
    g = empty((x, y, z), (0, 0, R(turn))); g.scale = (s,) * 3; mt = mat('mpole', '#C9CFD4', .3, .8); lathe('mb', [(0, 0), (.22, 0), (.22, .03), (.07, .07), (.045, .10), (.045, .92), (0, .92)], mt, (0, 0, 0), 48, g); M = mat('mbody' + c, c, .32, coat=.7)
    P = [(-.27, -.30), (.27, -.30)] + [(.27 * math.cos(R(a)), .06 + .27 * math.sin(R(a))) for a in range(0, 181, 10)]; h = empty((0, 0, 1.20), (0, 0, 0), g); plate('mh', P, .6, .7, -.13, .13, M, .035, h, 6); lathe('mring', [(.150, 0), (.185, 0), (.185, .03), (.150, .03)], mt, (0, 0, 0), 64, empty((0, -.13, .075), (R(90), 0, 0), h)); lathe('mface', [(0, .012), (.155, .012)], mat('mfc', '#FFFBF0', .5), (0, 0, 0), 64, empty((0, -.13, .075), (R(90), 0, 0), h))
    text(t, 'fr', .165, INKG, 0, .055, -.146, .006, .002, parent=h); text('HOURS', 'nu', .052, TANG, 0, -.012, -.146, .003, .001, 1.05, parent=h); box('slot', (.12, .02, .022), mat('slotm', '#5B2A1A', .5), (0, -.133, -.17), .004, parent=h); box('slp', (.22, .02, .09), mt, (0, -.125, -.17), .015, parent=h); return g
def timer(loc, s=1, t='10:00', c=SAGE, turn=0, u=.9985):
    """A round timer with a ring that runs down."""
    g = empty(loc, (R(-8), 0, R(turn))); g.scale = (s,) * 3; f = empty((0, 0, .52), (R(90), 0, 0), g); lathe('tb', [(0, -.20), (.42, -.20), (.50, -.14), (.52, 0), (.50, .06), (.45, .085), (.43, .06), (0, .06)], mat('tbody' + c, c, .3, coat=.7), (0, 0, 0), 96, f); lathe('tf', [(0, .064), (.435, .064)], mat('tface', '#FFFBF0', .55), (0, 0, 0), 96, f)
    q = empty((0, -.072, .52), (0, 0, 0), g); plate('tr0', arc(0, 359.5, .335, .395, 120), 1, 1, 0, .01, mat('trk0', '#DDE9DC', .5), .002, q); plate('tr1', arc(0, 360 * u, .325, .405, 120), 1, 1, -.022, .01, mat('trk1', TANG, .35, coat=.4), .008, q); text(t, 'fr', .47, INKG, 0, -.080, -.004, .010, .002, parent=q, fit=.96)
    for k in (-1, 1): lathe('tfoot', [(0, 0), (.05, 0), (.06, .02), (.045, .12), (0, .12)], mat('tbody' + c, c, .3, coat=.7), (k * .28, .06, 0), 32, g)
    lathe('tk', [(0, 1.03), (.09, 1.03), (.09, 1.11), (.07, 1.13), (0, 1.13)], mat('tkn', TANG, .35, coat=.6), (0, .07, 0), 40, g); return g
def ring3(loc, R0, r, m1, m2=None, rot=(0, 0, 0), parent=None, bands=4):
    """A thick ring, with bands in a second colour (a lifebuoy)."""
    nu, nv = 96, 28; me = bpy.data.meshes.new('ring3'); V = [((R0 + r * math.cos(b)) * math.sin(a), -r * math.sin(b), (R0 + r * math.cos(b)) * math.cos(a)) for a in [2 * math.pi * i / nu for i in range(nu)] for b in [2 * math.pi * j / nv for j in range(nv)]]; F = [(i * nv + j, i * nv + (j + 1) % nv, ((i + 1) % nu) * nv + (j + 1) % nv, ((i + 1) % nu) * nv + j) for i in range(nu) for j in range(nv)]
    me.from_pydata(V, [], F); me.update(); bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free(); o = obj('ring3', me, m1, loc, tuple(R(a) for a in rot), parent=parent)
    if m2:
        me.materials.append(m2)
        for i, p in enumerate(me.polygons): p.material_index = 1 if ((i // nv) + nu / bands / 4) % (nu / bands) < nu / bands / 2 else 0
    return o
def gift(x, y, z=0, s=1, c='#E7795A', r_='#FFF1D6', turn=12):
    g = empty((x, y, z), (0, 0, R(turn))); g.scale = (s,) * 3; M = mat('gift' + c, c, .5, coat=.3); rb = mat('rib' + r_, r_, .4, coat=.4, sheen=.4); box('gb', (.52, .52, .40), M, (0, 0, .20), .012, parent=g); box('gl', (.57, .57, .10), M, (0, 0, .44), .014, parent=g)
    for d in ((.09, .575, .10), (.575, .09, .10)): box('gr', (d[0], d[1], .104), rb, (0, 0, .441), .012, parent=g)
    for d in ((.09, .525, .40), (.525, .09, .40)): box('gr', (d[0], d[1], .398), rb, (0, 0, .20), .01, parent=g)
    for k in (-1, 1): sweep2([(k * (.02 + .24 * math.sin(math.pi * t)), 0, .50 + .20 * math.sin(math.pi * t * .5) * math.sin(math.pi * min(1, t * 1.0)) ** .5 + .06 * t * (1 - t)) for t in np.linspace(0, 1, 24)], .055, .012, rb, g)
    ball((0, 0, .515), .045, rb, g, (1, 1, .8)); return g
def sweep2(P, w, t, m, parent=None):
    """A flat ribbon along a path in the x-z plane."""
    V, F = [], []; P = [Vector(p) for p in P]
    for p in P: V += [(p.x, -w, p.z), (p.x, w, p.z)]
    for i in range(len(P) - 1): F.append((2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2))
    me = bpy.data.meshes.new('rb'); me.from_pydata(V, [], F); me.update(); o = obj('rb', me, m, parent=parent); o.modifiers.new('s', 'SOLIDIFY').thickness = t; return o
def palm(x, y, z=0, s=1, turn=0):
    g = empty((x, y, z), (0, 0, R(turn))); g.scale = (s,) * 3; ball((0, 0, .0), .34, mat('sand', '#F3D79B', .9, bump=(60, .5, .01)), g, (1.15, .9, .32)); P = [(.02 + .16 * t * t, 0, .05 + .72 * t) for t in np.linspace(0, 1, 12)]; tube(P, .045, mat('ptr', '#A9744B', .7, bump=(24, .6, .02)), g)
    for i in range(7): leaf3((.18, 0, .76), .46, .085, (-6 if i % 2 else 12, 0, i * 51.4), ('#4F9A62', '#6BB377')[i % 2], g)
    for a in (0, 2.1, 4.2): ball((.18 + .05 * math.cos(a), .05 * math.sin(a), .735), .038, mat('coco', '#6B432C', .6), g)
    return g
def coinjar(x, y, z=0, s=1, n=14, label=None, sub=None): return jar(x, y, z, s, label, n, sub, lid=BUTT, lc=INKG)
FOOTA = 'PAY ONCE  •  WORKS OFFLINE  •  NO BANK LOGIN'

def cover_(ink, sub, body='#F3E7D6', page_='home', sealc=TANG):
    text('ADHD Budget', 'fr', .76, ink, 0, 2.56, .95, .045, .007, .97, fit=4.55); text('Planner App', 'fr', .52, sub, -.96, 2.02, .95, .034, .005, .98, fit=2.55)
    cell(page_, (1.06, -.10, 0), 2.24, -8, 7, body); pop('q-hero', (-.90, -.22, .985), 2.36, (-5, 0, 5), t=.07, pad=.045, edge='#FFFFFF'); coinjar(2.02, .22, 0, 1.12, 18); sprout(.34, -.70, 0, .60, turn=20); coin((1.86, -.70, .14), .14, (84, 0, -12)); stack(-1.62, -.78, 3, .13, seed=4); coin((-1.26, -.82, .02), .13, (0, 0, 0)); stack(2.16, -.62, 2, .13, seed=7)
@scene
def thumb_a(): apricot(FOOTA, None); cover_(INKG, '#C2431F'); seal((1.985, -.10, 1.72), .745, 'Free', 'DEMO', TANG, '#FFFFFF', (4, 0, -8))
@scene
def thumb_b(): deep(FOOTA, None); cover_('#FFF1D6', '#F9B36F', '#F3E7D6', 'home'); seal((1.985, -.10, 1.72), .745, 'Free', 'DEMO', TANG, '#FFFFFF', (4, 0, -8))
@scene
def safe():
    apricot('BILLS, SAVINGS AND DEBT ARE ALREADY TAKEN OUT', None); ha('One number you can trust', "what's safe to spend until payday"); cell('how', (-1.35, .05, 0), 2.20, 8); pop('q-hero', (.86, -.10, 1.30), 2.55, (-5, 0, -4), t=.07, pad=.045); sprout(1.98, -.45, 0, .72, turn=-15); stack(.42, -.55, 4, .15, seed=6); stack(.82, -.62, 2, .15, seed=8); coin((1.24, -.66, .15), .15, (84, 0, -12))
@scene
def log():
    sage('AMOUNT, CATEGORY, SAVE. TAP UNDO IF YOU SLIP', None); ha('Log it before you forget', 'and see what is left right away', z=2.82)
    for i, (n, x, y, t, l) in enumerate((('qlempty', -1.5, .0, 6, '1  Tap'), ('ql', 0, -.25, 0, '2  Type'), ('qlsaved', 1.5, .0, -6, '3  Done'))): cell(n, (x, y, 0), 2.02, t, 6); pill(l, x + (-.02 if i else .02), .12, y - .42, .13, (SAGE, TANG, SAGED)[i], '#FFFFFF', font='nu')
    cup(.76, -.45, 0, .5, '#FFFDF6')
TOOLS = [('Safe to spend', '#3C6F55', 'fg'), ('Quick log', '#E2603A', 0), ('Paycheck budget', '#4E7FB5', 0), ('Bill calendar', '#D9962E', 0), ('Subscriptions', '#8A64B8', 0), ('Categories', '#3E9488', 0), ('Savings pots', '#D65C7E', 0), ('Debt payoff', '#7A5A3E', 0), ('Park it, 48 hours', '#E2603A', 0), ('Insights', '#4E7FB5', 0), ('ADHD tax', '#8A64B8', 0), ('Reward jar', '#D9962E', 0), ('Money date', '#D65C7E', 0), ('Bill reminders', '#3C6F55', 0), ('CSV import', '#7A5A3E', 0), ('Focus mode', '#3E9488', 0)]
def icon(k, g):
    """Little 3D signs for the 16 tools."""
    W_ = mat('icw', '#FFFFFF', .4, coat=.3); T = lambda s, z=-.1, h=.30: text(s, 'fr', h, '#FFFFFF', 0, z, -.012, .02, .004, parent=g)
    B = lambda w, h, x=0, z=0, r=.03: slab('ic', w, h, min(r, w * .46, h * .46), -.035, 0, W_, .006, empty((x, -.005, z), (0, 0, 0), g))
    if k == 0: T('$')
    elif k == 1: plate('icp', [(-.03, -.13), (.03, -.13), (.03, -.03), (.13, -.03), (.13, .03), (.03, .03), (.03, .13), (-.03, .13), (-.03, .03), (-.13, .03), (-.13, -.03), (-.03, -.03)], .26, .26, -.035, 0, W_, .008, empty((0, -.005, 0), (0, 0, 0), g))
    elif k == 2: [B(.26, .055, 0, z) for z in (.09, 0)]; B(.15, .055, -.055, -.09)
    elif k == 3: B(.27, .06, 0, .10); [B(.07, .07, x, z, .015) for x in (-.10, 0, .10) for z in (0, -.10)]
    elif k == 4: ring3((0, -.02, 0), .105, .026, W_, parent=g); [plate('icr', [(-.075 * d, .052), (.045 * d, 0), (-.075 * d, -.052)], .12, .1, -.052, -.012, W_, .006, empty((x_, -.005, z_), (0, 0, 0), g)) for x_, z_, d in ((.03, .105, 1), (-.03, -.105, -1))]
    elif k == 5: [B(.11, .11, x, z) for x in (-.07, .07) for z in (-.07, .07)]
    elif k == 6:                                       # a jar with a slot, and a coin on its way in
        B(.24, .17, 0, -.055, .06); B(.17, .05, 0, .045, .02); ring3((0, -.02, .125), .034, .014, W_, parent=g)
    elif k == 7: [B(.065, h, x, -.13 + h / 2, .015) for x, h in ((-.10, .27), (0, .18), (.10, .09))]
    elif k == 8: B(.065, .25, -.06); B(.065, .25, .06)
    elif k == 9: [B(.065, h, x, -.13 + h / 2, .015) for x, h in ((-.10, .10), (0, .17), (.10, .26))]
    elif k == 10: T('%', -.09, .26)
    elif k == 11: B(.19, .20, 0, -.03, .05); B(.14, .045, 0, .10, .02)
    elif k == 12: ring3((0, -.02, 0), .12, .022, W_, parent=g); B(.03, .09, 0, .035, .01); B(.075, .03, .025, 0, .01)
    elif k == 13: ball((0, -.01, .0), .10, W_, g, (1, .4, 1.1)); B(.27, .045, 0, -.085, .02); ball((0, -.01, -.125), .028, W_, g, (1, .5, 1))
    elif k == 14: B(.055, .17, 0, .035); plate('ica', [(-.10, -.03), (.10, -.03), (0, -.14)], .2, .1, -.035, 0, W_, .006, empty((0, -.005, 0), (0, 0, 0), g))
    elif k == 15: ring3((0, -.02, 0), .115, .022, W_, parent=g); ball((0, -.02, 0), .045, W_, g, (1, .5, 1))
@scene
def inside():
    cream('EVERYTHING TALKS TO YOUR ONE NUMBER', None); ha('16 tools, one calm app', None, z=2.82); 
    for i, (n, c, _) in enumerate(TOOLS):
        r, k = divmod(i, 4); x, z = (k - 1.5) * 1.17, 2.20 - r * .60; g = empty((x, .55, z)); slab('app', 1.09, .53, .13, 0, .10, mat('apc', '#FFFFFF', .45, coat=.3), .014, g); q = empty((-.335, -.002, 0), (0, 0, 0), g); slab('ai', .35, .35, .09, -.05, .0, mat('ai' + c, c, .3, coat=.6), .012, q); q2 = empty((0, -.05, 0), (0, 0, 0), q); q2.scale = (.82,) * 3; icon(i, q2)
        w = n.split(' '); L = [n] if len(n) < 9 or len(w) == 1 else ([w[0], ' '.join(w[1:])] if len(w) == 2 else [' '.join(w[:-2]) , ' '.join(w[-2:])]) ; L = [' '.join(w[:2]).rstrip(','), '48 hours'] if '48' in n else (['Safe', 'to spend'] if n == 'Safe to spend' else L)
        for j, s in enumerate(L): text(s, 'nu', .112, INKG, -.12, (-.040 if len(L) == 1 else .028 - j * .138), -.002, .003, .0008, align='LEFT', parent=g, fit=.62)
@scene
def demo():
    apricot('SAMPLE NUMBERS INSIDE. NO SIGN UP, NOTHING TO INSTALL', None); ha('Try it before you buy', 'the free demo address is in the description'); cell('home', (0, -.12, 0), 2.24, 0, 7); seal((-1.56, .1, 1.28), 1.36, 'Free', 'DEMO', TANG, '#FFFFFF', (-4, 0, 8)); sprout(1.62, .0, 0, 1.25, SAGE, -10); coin((-.98, -.66, .15), .15, (84, 0, 14)); stack(-1.45, -.62, 3, .15, seed=3); coin((1.02, -.66, .02), .15)
@scene
def bills():
    sage('TAP TO MARK IT PAID. ADD REMINDERS TO YOUR OWN CALENDAR', None); ha('Bills stop surprising you', 'due dates and paydays in one place'); pop('q-cal', (-1.14, .10, 1.10), 1.80, (-5, 0, 5), t=.06, pad=.04); pop('q-coming', (1.06, -.05, 1.09), 2.14, (-5, 0, -5), t=.06, pad=.04)
@scene
def paychecks():
    cream('WEEKLY, EVERY 2 WEEKS, TWICE A MONTH, MONTHLY OR IRREGULAR', None); ha('See which paycheck pays what', 'no more end-of-month maths', size=.52)
    for i, (n, x, y, t) in enumerate((('q-pay1', -1.52, .10, 6), ('q-pay2', 0, .02, 0), ('q-pay3', 1.52, .10, -6))): pop(n, (x, y, 1.24), 1.40, (-4, 0, t), t=.06, pad=.03, edge=(TANG, BUTT, SAGE)[i])
    for x, n, k in ((-.76, 3, 2), (.76, 5, 9)): stack(x, -.55, n, .15, seed=k)
@scene
def park():
    peach('THE APP ADDS UP WHAT YOU SAVED BY WAITING', None); ha('Park it for 48 hours', 'then ask: do I still want it?'); meter(-1.62, .10, 0, 1.36, 10); pop('q-sneakers', (.62, .20, 1.63), 2.56, (-4, 0, -4), t=.06, pad=.045, edge=BUTT); pop('q-saved', (.50, -.42, .46), 1.52, (-8, 0, -4), t=.05, pad=.04); gift(1.92, -.25, 0, .72, '#6FA88A', '#FFF1D6'); coin((-.92, -.66, .15), .15, (84, 0, 12))
@scene
def reward():
    apricot('NO-SPEND DAYS, PAID BILLS, SMALL SAVINGS: THEY ALL COUNT', None); ha('Small wins fill the jar', 'then you get your treat'); coinjar(-1.15, .10, 0, 2.05, 34, '14 / 20', 'coins'); pop('q-earn', (1.02, .10, 1.13), 1.80, (-5, 0, -6), t=.06, pad=.04); coin((-.05, -.55, .16), .16, (84, 0, 14)); coin((-2.08, -.62, .02), .16); cup(2.10, -.62, 0, .5, SAGE)
@scene
def subs():
    std('#DCCDF2', '#FCF9FF', 'KEEP OR CANCEL, ONE TAP EACH', '#5B3E93', '#CDB9EA', tint=(.96, .93, 1)); ha('$701.64 a year?', 'see what your subscriptions really cost', sc='#7A4FB5'); cell('subs', (-1.35, .0, 0), 2.18, 8); pop('q-subs', (.90, .20, 1.50), 2.50, (-4, 0, -4), t=.07, pad=.045)
    for i, (l, c) in enumerate((('Keep', SAGE), ('Cancel', TANG))): pill(l, .42 + i * .98, .52, -.42, .20, c, '#FFFFFF', font='nu')
@scene
def pots():
    std('#BFE0EC', '#FAFEFF', 'A LITTLE FROM EACH PAYCHECK, WITH A FULL-BY DATE', '#235C74', '#A9D2E2', tint=(.92, .98, 1)); ha('Savings pots for real life', 'calm fund, holidays, beach', sc='#D2502B')
    for n, x, e in (('q-calm', -1.52, '#F0846A'), ('q-holi', 0, '#5E9C74'), ('q-beach', 1.52, '#F0C04F')): pop(n, (x, .62, 1.36), 1.16, (-3, 0, 0), t=.06, pad=.035, edge=e)
    ring3((-1.52, -.42, .335), .25, .085, mat('lbw', '#FFFFFF', .35, coat=.6), mat('lbr', '#E5502F', .35, coat=.6), (-14, 0, 12)); pine(0, -.36, 0, .56, 4); palm(1.44, -.40, 0, .72, -10)
@scene
def debt():
    sage('SNOWBALL OR AVALANCHE, WITH AN EXTRA-PAYMENT SLIDER', None); ha('See your debt-free date', 'and how much sooner it gets'); pop('q-free', (-1.02, .15, 1.20), 1.96, (-5, 0, 5), t=.07, pad=.045); calblock('JAN', '2029', (1.12, .15, 1.50), 1.24, TANG, (-4, 0, -6), INKG); pill('30 months sooner', 1.12, .60, -.10, .155, SAGED, '#FFFFFF', font='nu'); pill('saves $1,238.42', 1.12, .26, -.20, .145, BUTT, INKG, font='nu')
@scene
def tax():
    peach('LATE FEES, IMPULSE REGRETS, FORGOTTEN SUBSCRIPTIONS', None); ha('Name it, then shrink it', 'the ADHD tax: no shame, just data'); pop('q-tax', (-1.05, .20, 1.45), 2.16, (-4, 0, 5), t=.07, pad=.045); pop('q-kind', (1.10, .05, 1.28), 2.12, (-4, 0, -5), t=.06, pad=.04)
    for i, h in enumerate((.62, .42, .24)): box('bar', (.30, .30, h), mat('tb%d' % i, (TANG, '#F08A55', '#F9B885')[i], .35, coat=.5), (-1.62 + i * .42, -.42, h / 2), .03)
    sprout(.98, -.45, 0, .62, SAGE); 
@scene
def date():
    cream('FOUR SMALL STEPS, A TIMER AND ONE WIN TO WRITE DOWN', None); ha('A 10-minute money date', 'once a week, with a cup of something'); timer((-1.18, .15, 0), 1.95, turn=6); pop('q-steps', (1.08, .10, 1.12), 1.50, (-5, 0, -6), t=.06, pad=.04); cup(.02, -.60, 0, .86, SOFTG)
@scene
def cats():
    apricot('GONE OVER? "COVER IT" MOVES MONEY FROM ANOTHER CATEGORY', None); ha('A guide, not a cage', 'limits live inside your one number'); cell('categories', (-1.30, .0, 0), 2.20, 8); pop('q-went', (.92, .15, 1.48), 2.48, (-4, 0, -4), t=.07, pad=.045)
    donut3((1.62, -.42, .36), [137.58, 35, 31.25, 29, 23.40, 26.44], ['#3C6F55', '#D9962E', '#E2603A', '#6E93B8', '#8A64B8', '#9CCBAA'], .16, .34, .14, (-14, 0, -8)); stack(.42, -.56, 4, .14, seed=5); coin((.82, -.62, .14), .14, (84, 0, 10))
@scene
def themes():
    sage('SAGE, PEACH, LAVENDER, MIDNIGHT', None); ha('4 looks, light or dark', 'pick the one you want to open'); 
    for i, (n, b) in enumerate((('home-sage-light', '#DDEBDD'), ('home-peach-light', '#F7C9B4'), ('home-lavender-dark', '#5E4B8C'), ('home-midnight-dark', '#1E3440'))): x = (i - 1.5) * 1.17; cell(n, (x, .1 - .12 * (i % 2), 0), 2.06, (1.5 - i) * 4, 6, b)
@scene
def devices():
    std('#F7D98C', '#FFFBEE', 'IPHONE, IPAD, ANDROID, MAC, WINDOWS, CHROMEBOOK', '#7A4A0B', '#F0CB70', tint=(1, .97, .86)); ha('Opens on what you have', 'add it to your home screen like an app', sc='#C2431F'); lap('Q-L-home', -.55, 2.72, 4, body='#E9E2D2', keys='#FFFFFF', back=1.1); ipad('Q-T-plan', (1.42, -.02, 0), 1.28, -10, 9, body='#EADFCB'); cell('home', (.52, -1.0, 0), 1.10, 4, 8)
def lockbody(): pass
@scene
def private():
    deep('NO ACCOUNT  •  NO ADS  •  NO TRACKING', None); ha('Your money stays yours', 'saved only on your own device', '#FFF1D6', '#F9B36F'); lock3((-1.18, .1, .87), 1.33, BUTT, '#FFF6DE') 
    for i, (a, b_) in enumerate((('Pay once', 'no monthly fee'), ('Works offline', 'after the first open'), ('No bank login', 'type it in or import a CSV'), ('Backup button', 'moves it to a new device'))):
        c = empty((1.02, .1 - i * .02, 1.98 - i * .53), (0, 0, R(-3))); slab('pc', 2.24, .46, .11, 0, .06, mat('pcb', '#FFF8EA', .5, coat=.2), .012, c); q = empty((-.88, -.005, 0), (0, 0, 0), c); slab('tk', .28, .28, .08, -.03, .02, mat('tkg', SAGE, .3, coat=.6), .01, q); tube([(-.06, -.045, -.005), (-.015, -.045, -.055), (.07, -.045, .06)], .017, mat('ckw', '#FFFFFF', .3), q); text(a, 'nu', .150, INKG, -.64, .035, -.002, .004, .001, align='LEFT', parent=c); text(b_, 'n7', .100, '#5B6F60', -.64, -.13, -.002, .002, .0005, align='LEFT', parent=c, fit=1.68)
@scene
def files():
    cream('INSTANT DOWNLOAD  •  FREE UPDATES IN THE SAME LINK', None); ha('What you get', 'ready in about 2 minutes'); L = (('App Link PDF', ['your personal', 'app link']), ('The app', ['phone, tablet', 'and laptop']), ('Offline copy', ['one file for', 'your computer']), ('10-page guide', ['with pictures', 'and answers']))
    for i, (a, ls) in enumerate(L):
        x = (i - 1.5) * 1.17; c = empty((x, .35, 1.42), (R(-4), 0, R((1.5 - i) * 3))); slab('fc', 1.08, 1.50, .10, 0, .05, mat('fcb', '#FFFFFF', .5, coat=.2), .012, c); q = empty((0, -.004, .30), (0, 0, 0), c); k = (TANG, SAGE, '#4E7FB5', '#D9962E')[i]; slab('ft', .92, .70, .08, -.03, .0, mat('ftc' + k, k, .35, coat=.5), .012, q); q2 = empty((0, -.03, 0), (0, 0, 0), q); W_ = mat('icw', '#FFFFFF', .4, coat=.3)
        if i == 0: [slab('ln', w, .05, .02, -.03, 0, W_, .005, empty((-.18 + w / 2 - .12, 0, .16 - j * .11), (0, 0, 0), q2)) for j, w in enumerate((.60, .48, .54, .30))]
        elif i == 1: slab('ph', .26, .50, .05, -.04, 0, W_, .008, q2); slab('phs', .21, .40, .03, -.043, -.039, mat('phs', '#CFE6D6', .4), 0, q2); text('$', 'fr', .2, SAGED, 0, -.06, -.045, .006, .002, parent=q2)
        elif i == 2: slab('lp', .54, .34, .03, -.04, 0, W_, .008, empty((0, 0, .05), (0, 0, 0), q2)); slab('lb', .70, .06, .025, -.07, 0, W_, .008, empty((0, 0, -.17), (0, 0, 0), q2))
        else: [slab('bk', .27, .42, .02, -.035, 0, W_, .006, empty((s * .15, 0, 0), (0, 0, R(s * 8)), q2)) for s in (-1, 1)]
        text(a, 'nu', .135, INKG, 0, -.24, -.002, .004, .001, parent=c, fit=.98)
        for j, s in enumerate(ls): text(s, 'n7', .105, '#5B6F60', 0, -.42 - j * .15, -.002, .002, .0005, parent=c)
    for i, s in enumerate(('1  open the link', '2  answer 5 quick questions', '3  see your number')): pill(s, (-1.62, .0, 1.62)[i], .20, -.45, .118, (TANG, SAGE, SAGED)[i], '#FFFFFF', font='nu')
@scene
def info():
    sage('QUESTIONS? SEND US A MESSAGE, WE ARE HAPPY TO HELP', None); ha('Good to know', None, z=2.78); c = empty((0, .5, 1.25)); slab('inf', 4.5, 2.44, .1, 0, .05, mat('infb', '#FFFDFB', .6), .01, c)
    L = [(TANG, 'Digital download', ['Nothing is shipped. Please download on the Etsy website, not in the Etsy app.']), (BUTT, 'Each device keeps its own numbers', ['The backup button moves them from one device to another.']), ('#8A64B8', 'A budgeting tool, not financial advice', ['For personal use. 20 currencies. iPhone, Android, Mac, Windows, Chromebook.']), (SAGE, 'How it was made', ['Designed by The QuietWins Studio with the help of AI tools. Every photo', 'and video shows the real app with example numbers.', 'The sunny rooms are 3D renders.'])]; z = .98
    for k, t, ls in L:
        ball((-2.0, -.02, z + .035), .075, mat('dot' + k, k, .3, coat=.6), c, (1, .35, 1)); text(t, 'nu', .145, INKG, -1.80, z, -.002, .003, .001, align='LEFT', parent=c); z -= .205
        for l in ls: text(l, 'n7', .112, '#48604F', -1.80, z, -.002, .001, .0003, align='LEFT', parent=c, fit=3.9 if len(l) > 62 else 0); z -= .168
        z -= .105
