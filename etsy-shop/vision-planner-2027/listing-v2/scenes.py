# Every photo of the Vision Planner listing. Loaded by world.py.
SCENES = {}
def scene(f): SCENES[f.__name__] = f; return f
def std(wall='#F4B4C8', shelf='#FFF1F0', edge=None, ecol=BERRY, flute='#F0A3BC', wy=1.3, **k):
    room(wall, shelf, wy=wy, sf=.95, sh=.34, edge=None)
    if flute: fluted(wy, 0, 1.42, flute)
    if edge: text(edge, 'nu', .125, ecol, 0, -.167, -.951, .002, .001, 1.06, fit=3.7)
    light(wy, **{'tint': (1, .86, .91), **k}); camera(4.95, 1.34)
def head(t, sub=None, c=PLUM, sc=ROSE, size=.56, z=2.72, gap=.36, ss=.3, wy=1.3, glow=0):
    text(t, 'fr', size, c, 0, z, wy - .02, .018, .005, .97, fit=4.3, glow=glow)
    if sub: text(sub, 'cv', ss, sc, 0, z - gap, wy - .008, .004, .0015, 1.0, fit=4.2, glow=glow)

@scene
def d_books():
    room('#F3D9D2', '#EBD3C2', wy=1.1, sf=1.4, sh=.3); z = books(-.1, .1, 0, [(1.5, 1.05, .17, '#C98C9C'), (1.4, 1.0, .2, '#F1E3D6'), (1.44, .98, .15, '#8E4A5F'), (1.25, .92, .19, '#D9B9A6'), (1.2, .86, .13, '#B9C4AE')], 3, 8); cup(.05, .1, z, .95); tulips(1.15, .5, 0, .85, 4, 5)
    light(1.1, tint=(1, .92, .86), sun=3.2, gx=.3); camera_at((.9, -5.6, 2.1), (.1, .1, .75), 2.5, 2.8)
@scene
def d_home():
    room('#F0DCCF', '#D9B79B', wy=1.1, sf=1.4, sh=.3); tulips(-.55, .3, 0, 1.05, 8, 7); candle(.35, -.1, .2, .38, '#FFF6EE'); books(.95, .25, 0, [(1.0, .75, .14, '#F1E3D6'), (.92, .7, .12, '#C98C9C')], 5, -6); lathe('dish', [(0, 0), (.2, 0), (.3, .05), (.31, .065), (.2, .02), (0, .02)], mat('dish', '#FFF6EE', .35, coat=.4), (.95, .25, .26)); arch_(1.0, 1.0, 1.35, 1.9)
    light(1.1, tint=(1, .9, .82), sun=3.4, gx=.1); camera_at((.3, -5.6, 1.7), (.15, .1, .82), 3.0, 2.8)
def arch_(x, y, w, h, frame='#C99A72', inner='#F9EDE4'):
    r = w / 2; f = lambda r, h: [(r, -h / 2), (r, h / 2 - r)] + [(r * math.cos(R(a)), h / 2 - r + r * math.sin(R(a))) for a in range(4, 180, 4)] + [(-r, h / 2 - r), (-r, -h / 2)]
    c = empty((x, y, h / 2)); plate('fr', f(r, h), w, h, 0, .06, mat('frame', frame, .5), .01, c); plate('in', f(r - .05, h - .1), w, h, -.004, 0, mat('inner', '#FBEDE2', .3, .35), 0, c)
@scene
def d_desk():
    box('table', (12, 12, .2), mat('table', '#F6E6DE', .55, bump=(5, .1, .01)), (0, 0, -.1), .01); laptop('L-vision', (-.35, .75, 0), 2.3, 14, 38); g = empty((1.35, -.55, 0), (0, 0, R(-12)))
    box('nb', (1.0, 1.35, .05), mat('nb', '#C4698A', .7, sheen=.3), (0, 0, .025), .012, parent=g); box('pg', (.96, 1.31, .012), mat('pg', '#FFFDF8', .8), (0, 0, .056), .003, parent=g)
    for i in range(9): box('ln', (.8, .006, .001), mat('ln', '#EBC9D3', .8), (0, .5 - i * .12, .0632), .0002, parent=g)
    stylus((1.05, -1.0, .105), (1.75, -.2, .105), .04, '#8E2A5B'); cup(-1.75, -.35, 0, 1.0); tulips(-1.6, 1.15, 0, .9, 4, 5)
    light(4, tint=(1, .92, .88), sun=2.6); camera_at((.3, -3.4, 5.2), (0, -.05, .2), 4.3, 4)

GOLD_, NIGHT = '#F2C27A', '#3A1330'
FACT = 'VISION BOARD  •  GOALS  •  3 STEPS A DAY'
def year_(color, y=1.0, z=2.76, h=.8, s='2027', dx=.725, m=None):
    for i, ch in enumerate(s): balloon(ch, ((i - (len(s) - 1) / 2) * dx, y, z + (.02, -.015, .015, -.01)[i % 4]), h, color, (4, (-4, 3, -3, 4)[i % 4], (3, -3, 2, -3)[i % 4]), m)
def night_room(edge=None, **k): std('#5A2348', '#6B2F57', edge, '#FFD9A8', '#4C1C3D', **{'key': 190, 'sun': .8, 'amb': .5, 'tint': (.95, .62, .85), 'fill': 110, 'front': 75, **k})
def moonlamp(x, y, r, z=0, power=9):
    m = mat('moon', '#FFE3AE', .8, glow=1.25); n, l = m.node_tree.nodes, m.node_tree.links; b = n['Principled BSDF']; tc = n.new('ShaderNodeTexCoord'); t = n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = 5; t.inputs['Detail'].default_value = 7; rp = n.new('ShaderNodeValToRGB')
    rp.color_ramp.elements[0].position = .38; rp.color_ramp.elements[0].color = rgb('#E3AE67'); rp.color_ramp.elements[1].position = .6; rp.color_ramp.elements[1].color = rgb('#FFEFC9'); l.new(tc.outputs['Object'], t.inputs['Vector']); l.new(t.outputs['Fac'], rp.inputs[0]); l.new(rp.outputs[0], b.inputs['Emission Color'])
    me = bpy.data.meshes.new('moon'); bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=64, v_segments=40, radius=r); bm.to_mesh(me); bm.free(); obj('moon', me, m, (x, y, z + r + .05)); lathe('foot', [(0, 0), (r * .5, 0), (r * .5, .05), (r * .36, .09), (0, .09)], mat('wood', '#B98A63', .5, bump=(14, .1, .01)), (x, y, z))
    p = bpy.data.lights.new('p', 'POINT'); p.energy = power; p.color = (1, .78, .5); p.shadow_soft_size = r; o = bpy.data.objects.new('p', p); col.objects.link(o); o.location = (x, y - r * 1.25, z + r + .1)
def fairy(z=3.05, y=1.2, n=26, seed=3, x0=-2.7, x1=2.7, sag=.26, swags=3):
    """A string of small warm lights on the wall."""
    m = mat('bulb', '#FFD28A', .5, glow=5); P = lambda t: Vector((x0 + (x1 - x0) * t, y, z - sag * abs(math.sin(math.pi * swags * t)))); tube([P(i / 160) for i in range(161)], .005, mat('wire', '#C98E6A', .5, .3))
    me = bpy.data.meshes.new('bulb'); bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=3, radius=.022); bm.to_mesh(me); bm.free(); me.materials.append(m)
    for i in range(n): o = bpy.data.objects.new('bulb', me); col.objects.link(o); o.location = P((i + .5) / n) + Vector((0, -.01, -.03))
def arch(x, y, w, h, color):
    r = w / 2; pts = [(r, -h / 2), (r, h / 2 - r)] + [(r * math.cos(R(a)), h / 2 - r + r * math.sin(R(a))) for a in range(6, 180, 6)] + [(-r, h / 2 - r), (-r, -h / 2)]; c = empty((x, y, h / 2)); plate('arch', pts, w, h, 0, .08, mat('arch' + color, color, .85, bump=(5, .15, .02)), .012, c)
def tick(x, z, y, s=.3, color=ROSE, rot=0, parent=None):
    """A ticked box, thick and glossy, like the ones in the app."""
    c = empty((x, y, z), (0, R(rot), 0), parent); slab('tick', s, s, s * .3, -s * .16, s * .16, mat('gl' + color, color, .28, coat=.6), s * .06, c); tube([(-.22 * s, -s * .19, -.01 * s), (-.06 * s, -s * .19, -.17 * s), (.24 * s, -s * .19, .17 * s)], s * .055, mat('white', '#FFFFFF', .4), c); return c
def tag(s, x, z, y, size=.12, bg=PLUM, fg='#FFFFFF', rot=0): return pill(s, x, z, y, size, bg, fg, font='nu', rot=rot)
WHITE_T = (('#F3F4DF', '#FFFFFF'), ('#EEF3D8', '#FFF8EC'), ('#F7E9C9', '#FFF3DD'))

@scene
def thumb_a():
    std(edge=FACT); year_(HOT); text('Digital Planner', 'fr', .52, PLUM, 0, 1.92, 1.28, .016, .005, .97)
    lap('L-vision', -.14, 2.44, 0); phone('P-today', (1.46, -.16, 0), 1.42, -9, 8); tulips(-1.92, .1, 0, 1.0, 2, 7)
    polaroid('travel', (-2.02, 1.27, 2.5), .76, (0, -7, 0), 'sunset trips', '#F7D6E0'); polaroid('flowers', (2.02, 1.27, 2.5), .76, (0, 6, 0), 'more flowers', '#F7D6E0'); heart((-1.38, -.46, .17), .34, HOT, (-10, 8, 10))

@scene
def thumb_b():
    night_room(FACT); year_('#F0B27A'); text('Digital Planner', 'fr', .52, '#FFE9D2', 0, 1.92, 1.28, .016, .005, .97, glow=.42); fairy(1.72, 1.2, 30, sag=.11, swags=5)
    lap('L-vision', -.14, 2.44, 0, body='#E3B8C4', glow=.7); phone('P-today-night', (1.46, -.16, 0), 1.42, -9, 8, '#E3B8C4', glow=.85); tulips(-1.92, .1, 0, 1.0, 2, 7)
    polaroid('travel', (-2.02, 1.27, 2.5), .76, (0, -7, 0), 'sunset trips', '#C98CA6', glow=.4); polaroid('flowers', (2.02, 1.27, 2.5), .76, (0, 6, 0), 'more flowers', '#C98CA6', glow=.4); heart((-1.38, -.46, .17), .34, '#F0B27A', (-10, 8, 10))

@scene
def inside():
    room('#F6BFD0', wy=1.3, floor=False); light(1.3, tint=(1, .86, .91)); camera(4.95, 1.34); head('Everything inside', None, z=2.78, size=.6); sm = mat('shelf', '#FFF4F2', .5, coat=.15)
    N = [('6', 'PICTURES ON YOUR BOARD', HOT), ('8', 'DREAMS TO PLAN', '#A8325F'), ('3', 'SMALL STEPS A DAY', '#A8325F'), ('365', 'DAYS TO SHOW UP', HOT), ('12', 'MONTHLY REVIEWS', HOT), ('5', 'COLOURS', '#A8325F')]
    for i, (n, t, c) in enumerate(N):
        x = (i % 2 - .5) * 2.4; z = 1.65 - (i // 2) * 1.02; w = .56 * len(n)
        x0 = x - (.42 if len(n) < 3 else 0)
        for k, ch in enumerate(n): balloon(ch, (x0 + (k - (len(n) - 1) / 2) * .55, .78, z + .36), .66, c, (3, (-3, 2, -2)[k], 0))
        text(t, 'nu', .15, PLUM, x, z - .19, .69, .003, .001, 1.03, fit=2.1)
        q = (x0 + w / 2 + .5, .8, z)
        if i == 0: polaroid('travel', (q[0], .8, z + .34), .66, (-6, 4, 0))
        if i == 1: heart((q[0], .78, z + .3), .56, HOT, (0, 6, 0))
        if i == 2: tick(q[0] - .1, z + .3, .78, .46, ROSE, -6)
        if i == 4: books(q[0] + .08, .85, z, [(.62, .45, .12, '#C98C9C'), (.56, .42, .1, '#F1E3D6'), (.5, .4, .11, '#8E4A5F')], 3, 4)
        if i == 5:
            for k, h in enumerate(('#F2BDD0', '#C9577F', '#9DBF9F', '#8E2A5B', '#3A1B33')): lathe('dot', [(0, 0), (.1, 0), (.115, .02), (.1, .05), (0, .055)], mat('sw' + h, h, .35, coat=.4), (0, 0, 0)).matrix_world = Matrix.Translation((q[0] - .02 + (k % 3 - 1) * .26 + (.13 if k > 2 else 0), .72, z + (.44 if k < 3 else .19))) @ Matrix.Rotation(R(90), 4, 'X')
    for k in range(3): box('sh', (6.4, .6, .25), sm, (0, 1.0, 1.65 - k * 1.02 - .127), .014)

@scene
def board():
    std('#F6BFD0', '#FFF1F0', 'WRITE YOUR WORD FOR THE YEAR  •  LIST UP TO 8 DREAMS'); head('Your dreams on one page', 'a vision board you open every day', z=2.76)
    lap('L-vision', 0, 2.9, 0); heart((-2.02, -.1, .3), .56, HOT, (-6, -8, 12)); tulips(2.12, .35, 0, .95, 6, 6)
    polaroid('morning', (-2.05, 1.27, 1.86), .8, (0, -8, 0), 'slow days', '#F7D6E0'); 

@scene
def photos():
    std('#FBD9DE', '#FFF6F4', 'SIX PICTURES, EACH WITH YOUR OWN WORDS', flute=None); head('Use your own photos', 'tap a picture, pick one from your phone', z=2.76)
    phone('P-vision', (0, -.1, 0), 2.12, 0, 6)
    for k, x, z, h, a, t in (('travel', -1.05, 1.5, .92, -8, 'sunset trips'), ('books', -1.95, .98, .92, 7, '24 books'), ('morning', -1.02, .52, .86, -4, 'slow days'), ('flowers', 1.06, 1.48, .92, 7, 'more flowers'), ('camera', 1.96, 1.02, .92, -6, 'learn photography'), ('home', 1.04, .5, .86, 5, 'a cosy home')): polaroid(k, (x, .1 + (abs(x) > 1.5) * .25, z), h, (-3, a, -6 if x < 0 else 6), t)
    heart((-2.0, -.3, .2), .38, HOT, (-6, 0, 12)); heart((2.02, -.3, .16), .3, '#A8325F', (-6, 0, -10))

@scene
def dreams():
    std('#EFA9C0', '#FFF1F0', 'A PICTURE  •  A REASON  •  A MONTH  •  A PROGRESS BAR', flute='#E995B0'); head('Room for 8 dreams', 'big ones, small ones, silly ones', z=2.76)
    lap('L-goals', 0, 2.9, 0); heart((2.06, 1.0, 1.75), .62, HOT, (0, 8, 0)); string((2.06, 1.0, 1.45), (2.1, .6, .0)); heart((-2.06, 1.0, 1.55), .5, '#A8325F', (0, -8, 0)); string((-2.06, 1.0, 1.3), (-2.1, .6, 0))

@scene
def steps_():
    std('#FBD3CF', '#FFF6F2', 'MILESTONES BY MONTH  •  STEPS WITH MINUTES', '#A3473F', '#F7C2BE'); head('Big dream, small steps', 'one little stair at a time', sc='#C2453F', z=2.76)
    lap('L-goal', -.72, 2.62, 5); C = ('#FFF3EF', '#FAD9DE', '#F2A9BF', HOT)
    for i, t in enumerate(('Jan', 'Apr', 'Jun', 'Aug')): h = .3 + i * .3; box('stair', (.46, .62, h), mat('stair' + C[i], C[i], .5, coat=.3), (.98 + i * .44 - .06, .15, h / 2), .02); text(t, 'nu', .12, PLUM if i < 3 else '#FFFFFF', .92 + i * .44, h - .17, -.163, .003, .001)
    polaroid('travel', (2.12, .2, 1.61), .8, (-4, 5, -4), 'we did it!'); tick(.93, .44, .1, .22, ROSE, -5); tick(1.37, .74, .1, .22, ROSE, 5); heart((1.8, .1, 1.06), .24, HOT, (0, 0, 0))

@scene
def today():
    std('#F6BFD0', '#FFF1F0', 'BRAIN DUMP  •  ONE LINE A DAY  •  MOOD'); head('Just 3 small steps a day', 'the planner picks them from your dreams', z=2.76)
    phone('P-today', (.0, -.1, 0), 2.1, 0, 6); 
    tick(-1.02, 1.62, .1, .44, ROSE, -8); tick(-1.5, 1.02, .1, .44, '#A8325F', 6); tick(-1.0, .44, .1, .44, HOT, -5)
    cup(1.15, -.05, 0, 1.0); books(1.95, .3, 0, [(1.0, .75, .14, '#C98C9C'), (.94, .7, .16, '#F1E3D6'), (.9, .66, .12, '#8E4A5F')], 3, 6); tulips(1.98, .35, .42, .74, 5, 5); polaroid('camera', (-2.02, .4, .5), .92, (-6, -5, 8), 'golden light')

@scene
def year():
    std('#C9DDC6', '#F6FAF3', 'STREAKS AND HOURS, COUNTED FOR YOU', '#2F4A37', '#B9D2B6', tint=(.92, 1, .92)); head('Watch the days add up', 'one dot for every day you show up', c='#25402D', sc='#3E7049', z=2.76)
    lap('L-year-sage', 0, 2.9, 0, body='#E4E7DE', keys='#FFFFFF'); tulips(-2.1, .3, 0, .98, 8, 6, WHITE_T); tick(2.02, .24, -.1, .42, '#4F7A5A', 6); tick(2.08, .72, .3, .34, '#7FA886', -8)

@scene
def review():
    std('#F7E3DA', '#FFF9F5', 'WINS  •  WHAT WORKED  •  WHAT TO DROP  •  NEXT FOCUS', '#8E4A3A', '#F2D3C8', tint=(1, .93, .88)); head('Ten quiet minutes a month', 'look back, let go, choose one focus', sc='#B0503F', z=2.76)
    lap('L-review', -.1, 2.9, 3); candle(1.9, .0, .22, .42, '#FFF6EE'); cup(-2.02, -.12, 0, 1.05); books(2.1, .75, 0, [(1.0, .7, .15, '#C98C9C'), (.95, .66, .13, '#F1E3D6'), (.9, .62, .14, '#8E4A5F')], 2, -5)

@scene
def colours():
    std('#FBE6EA', '#FFF7F6', 'CHANGE IT ANY TIME, YOUR PLAN STAYS THE SAME', flute=None); head('5 colours to choose from', None, z=2.62, size=.56)
    for i, (k, n, a, f) in enumerate((('blush', 'BLUSH', '#F7D9E5', '#B24B79'), ('sage', 'SAGE', '#C4DAC1', '#2F4A37'), ('', 'ROSE', '#EFA9C0', '#A33A66'), ('berry', 'BERRY', '#B5527F', '#4A1230'), ('night', 'PLUM NIGHT', '#4C1C3D', '#2A0E22'))):
        x = (i - 2) * .95; y = .1 if i == 2 else .3; arch(x, .95, .9, 2.32 if i == 2 else 2.1, a); phone('P-vision' + ('-' + k if k else ''), (x, y, 0), 1.86 if i == 2 else 1.66, (2 - i) * 3, 6, glow=.85 if k == 'night' else .62); tag(n, x, 2.08 if i == 2 else 1.86, .9, .085, f)

@scene
def night():
    night_room('EVERY PAGE IN PLUM NIGHT'); head('Dark mode for late dreamers', 'soft on your eyes, easy on your evening', c='#FFE3C4', sc='#F7B7CC', z=2.72, size=.5, glow=.42); fairy(1.72, 1.2, 30, sag=.11, swags=5)
    lap('L-vision-night', 0, 2.9, 0, body='#D9A9B8', keys='#FFF1EC', glow=.95, keyglow=.12); moonlamp(2.0, .3, .33); candle(-1.98, -.05, .21, .42, '#F7E3EA')

@scene
def devices():
    std('#F6BFD0', '#FFF1F0', 'EACH DEVICE KEEPS ITS OWN COPY OF YOUR PLAN'); head('Laptop, tablet or phone', 'opens in your browser, no app store', z=2.76)
    lap('L-vision', -.46, 2.3, 0); ipad('T-year', (1.5, -.3, 0), 1.22, -7, 8); phone('P-today', (-1.99, -.35, 0), 1.4, 9, 8); heart((1.72, .7, 1.84), .46, HOT, (0, 8, 0)); string((1.72, .7, 1.6), (1.76, .6, 0))

@scene
def private():
    std('#EFA9C0', '#FFF1F0', 'YOU CAN SAVE A BACKUP FILE ANY TIME', flute='#E995B0'); head('Your dreams stay private', 'no account, no sign-up, nothing sent to us', z=2.76)
    lap('L-vision', -.62, 2.62, 6); g = empty((1.62, .0, .78), (R(-4), R(5), R(-10))); G = mat('gloss' + HOT, HOT, .22, coat=.8); slab('lock', 1.12, .94, .24, -.2, .2, G, .13, g); tube([(.33 * math.cos(a), 0, .46 + .2 + .33 * math.sin(a)) for a in [math.pi * i / 24 for i in range(25)]][::-1] and [(.33, 0, .4)] + [(.33 * math.cos(a), 0, .62 + .33 * math.sin(a)) for a in [math.pi * i / 24 for i in range(25)]] + [(-.33, 0, .4)], .075, mat('goldm', '#F0C38A', .2, 1), g)
    o = heart((0, -.21, -.0), .46, '#FFE3EA', (0, 0, 0), True); o.parent = g

@scene
def files():
    std('#FBD9DE', '#FFF6F4', 'INSTANT DOWNLOAD  •  NOTHING IS SHIPPED', flute=None); head('You get 2 files', 'the link, and an offline copy for your computer', z=2.76)
    a = card('pdf-2', (-1.42, .15, .98), 1.94, (-5, 0, 6), ratio=612 / 792, r=.05, t=.05, base=.72, glow=.2); tag('1  START HERE (PDF)', -1.42, .16, -.32, .115, ROSE)
    lap('L-vision', .92, 2.36, -5); tag('2  OFFLINE PLANNER (HTML)', .96, 1.98, .12, .115, PLUM)

@scene
def steps3():
    std('#F6BFD0', '#FFF1F0', 'WORKS IN CHROME, SAFARI, EDGE AND FIREFOX', flute=None); head('Ready in 3 steps', 'from download to your first dream', z=2.76, size=.62); G = []
    for i, (n, t, c) in enumerate((('1', 'Download', ROSE), ('2', 'Open the link', '#8E2A5B'), ('3', 'Add your dreams', HOT))):
        g = empty(((i - 1) * 1.6, .1, 1.0), (R(-4), 0, R((1 - i) * 4))); slab('b', 1.46, 1.96, .12, 0, .06, mat('board', '#FFFDFB', .6), .014, g); G.append(g)
        q = empty((-.54, -.04, .8), (0, 0, 0), g); slab('n', .4, .4, .199, -.03, .03, mat('num' + c, c, .4, coat=.3), .01, q); text(n, 'fr', .27, '#FFFFFF', 0, -.09, -.032, .003, .001, parent=q); text(t, 'nu', .16, PLUM, 0, -.8, -.004, .004, .001, parent=g, fit=1.3)
    q = empty((0.05, -.1, .06), (0, 0, 0), G[0]); M = mat('gl' + ROSE, ROSE, .28, coat=.6); plate('arr', [(.13, .5), (.13, -.02), (.32, -.02), (0, -.36), (-.32, -.02), (-.13, -.02), (-.13, .5)], 1, 1, -.05, .05, M, .03, q); slab('tray', .86, .12, .055, -.05, .05, M, .03, q).location = (0, 0, -.5)
    tablet3('P-vision', (.1, -.1, -.6), .68, 1.4, .034, .115 * 1.4, .088 * 1.4, 0, 0, parent=G[1])
    for k, (p, x, z, a, t) in enumerate((('travel', -.2, .22, -7, 'sunset trips'), ('flowers', .3, .08, 6, 'flowers'), ('morning', -.12, -.32, 4, 'slow days'))): polaroid(p, (x + .06, -.05 - k * .025, z), .68, (0, a, 0), t, parent=G[2])

@scene
def info():
    std('#FBE6EA', '#FFF7F6', 'QUESTIONS? SEND US A MESSAGE, WE ARE HAPPY TO HELP', flute=None); head('Good to know', None, size=.6, z=2.68)
    g = empty((0, .3, 1.26), (R(-4), 0, 0)); slab('b', 4.0, 2.5, .14, 0, .06, mat('board', '#FFFDFB', .6), .014, g)
    T = [('It is a web app, not a PDF', ['It opens in your browser. It is not made for GoodNotes.']), ('Each device keeps its own copy', ['Save a backup file to move your plan to another device.']), ('For personal use', ['Digital download, nothing is shipped.']), ('How it was made', ['By The QuietWins Studio with the help of AI tools for design, code', 'and production. Screens show the real app with a sample plan.', 'The desk scenes are 3D renders.'])]
    for i, (a, L) in enumerate(T):
        z = .97 - i * .515; c = (ROSE, '#8E2A5B', HOT, '#4F7A5A')[i]; q = empty((-1.72, -.02, z + .055), (0, 0, 0), g); slab('n', .2, .2, .099, -.02, .02, mat('num' + c, c, .4, coat=.3), .008, q); text(a, 'nu', .17, PLUM, -1.5, z, -.003, .003, .001, parent=g, align='LEFT')
        for j, b in enumerate(L): text(b, 'n7', .122, '#7A4A62', -1.5, z - .19 - j * .165, -.003, .002, .0005, parent=g, align='LEFT', fit=3.35)
