# Every photo of the Debt Payoff Spreadsheet listing: a bright winter sky where the debt snowball rolls. Loaded by world.py.
# Every number is on the spreadsheet's own example pages.
INKD, PINK, PLUMD, GOLDD, SKYT, SEA = '#45132F', '#EC4585', '#5B1F42', '#F0B94F', '#1F5C86', '#7FC3EA'
SKYS = {'day': [(0, '#DDF1FC'), (.30, '#A9DBF5'), (.62, '#79C3EC'), (1, '#4FA9DF')], 'dusk': [(0, '#FBC3BE'), (.26, '#EC94B4'), (.55, '#9C5FA6'), (.8, '#57377F'), (1, '#33235F')]}
def snowland(front='#CFE9F8', wy=1.35, lumps=1, mood='day', back=True, seed=0):
    """Snow on an ice-blue ledge in front, soft hills behind it, and the sky."""
    f = lambda x, y: -.012 + .010 * fbm(x * 1.3 + seed, y * 1.3) * (1 - sm(-.6, -.86, y)) + lumps * (.34 * sm(1.05, 2.3, y) * (.75 + .6 * fbm(x * .55 + 3 + seed, y * .4)) + .10 * sm(1.9, 3.2, abs(x)) * sm(-.9, .2, y))
    S1 = snowm('#F2F8FF' if mood == 'day' else '#EBD9F0'); field('snow', -5, 5, -.86, 2.5, 320, 110, f, S1); box('ledge', (12, 3.4, .6), mat('ledge' + front, front, .3, coat=.4, bump=(4, .1, .02)), (0, .77, -.33), .03); lip(S1, seed)
    if back:
        hc = '#DCEEFB' if mood == 'day' else '#C79CC9'; g = lambda x, y: .52 + .55 * fbm(x * .42 + 7 + seed, 2) + .10 * fbm(x * 1.5, 4) - .5 * ((y - 3.1) / .9) ** 2; field('hill', -7, 7, 2.3, 4.0, 220, 40, g, snowm(hc, 'hill'))
    box('sky', (30, .05, 14), vgrad('sky' + mood, SKYS[mood], .2, 4.2, 1.0), (0, 6.5, 3), .001)
def lip(m, seed=0, y0=-.86, yf=-1.035, d=.075):
    """The snow that hangs over the front edge."""
    nx = 420; X = np.linspace(-4.2, 4.2, nx); V = []
    for x in X:
        k = d * (1 + .55 * fbm(x * 1.7 + 9 + seed, .3) + .22 * math.sin(x * 5.1 + 2 * fbm(x, 3))); c = -.012 - k * .5
        for a in np.linspace(0, 1, 15): t = math.pi * .5 * a; V.append((x, y0 + (yf - y0) * math.sin(t) ** .9, -.012 - k * .62 * (1 - math.cos(t))))
        for a in np.linspace(.12, 1, 9): t = math.pi * .5 * a; V.append((x, yf + .085 * (1 - math.cos(t)), -.012 - k * .62 - k * .5 * math.sin(t)))
    nv = 24; i = np.arange((nx - 1) * nv).reshape(nx - 1, nv)[:, :-1].ravel(); F = np.stack([i, i + nv, i + nv + 1, i + 1], 1).astype('i4'); me = bpy.data.meshes.new('lip'); me.vertices.add(len(V)); me.vertices.foreach_set('co', np.array(V, 'f4').ravel()); me.loops.add(F.size); me.loops.foreach_set('vertex_index', F[:, ::-1].ravel()); me.polygons.add(len(F)); me.polygons.foreach_set('loop_start', np.arange(0, F.size, 4)); me.update(); obj('lip', me, m)
def sunlight(mood='day'):
    if mood == 'day': area((-4.6, -5.2, 6.2), (0, .3, 1.2), 3.0, 230, (1, .97, .92)); area((5.5, -5.5, 3), (0, 0, 1.2), 5, 110, (.90, .95, 1)); area((0, -8, 5), (0, 0, 1.4), 6, 75); sun_((.55, .62, -.52), 2.2, (1, .95, .87)); world_((.70, .86, 1), .62)
    else: area((-4.6, -5.2, 6.2), (0, .3, 1.2), 3.0, 190, (1, .86, .80)); area((5.5, -5.0, 3), (0, 0, 1.2), 4, 120, (.95, .72, 1)); area((0, -8, 5), (0, 0, 1.4), 6, 70, (1, .9, .95)); area((2.5, 4.5, 3.2), (0, 0, 1), 2.5, 160, (1, .62, .55)); world_((.78, .62, .95), .5)
def sun_(d, e, c, a=2.5): L = bpy.data.lights.new('sun', 'SUN'); L.energy = e; L.angle = R(a); L.color = c; o = bpy.data.objects.new('sun', L); col.objects.link(o); o.rotation_euler = Vector(d).normalized().to_track_quat('-Z', 'Y').to_euler(); return o
def world_(tint, amb): W = bpy.data.worlds.new('w'); S.world = W; W.use_nodes = True; b = W.node_tree.nodes['Background']; b.inputs[0].default_value = (*tint, 1); b.inputs[1].default_value = amb
def clouds(L, **k):
    for kind, x, y, z, s in L: cloud(kind, (x, y, z), s, **k)
CL = [(1, -2.75, 2.6, 2.35, .85), (2, 2.95, 2.4, 2.55, .85), (3, .9, 3.4, 1.62, .8), (2, -1.2, 3.8, 1.55, .9)]
def winter(edge=None, cl=CL, trees=((-2.75, 1.6, .06, .8), (-2.3, 1.95, .16, .6), (2.75, 1.7, .08, .75), (2.35, 2.0, .16, .52)), mood='day', fl=60, front='#CFE9F8', ecol=SKYT, **k):
    snowland(front, mood=mood, **k); sunlight(mood); camera(4.95, 1.27); clouds(cl, **({} if mood == 'day' else {'c': '#FFD9E3', 'glow': .16}))
    for i, (x, y, z, s) in enumerate(trees): pine(x, y, z, s, i + 1, c='#3C7F86' if mood == 'day' else '#5A4A7C', snow='#F6FAFF' if mood == 'day' else '#F3DDEE')
    if edge: text(edge, 'nu', .125, ecol, 0, -.222, -.935, .003, .001, 1.06, fit=3.9)
    if fl: flakes(fl)
def hd(t, sub=None, c=INKD, sc='#A3265A', **k): head(t, sub, c=c, sc=sc, **{'z': 2.78, 'wy': .9, **k})
def book(name, x, w, turn=0, **k): return lap('D-L-' + name, x, w, turn, **{'body': '#EAD3DB', 'keys': '#FFFFFF', 'front': -.80, 'back': 1.25, **k})
def word(s, x, y, z, h, color, gap=.03, m=None, bob=1):
    """A word of foil letters, set by the real width of every letter."""
    W = [float(np.ptp(np.load(f'{A}/bal/{ch}.npz')['v'][:, 0])) * h + gap * h for ch in s]; u = x - sum(W) / 2
    for i, ch in enumerate(s): balloon(ch, (u + W[i] / 2, y, z + bob * (.02, -.018, .012, -.012)[i % 4]), h, color, (4, (-4, 3, -3, 4)[i % 4], (3, -3, 2, -3)[i % 4]), m); u += W[i]
    return sum(W)
DEBTS = [('Phone plan', 450, 'Feb 2027'), ('Store card', 640, 'Apr 2027'), ('Mastercard', 2780, 'Nov 2027'), ('Visa card', 3950, 'Jun 2028'), ('Personal loan', 4300, 'Sep 2028'), ('Car loan', 12400, 'Mar 2029'), ('Student loan', 19800, 'Apr 2030')]

def rolls(L, z=-.03, c=INKD, u=.95):
    """Snowballs with real amounts written on them: (x, y, r, text[, dx, up])."""
    for x, y, r, t, *k in L: snowball(x, y, r, z); dx, up = (k + [0, u])[:2] if k else (0, u); a = math.asin(min(.9, abs(up - 1))); t and flat_on(text(t, 'fr', r * .50, c, (x + dx * r) * (9.02 + y - r * .97) / (9.02 + y), z + r * up, y - r * math.sqrt(max(.2, 1 - (up - 1) ** 2 - dx ** 2)) - .012, .003, .0008, fit=r * 1.40))
DATA = json.load(open(F4 + '/debt-data.json')); GLOW = {'c': '#FFF3E2', 'sc': '#FFD08A', 'glow': .35}
def ledge_(z, y=.95, d=.62, w=6.4, t=.2, m=None): box('shelf', (w, d, t), mat('icesh', '#BFE1F5', .3, coat=.4), (0, y, z - t / 2 - .02), .03); f = lambda x, q: -.004 + .012 * fbm(x * 1.7 + z * 9, q * 2); o = field('shs', -w / 2, w / 2, y - d / 2 + .06, y + d / 2, 200, 20, f, snowm()); o.location.z = z; k = [(x, y - d / 2 + .055) for x in np.linspace(-w / 2, w / 2, 260)]
def lipz(z, y, d=.62, seed=1):
    """A thin snow edge for a shelf at height z."""
    lip(snowm(), seed, y - d / 2 + .07, y - d / 2 - .03, .05); o = col.objects[-1]; o.location.z = z + .01
def mountain(cx=.45, y0=1.75, H=1.86, seed=0):
    f = lambda x, y: sm(.05, .45, y) * (.03 + H * max(0, 1 - ((abs(x - cx) / 2.9) ** 1.25 + (abs(y - y0) / 1.75) ** 1.35)) ** 1.12 + (.20 * (1 - abs(2 * fbm(x * .95 + 4 + seed, y * .95, 1.7, 5))) - .10) * sm(0, .5, 1 - ((abs(x - cx) / 2.9) ** 1.6 + (abs(y - y0) / 1.75) ** 1.6))) - .05
    m = snowm('#F4F9FF', 'mnt', (6, .3, .05)); n, l = m.node_tree.nodes, m.node_tree.links; b = n['Principled BSDF']; g = n.new('ShaderNodeNewGeometry'); sx = n.new('ShaderNodeSeparateXYZ'); r = n.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = .42; r.color_ramp.elements[0].color = rgb('#7FA9CC'); r.color_ramp.elements[1].position = .62; r.color_ramp.elements[1].color = rgb('#F4F9FF'); l.new(g.outputs['Normal'], sx.inputs[0]); l.new(sx.outputs[2], r.inputs[0]); l.new(r.outputs[0], b.inputs['Base Color'])
    field('mount', -3.0, 3.6, .05, 3.2, 330, 170, f, m); return f
def iceb(x, y, w, h, c, d=.5, cap=True, z=-.02): box('ice', (w, d, h), mat('icb' + c, c, .22, coat=.7, sss=.12), (x, y, z + h / 2), .05); cap and [ball((x + w * (i / 6 - .5) * .92, y + .02 * math.sin(i * 2), z + h), .085 + .02 * math.sin(i * 1.7), snowm(), None, (1.25, d / .22, .62)) for i in range(7)]
def ribbon(x, y, z, s, color='#F0B94F'): return star3((x, y, z), s, color)
def star3(loc, s, color='#F0B94F', rot=(0, 0, 0)): c = empty(loc, tuple(R(a) for a in rot)); P = [((s if i % 2 == 0 else s * .46) * math.sin(math.pi * i / 5), (s if i % 2 == 0 else s * .46) * math.cos(math.pi * i / 5)) for i in range(10)]; plate('star', P, 2 * s, 2 * s, -s * .16, s * .16, goldm(color, .25), s * .12, c, 5); return c

@scene
def thumb_a():
    winter('GOOGLE SHEETS & EXCEL  •  SNOWBALL  •  AVALANCHE'); word('DEBT', -1.24, .85, 2.715, .68, PINK); word('FREE', 1.36, .85, 2.715, .68, GOLDD); text('Payoff Spreadsheet', 'fr', .56, INKD, 0, 1.985, .9, .018, .005, .97, fit=4.05)
    book('dash', -.16, 2.46, 0); pop('d-date', (-1.335, -.74, .44), 1.44, (-8, 0, 7), t=.06, pad=.045, edge=PINK); rolls([(1.76, .16, .60, '$19,800', 0, 1.30), (1.16, -.50, .31, '$2,780'), (.80, -.76, .17, '$450')]); flag((1.57, .16, 1.13), .80, .62, .34, ('4 WAYS', 'to pay it off'), PINK, sizes=(1.3, .8), name='ways')
@scene
def thumb_b():
    winter('GOOGLE SHEETS & EXCEL  •  SNOWBALL  •  AVALANCHE', mood='dusk', front='#8E6BB0', ecol='#FFE7C4'); lamp_(); word('DEBT', -1.24, .85, 2.715, .68, PINK, m=shine('#FF5A97')); word('FREE', 1.36, .85, 2.715, .68, GOLDD, m=shine('#FFC456')); text('Payoff Spreadsheet', 'fr', .56, '#FFF3E2', 0, 1.985, .9, .018, .005, .97, fit=4.05, glow=.35)
    book('dash-night', -.16, 2.46, 0, glow=.95, body='#D9BBD6'); pop('d-date-night', (-1.335, -.74, .44), 1.44, (-8, 0, 7), t=.06, pad=.045, edge='#FF9CC0', glow=.8); rolls([(1.76, .16, .60, '$19,800', 0, 1.30), (1.16, -.50, .31, '$2,780'), (.80, -.76, .17, '$450')]); flag((1.57, .16, 1.13), .80, .62, .34, ('4 WAYS', 'to pay it off'), PINK, sizes=(1.3, .8), name='ways')
def shine(c): m = mat('shine' + c, c, .2, .75, coat=.5, glow=.22); return m
def lamp_(): area((0, -4.5, 3.2), (0, .85, 2.7), 3.0, 60, (1, .9, .85))

@scene
def inside():
    box('sky', (30, .05, 14), vgrad('skyday', SKYS['day'], -.6, 3.8, 1.0), (0, 6.5, 3), .001); sunlight(); camera(4.95, 1.27); clouds([(1, -2.75, 2.6, 2.75, .7), (2, 2.95, 2.4, 2.6, .8)]); hd('Everything inside', z=2.80, size=.6)
    N = [('4', 'WAYS TO PAY IT OFF', PINK), ('15', 'DEBTS ON ONE LIST', GOLDD), ('10', 'TABS, ALL CONNECTED', GOLDD), ('30', 'YEARS OF PAYMENTS COVERED', PINK), ('2', 'THEMES: BLUSH AND NIGHT', PINK), ('1', 'TAB TO TYPE IN', GOLDD)]
    for k in range(3): z = 1.70 - k * .99; ledge_(z); lipz(z, .95, seed=k + 2)
    for i, (n, t, c) in enumerate(N):
        x = (i % 2 - .5) * 2.4; z = 1.70 - (i // 2) * .99; w = .56 * len(n); x0 = x - .52
        for k, ch in enumerate(n): balloon(ch, (x0 + (k - (len(n) - 1) / 2) * .55, .80, z + .37), .66, c, (3, (-3, 2, -2)[k], 0))
        text(t, 'nu', .135, INKD, x, z - .178, .605, .003, .001, 1.02, fit=2.2); q = x0 + w / 2 + .58
        if i == 0: signpost((q + .06, .92, z), .78, [('SNOWBALL', '#5B1F42', 1), ('AVALANCHE', '#B04A78', -1), ('CREDIT SCORE', '#CB7391', 1), ('CUSTOM', '#B98847', -1)], w=.74, bh=.15, gap=.02, ts=.082, snow_=False)
        if i == 1: [ball((q - .24 + .30 * (j % 3) + (.15 if j > 2 else 0), .86 + (.1 if j > 2 else 0), z + (.13 if j < 3 else .37)), .145, snowm()) for j in range(5)]; star3((q + .06, .86, z + .62), .13)
        if i == 2: [card('', (q + j * .1 - .06, .98 - j * .12, z + .27 + (2 - j) * .10), .5, (-7, (4, -2, 1)[j], 0), 1306 / 871, .03, .016, page('D-L-' + p), glow=.34, base=.64) for j, p in enumerate(('tracker', 'compare', 'dash'))]
        if i == 3: calblock('YEAR', '30', (q + .02, .84, z + .33), .56, PINK, (-6, 4, -5), INKD)
        if i == 4:
            for j, (h, e) in enumerate((('#FFF4EE', '#EFA9C2'), ('#2A1023', '#D98AAF'))): b = empty((q + (j - .5) * .48 + .04, .85, z + .29), (R(-5), 0, R(-6 + 12 * j))); slab('th', .44, .54, .06, 0, .03, mat('th' + h, h, .5, coat=.2), .008, b); [slab('ln', .30 - .06 * v, .05, .02, -.004, 0, mat('ln' + e, e, .5), 0, b).__setattr__('location', (-.03 * v, 0, .13 - .11 * v)) for v in range(3)]
        if i == 5: b = empty((q + .02, .86, z + .27), (R(-6), 0, R(-5))); slab('cell', .92, .30, .04, 0, .03, mat('cell', '#FBDCE8', .6), .008, b); text('3,950.00', 'n7', .15, INKD, -.02, -.05, -.004, .003, .001, parent=b); slab('cur', .014, .19, .004, -.006, 0, mat('cur', PINK, .5), 0, b).location = (.33, 0, 0)

@scene
def date():
    winter('IT MOVES EACH TIME YOU UPDATE A BALANCE', fl=36); hd('See your debt-free date', 'the first thing you see when you open it')
    book('dash', -.62, 2.7, 2); pop('d-date', (1.34, -.36, 1.38), 1.86, (-5, 0, -9), t=.07, pad=.05, edge=PINK); pop('d-paid', (1.44, -.70, .42), 1.34, (-9, 0, -7), t=.05, pad=.035, edge='#7CC6A6'); flag((-2.05, -.30, -.02), 1.15, .62, .40, ('APR', '2030'), GOLDD, INKD, sizes=(.8, 1.2), name='apr', cap='#FFFFFF')

@scene
def snow():
    winter('SMALLEST BALANCE FIRST, HIGHEST INTEREST FIRST, OR YOUR OWN ORDER', trees=(), fl=30); hd('Small wins first', 'pay the smallest debt, then roll it into the next one')
    X = [-1.98, -1.52, -.98, -.38, .24, .97, 1.80]; Rr = [.155, .175, .24, .275, .285, .43, .53]; Y = [-.55, -.42, -.38, -.28, -.32, .02, .22]; U = [.18, .36, .20, .20, .20, .20, .20]
    for (n, a, d), x, r, y, u in zip(DEBTS, X, Rr, Y, U): snowball(x, y, r, -.03); flat_on(text(f'${a:,}', 'fr', r * .50, INKD, x, r * .93, y - r - .006, .003, .0008, fit=r * 1.42)); q = empty((x, y, 2 * r + u), (R(-4), 0, 0)); tag3(q, n, d, .57 if r < .4 else .80)
    [ball((x, y, .03), .04, snowm()) for x, y in ((-2.0, -.8), (-.86, -.7), (.5, -.62))]
def tag3(q, a, b, w, bg='#FFFFFF', fg=INKD, c=PINK): slab('tg', w, w * .44, .04, 0, .03, mat('tgb' + bg, bg, .5, coat=.25), .008, q); text(a, 'nu', w * .135, c, 0, w * .055, -.003, .002, .0006, 1.0, parent=q, fit=w * .88); text(b, 'fr', w * .175, fg, 0, -w * .15, -.003, .002, .0006, parent=q, fit=w * .86)

@scene
def grows():
    winter('THE MONTHLY BUDGET STAYS THE SAME: $1,285', trees=(), fl=30); hd('Then it speeds up', 'each paid-off debt adds its payment to the next one'); E = DATA['extra']
    for i, (d, v) in enumerate(E): x = -1.98 + i * .66; h = 1.55 * v / 1055; iceb(x, .25, .50, h, mixc('#F9C6D7', PINK, i / 6), .42); snowball(x, .25, .10 + .16 * (v / 1055), h + .05 if False else h + .02); text(f'${v:,.0f}', 'fr', .17 if v < 1000 else .155, '#FFFFFF' if i > 1 else INKD, x, max(.24, h - .30), .035, .003, .001, fit=.42); text(d, 'nu', .092, SKYT, x, -.115 + .0, -.02, .002, .0006, fit=.6) if False else tag(d, x, .12, -.44, .078, '#5B1F42')
    arrow((-1.9, -.1, .98), (1.30, -.1, 1.98), GOLDD, .035, .12)

@scene
def compare():
    winter('SAME DEBTS, SAME $1,285 A MONTH: THE EXAMPLE IN YOUR FILE', trees=(), fl=30); hd('4 ways, side by side', 'pick one from a list, change it any time')
    for i, (x, z, w, y) in enumerate(((-1.24, 1.14, 1.90, -.12), (.46, 1.71, 1.10, .12), (1.68, 1.71, 1.10, .12), (.46, .58, 1.10, -.10), (1.68, .58, 1.10, -.10))): pop(f'd-m{i + 1}', (x, y, z), w, (-4, 0, 5 if i == 0 else -3), t=.06, pad=.035, edge=GOLDD if i == 0 else ('#9DB4C8' if i == 4 else '#FFFFFF')); i in (0, 3, 4) and [box('stk', (.055, .055, z), mat('stk', '#B9845A', .7), (x + sx * w * .33, y + .10, z / 2 - .02), .01) for sx in (-1, 1)]
    star3((-2.16, -.2, 2.10), .17, rot=(0, -12, 8)); snowball(-2.12, -.70, .15, -.02); pine(-2.75, 1.7, .1, .7); pine(2.8, 1.8, .1, .62, 3)

@scene
def minimums():
    winter('TOTAL INTEREST ON THE EXAMPLE DEBTS IN YOUR FILE', trees=(), fl=30); hd('What minimums really cost', 'same debts, with $250 extra a month')
    iceb(-1.02, .3, 1.04, 2.0, '#8FAEC6', .6); iceb(1.02, .3, 1.04, 2.0 * 6045 / 12040, PINK, .6)
    for x, h, a, b, c in ((-1.02, 2.0, '$12,040', 'Minimums only', '#FFFFFF'), (1.02, 1.004, '$6,045', 'Snowball plan', '#FFFFFF')): text(a, 'fr', .27, c, x, h - .31, -.005, .006, .002, fit=.92); text('interest', 'nu', .115, c, x, h - .45, -.005, .003, .001)
    q = empty((-1.02, -.55, .235), (R(-8), 0, R(3))); tag3(q, 'Minimums only', 'Feb 2036', .96, c='#6B8BA4'); q = empty((1.02, -.55, .235), (R(-8), 0, R(-3))); tag3(q, 'Snowball plan', 'Apr 2030', .96); flag((1.24, .30, 1.04), .90, .66, .38, ('5 yrs 10 mo', 'sooner'), GOLDD, INKD, sizes=(.95, 1.0), name='sooner'); stack(0, -.1, 9, .16, -.02, 3); stack(-.22, -.42, 5, .16, -.02, 5); stack(.20, -.46, 3, .16, -.02, 7)

@scene
def types():
    winter('UP TO 15 DEBTS: CARDS, LOANS, BILLS, ANY CURRENCY', fl=30); hd('Type each debt once', 'name, balance, rate, minimum. That is all.')
    book('debts', .30, 2.7, -2); pop('d-debts', (-.62, -.62, .80), 3.0, (-7, 0, 4), t=.06, pad=.045, edge=PINK); pop('d-set', (1.42, -.80, .25), 1.52, (-9, 0, -6), t=.045, pad=.035, edge=GOLDD)

@scene
def cards():
    winter('BALANCE, RATE, PROGRESS AND THE MONTH IT IS GONE', cl=[(1, -2.8, 2.6, 2.75, .6), (2, 2.95, 2.4, 2.6, .7)], trees=(), fl=30); hd('A card for every debt', 'balance, progress and payoff date', z=2.84, gap=.33, size=.52)
    for i, k in enumerate(('phone', 'store', 'master', 'visa', 'personal', 'car', 'student', 'medical')): r, c = divmod(i, 4); pop('d-' + k, ((c - 1.5) * (1.17 - .07 * r), .42 - r * .62, 1.66 - r * .98), 1.09 - .05 * r, (-4 - 3 * r, 0, (1.5 - c) * 3), t=.05, pad=.028, edge=GOLDD if k in ('phone', 'medical') else '#FFFFFF')
    star3((2.10, -.50, 1.12), .17, rot=(0, 10, -8)); star3((-2.20, -.02, 2.18), .15, rot=(0, -12, 8)); [cloud(k, (x, y, z), s) for k, x, y, z, s in ((3, -1.5, .75, .95, .5), (3, 1.3, .8, .98, .5))]

@scene
def month():
    winter('THE EXTRA $250 GOES TO ONE DEBT, THE REST GET THEIR MINIMUM', fl=30); hd('This month: pay these', 'a short list, already in the right order')
    book('cards', .30, 2.66, -2); pop('d-month', (-.40, -.62, .60), 3.5, (-8, 0, 3), t=.055, pad=.045, edge='#5FB594'); pop('d-phone', (1.80, -.30, 1.62), .98, (-4, 0, -10), t=.05, pad=.035, edge=GOLDD); tick(-1.74, 1.52, -.1, .48, '#2F9A74', -6)

@scene
def tracker():
    winter('UP TO 30 YEARS OF MONTHS, ALREADY FILLED IN', fl=30); hd('Tick each month you pay', 'the row turns green, stickers show each debt gone')
    book('tracker-a', -.10, 2.7, 0); pop('d-track', (0, -.70, .42), 4.0, (-9, 0, 0), t=.055, pad=.045, edge='#5FB594'); tick(1.86, 1.55, -.1, .52, '#2F9A74', 7); star3((-1.92, .0, 1.62), .22, rot=(0, -12, 8))

@scene
def extra():
    winter('CHANGE ONE CELL AND THE WHOLE PLAN MOVES', trees=(), fl=30); hd('What if you add $150 more?', '5 months sooner, $899 less interest')
    money('$150', (0, .62, 1.98), .64, GOLDD, .74); 
    for k, (a, b, x, t, e) in enumerate((('d-date', 'd-interest', -1.24, '$250 EXTRA A MONTH', '#C9D6E2'), ('d-date-x', 'd-interest-x', 1.24, '$400 EXTRA A MONTH', PINK))): pop(a, (x, -.05, 1.06), 1.66, (-5, 0, 5 - 10 * k), t=.06, pad=.045, edge=e); pop(b, (x, -.42, .37), 1.36, (-9, 0, 4 - 8 * k), t=.05, pad=.035, edge=e); tag(t, x, 1.52, -.02, .098, ('#6B8BA4', PINK)[k])
    arrow((-.24, -.3, 1.06), (.24, -.3, 1.06), GOLDD, .045, .16)

@scene
def climb():
    snowland(lumps=.3, back=False); sunlight(); camera(4.95, 1.27); clouds([(1, -2.5, 3.6, 2.35, .85), (2, 2.75, 3.6, 2.25, .8), (3, -1.4, 3.9, 1.55, .9)]); f = mountain(); text('25%, HALFWAY, 75%, DEBT-FREE AND YOUR FIRST DEBT GONE', 'nu', .125, SKYT, 0, -.222, -.935, .003, .001, 1.06, fit=3.9); flakes(36); hd('One step at a time', 'milestones light up as you go', z=2.80, size=.54, gap=.33, ss=.27)
    K = [(-1.95, .42), (-1.05, .62), (.05, .70), (-.10, 1.05), (.62, 1.12), (.45, 1.45), (.45, 1.75)]; pts = spline2(K, 14); P = [(x, y - .03, max(f(x + a, y - b) for a in (-.05, 0, .05) for b in (0, .06, .12)) + .03) for x, y in pts]; [ball(p, .030, mat('dot', PINK, .4, coat=.4, glow=.15)) for i, p in enumerate(P) if i % 2 == 0]
    for t, a, c, w in ((.24, '25% done', GOLDD, .62), (.50, 'Halfway', '#C9D6E2', .55), (.72, '75% done', '#C9D6E2', .55), (1.0, 'Debt-free!', PINK, .72)): p = P[min(len(P) - 1, int(t * len(P)))]; flag((p[0], p[1] - .07, p[2] - .06), .62 if t < 1 else .60, w, w * .42, (a,), c, INKD if c != PINK else '#FFFFFF', name=a[:3])
    p = P[int(.28 * len(P))]; pop('d-paid', (-1.42, -.72, .44), 1.42, (-8, 0, 7), t=.06, pad=.045, edge='#5FB594'); snowball(1.30, -.55, .22, -.02); snowball(1.72, -.42, .33, -.02); coin((.92, -.72, .15), .15, (84, 0, 14)); star3((-2.05, -.5, 1.18), .18, rot=(0, -10, 6))
def spline2(K, n): k = [K[0]] + K + [K[-1]]; return [tuple(.5 * (2 * b[c] + (d[c] - a[c]) * t + (2 * a[c] - 5 * b[c] + 4 * d[c] - e[c]) * t * t + (3 * b[c] - a[c] - 3 * d[c] + e[c]) * t ** 3) for c in (0, 1)) for a, b, d, e in zip(k, k[1:], k[2:], k[3:]) for t in [i / n for i in range(n)]] + [K[-1]]

@scene
def slope():
    winter('DEBT LEFT, MONTH BY MONTH: THE EXAMPLE IN YOUR FILE', cl=[(1, -2.9, 2.6, 2.3, .7), (2, 2.4, 2.4, 1.85, .95), (3, .7, 3.2, 1.75, .8)], trees=((2.9, 1.7, .08, .7),), fl=30); hd('Slide all the way to zero', '40 months with a plan, 110 months on minimums')
    X0, W_, H_ = -2.05, 4.15, 1.62; px = lambda m: X0 + W_ * m / 110; pz = lambda v: .02 + H_ * v / 44320
    for k, (key, y0, y1, c) in enumerate((('min', .42, .86, '#A9CDE4'), ('plan', -.20, .30, PINK))):
        B = [44320] + DATA[key]; C = [(px(i), pz(v)) for i, v in enumerate(B)]; plate('sl' + key, C + [(C[-1][0], -.03), (C[0][0], -.03)], 4, 4, y0, y1, mat('sl' + c, c, .28, coat=.55), .012); T = [(x, (y0 + y1) / 2, z + .012) for x, z in C]; me = bpy.data.meshes.new('cp'); bm = bmesh.new(); w = (y1 - y0) / 2 + .03; rows = []
        for j, (x, y, z) in enumerate(T): rows.append([bm.verts.new((x + .0, y + w * math.cos(math.pi * i / 10), z + (.055 + .012 * math.sin(j * .7)) * math.sin(math.pi * i / 10) ** .6)) for i in range(11)])
        for a, b in zip(rows, rows[1:]): [bm.faces.new((a[i], a[i + 1], b[i + 1], b[i])) for i in range(10)]
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free(); obj('cp', me, snowm())
    m = 9; snowball(px(m) + .13, .05, .19, pz(DATA['plan'][m]) + .05); flag((px(40) + .10, .02, -.02), .92, .62, .38, ('Apr 2030', 'your plan'), PINK, sizes=(1.2, .8), name='apr2'); flag((px(108), .55, -.02), 1.36, .58, .36, ('Feb 2036', 'minimums'), '#6B8BA4', side=-1, sizes=(1.2, .8), name='feb'); pop('d-left', (1.40, -.72, .40), 1.44, (-9, 0, -6), t=.05, pad=.04, edge=PINK)

@scene
def carduse():
    winter('THE CARD USE COLUMN WORKS IT OUT FOR YOU', trees=(), fl=30); hd('Cards close to the limit?', 'the Credit Score method pays the fullest card first')
    for i, (n, u, a, c) in enumerate((('visa', 66, '#5B1F42', '#EC4585'), ('master', 56, '#B04A78', '#F27BA5'), ('store', 43, '#CB7391', '#F6A9C3'))):
        x = -1.52 + i * 1.28; H = 1.12; Z = .74; box('ped', (.86, .5, Z), mat('ped', '#BFE1F5', .3, coat=.4), (x, .30, Z / 2 - .02), .04); lathe('tube', [(0, 0), (.27, 0), (.30, .03), (.30, H), (.28, H + .02), (.265, H)], glass(), (x, .30, Z), 64); lathe('fill', [(0, .02), (.262, .02), (.266, .04), (.266, H * u / 100), (0, H * u / 100)], mat('fl' + c, c, .25, coat=.5, glow=.06), (x, .30, Z), 64); text(f'{u}%', 'fr', .24, '#FFFFFF' if i < 2 else INKD, x, Z + H * u / 200 - .06, .30 - .315, .004, .001); lathe('base', [(0, -.02), (.36, -.02), (.36, .03), (0, .03)], goldm(GOLDD), (x, .30, Z), 64); tag('LIMIT', x, Z + H + .08, -.02, .075, '#6B8BA4')
        pop('d-' + n, (x + .02, -.45, .42), 1.04, (-8, 0, 4 - 4 * i), t=.05, pad=.03, edge=a)
    q = empty((2.02, .05, 1.2), (R(-4), 0, R(-9))); slab('nb', .72, 1.36, .08, 0, .05, mat('board', '#FFFDF7', .6), .014, q)
    text('Pay in\nthis order', 'nu', .095, PINK, 0, .47, -.004, .002, .0006, parent=q, lead=1.0)
    for k, (n, c) in enumerate((('Visa card', '#5B1F42'), ('Mastercard', '#B04A78'), ('Store card', '#CB7391'))): z = .16 - k * .27; o = empty((-.22, -.01, z), parent=q); slab('n', .17, .17, .084, -.02, .02, mat('num' + c, c, .4, coat=.3), .006, o); text(str(k + 1), 'fr', .11, '#FFFFFF', 0, -.038, -.022, .002, .0006, parent=o); text(n, 'nu', .085, INKD, -.10, z - .03, -.004, .002, .0006, parent=q, align='LEFT', fit=.42)

@scene
def themes():
    snowland(lumps=.4, back=False); box('sky2', (4, .04, 6), vgrad('skyp', SKYS['dusk'], .2, 3.6, 1.0), (2.0, 1.22, 2), .001); field('snow2', .012, 5, -.90, 1.2, 160, 60, lambda x, y: .004 + .010 * fbm(x * 1.3, y * 1.3) * (1 - sm(-.6, -.86, y)), snowm('#CDA9D8', 'sn2')); sunlight(); camera(4.95, 1.27); text('BOTH FILES ARE IN YOUR DOWNLOAD', 'nu', .125, SKYT, 0, -.222, -.935, .003, .001, 1.06, fit=3.9)
    clouds([(2, -2.3, 2.6, 2.1, .7), (3, -.55, 2.8, 1.75, .6)]); clouds([(3, 1.9, 1.0, 2.05, .55)], c='#E9A6C6', glow=.12); text('Blush', 'fr', .62, INKD, -1.24, 2.60, .9, .018, .005); text('or Night', 'fr', .62, '#FFF3E2', 1.24, 2.60, .9, .018, .005, glow=.4); text('soft pink and plum', 'cv', .27, '#A3265A', -1.24, 2.26, .9, .004, .0015); text('dark plum and gold', 'cv', .27, '#FFD08A', 1.24, 2.26, .9, .004, .0015, glow=.4); fairy(3.02, 1.16, 14, sag=.08, x0=.06, x1=2.6, swags=3)
    lap('D-L-dash', -1.22, 2.18, 3, body='#EAD3DB', keys='#FFFFFF', front=-.80); lap('D-L-dash-night', 1.22, 2.18, -3, body='#8D6A8B', keys='#3A1830', front=-.80, glow=.95); pine(-2.55, .9, 0, .55); pine(2.62, .85, 0, .55, 3, '#EBD0EA', '#5A4A7C')

@scene
def devices():
    winter('A FREE GOOGLE ACCOUNT IS ENOUGH, OR USE EXCEL OR NUMBERS', fl=30); hd('Google Sheets or Excel', 'computer, tablet or phone')
    book('dash', -.34, 2.6, 0); ipad('D-T-tracker', (1.44, -.42, -.01), 1.3, -7, 8, body='#EAD3DB'); phone('D-P-dash', (-1.95, -.45, -.01), 1.56, 9, 8, body='#EAD3DB')

@scene
def steps3():
    winter('PINK CELLS ARE YOURS, THE REST FILLS IN BY ITSELF', trees=(), fl=30); hd('Start in 3 small steps', 'everything is explained on the Start Here tab')
    for i, (n, t, s, k, c) in enumerate((('1', 'My Debts', 'type each debt on one row', 'debts', PINK), ('2', 'Settings', 'extra money and a method', 'set', '#B98847'), ('3', 'Dashboard', 'your date is ready', 'dash', '#5B1F42'))):
        g = empty(((i - 1) * 1.56, .1, 1.0), (R(-4), 0, R((1 - i) * 4))); slab('b', 1.44, 1.92, .12, 0, .06, mat('board', '#FFFDF7', .6), .014, g); q = empty((-.52, -.07, .80), (0, 0, 0), g); slab('n', .42, .42, .209, -.03, .03, mat('num' + c, c, .4, coat=.3), .01, q); text(n, 'fr', .28, '#FFFFFF', 0, -.095, -.032, .003, .001, parent=q)
        if k == 'set': pop('d-set', (0, -.05, .34), 1.36, (0, 0, 0), t=.03, pad=.025, edge=GOLDD, parent=g); calblock('EXTRA', '$250', (0, -.06, -.12), .46, '#B98847', (0, 0, 0), INKD, g)
        else: card('', (0, -.05, .08), .86, (0, 0, 0), 1306 / 871, .03, .016, page('D-L-' + k), parent=g, glow=.34, base=.64)
        text(t, 'fr', .2, INKD, 0, -.62, -.004, .005, .0015, parent=g, fit=1.3); text(s, 'n7', .098, '#7A5568', 0, -.80, -.003, .002, .0005, parent=g, fit=1.32)
    snowball(-2.22, -.62, .15, -.02); snowball(2.16, -.58, .2, -.02)

@scene
def files():
    winter('INSTANT DOWNLOAD  •  NOTHING IS SHIPPED', trees=(), fl=30); hd('What you download', 'one zip with 2 files. Pick a colour, or use both.', ss=.25)
    for i, (k, t, c) in enumerate((('dash', 'BLUSH (.xlsx)', PINK), ('dash-night', 'NIGHT (.xlsx)', '#5B1F42'))): x = -1.16 + i * 2.32; card('', (x, .10, 1.40), 1.40, (-4, (1.5, -1.5)[i], 4 - 8 * i), 1306 / 871, .05, .05, page('D-L-' + k), glow=.34, base=.64, edge=('#FFFFFF', '#4B2440')[i]); tag(t, x, .56, -.12, .12, c)
    for i, k in enumerate(('start', 'debts', 'compare', 'tracker', 'snow')): card('', (-1.72 + i * .86, -.68, .215), .42, (-10, 0, 0), 1306 / 871, .02, .014, page('D-L-' + k), glow=.34, base=.64)

@scene
def info():
    winter('QUESTIONS? SEND US A MESSAGE, WE ARE HAPPY TO HELP', trees=(), fl=30); hd('Good to know', None, size=.6, z=2.74)
    g = empty((0, .3, 1.26), (R(-4), 0, 0)); slab('b', 4.0, 2.5, .14, 0, .06, mat('board', '#FFFDF7', .6), .014, g)
    T = [('Digital download', ['Nothing is shipped. For personal use.']), ('Your numbers stay in your own file', ['No bank login. We never see your debts.']), ('A planning tool, not financial advice', ['Dates and interest are estimates. The numbers in the photos are examples.']), ('How it was made', ['Designed by The QuietWins Studio with the help of AI tools. Every photo', 'and video shows the real spreadsheet with example numbers.', 'The snow scenes are 3D renders.'])]
    for i, (a, L) in enumerate(T):
        z = .97 - i * .515; c = (PINK, '#B98847', '#5B1F42', '#2F9A74')[i]; q = empty((-1.72, -.02, z + .055), (0, 0, 0), g); slab('n', .2, .2, .099, -.02, .02, mat('num' + c, c, .4, coat=.3), .008, q); text(a, 'nu', .17, INKD, -1.5, z, -.003, .003, .001, parent=g, align='LEFT')
        for j, b in enumerate(L): text(b, 'n7', .122, '#7A5568', -1.5, z - .19 - j * .165, -.003, .002, .0005, parent=g, align='LEFT', fit=3.35)
