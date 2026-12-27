# The four worlds of the films. Each returns: room_, light_, props, dev_, lamp_thing, STK (things that fly: name, home, size, state, how to make it), TEXTS on the wall, and which objects are wall / shelf.
# state: A = at home in the room, S = always stands there, fly = only in the air
SETS = {}
def world(f): SETS[f.__name__] = f; return f
FLY0 = (0, -.85, 1.3)
def soft(o):
    """Letters with fewer corners: the browser draws thousands of these, and nobody sees the difference."""
    o.data.resolution_u = 4; o.data.render_resolution_u = 4; o.data.bevel_resolution = 1; return o

@world
def debt():
    def room_():
        snowland(); clouds(CL); [pine(x, y, z, s, i + 1, c='#3C7F86') for i, (x, y, z, s) in enumerate(((-2.75, 1.6, .06, .8), (-2.3, 1.95, .16, .6), (2.75, 1.7, .08, .75), (2.35, 2.0, .16, .52)))]
    def lamp_thing(): moonlamp(-1.98, -.42, .17, -.02)
    W = lambda s, w: ('word', (0, .9, 1.97), .4, 'fly', lambda: soft(text(s, 'fr', .36, '#FFF3E2' if 'Night' in s else INKD, 0, 1.88, .9, .016, .005, .97, fit=w, glow=.5 if 'Night' in s else 0)))
    dx = {}; u = -2.475
    for i, ch in enumerate('DEBT FREE'):
        if ch == ' ': u += .24; continue
        w = (float(np.ptp(np.load(f'{A}/bal/{ch}.npz')['v'][:, 0])) + .03) * .68; dx[i] = u + w / 2; u += w
    STK = [('num', (dx[i], .85, 2.715 + .68 * (.02, -.018, .012, -.012)[i % 4]), .68, 'A', lambda i=i, ch=ch: balloon(ch, (dx[i], .85, 2.715 + .68 * (.02, -.018, .012, -.012)[i % 4]), .68, PINK if i < 4 else GOLDD, (4, (-4, 3, -3, 4)[i % 4], (3, -3, 2, -3)[i % 4]))) for i, ch in enumerate('DEBT FREE') if ch != ' ']
    STK += [('title', (0, .9, 2.14), .5, 'A', lambda: soft(text('Payoff Spreadsheet', 'fr', .56, INKD, 0, 1.985, .9, .018, .005, .97, fit=4.05)))]
    STK += [('card', FLY0, .82, 'fly', lambda n=n: pop(n, FLY0, 1.9, (0, 0, 0), t=.05, pad=.05, edge=PINK)) for n in ('d-date', 'd-date-x')]
    STK += [('flag', (1.98, .20, .5), 1.0, 'A', lambda: flag((1.98, .20, -.03), 1.50, .60, .34, ('4 WAYS', 'to pay it off'), PINK, sizes=(1.3, .8), name='ways'))]
    ORDER = ('phone', 'store', 'master', 'visa', 'personal', 'car', 'student', 'medical')
    DP = [(x, .95, 2.76) for x in (-1.80, -.60, .60, 1.80)] + [(-1.86, .95, 1.92), (-1.86, .95, 1.08), (1.86, .95, 1.92), (1.86, .95, 1.08)]      # a row on top, two on each side of the laptop
    STK += [('debt', p, .76, 'fly', lambda p=p, k=k: pop('d-' + k, p, 1.07, (0, 0, 0), t=.05, pad=.03, edge='#FFFFFF')) for p, k in zip(DP, ORDER)]
    STK += [W(s, w) for s, w in (('Type each debt once', 2.3), ('Add $150 more a month', 2.42), ('5 months sooner', 2.4), ('4 ways, side by side', 2.3), ('Tick each month you pay', 2.42), ('A card for every debt', 2.45), ('Slide all the way to zero', 2.42), ('Blush or Night', 2.2))]
    return dict(room_=room_, light_=sunlight, props=lambda: (snowball(1.72, .18, .42, -.03), snowball(2.12, -.42, .22, -.02), snowball(1.72, -.62, .13, -.015)), dev_=lambda: book('dash', 0, 2.46, 0), lamp_thing=lamp_thing, STK=STK, WALL=('sky',), SHELF=('snow', 'lip', 'ledge'), LAMP=[-1.98, -.42, .20], PAGE=[1306, 871], SUND=(.55, .62, -.52), WY=6.5,
                TEXTS={'edge': ('A', [T('GOOGLE SHEETS & EXCEL  •  SNOWBALL  •  AVALANCHE', 'nu', .125, 0, -.222, 3.9, -.935, .003, .001)])}, NIGHTLIGHT=dict(loc=(-4.2, -2.6, 4.6), size=1.4, energy=230, color=(.86, .70, 1)))

@world
def books():
    def room_():
        room(RASP, WOOD, wy=1.3, sf=.95, sh=.34, edge=None); fluted(1.3, 0, 1.42, '#8F2A53'); oak(); case(wood=WOOD, back='#641C3E', top=2.26, zs=(1.14,))
    def light_(): light(1.3, key=250, sun=1.3, amb=.5, tint=(1, .80, .80), fill=130, front=85); warm(e=36)
    def lamp_thing(): moonlamp(-2.18, -.62, .155, 0, 8); fairy(2.20, .64, 30, sag=.10, swags=5)
    def props():
        row([9, 6], -2.56, .78, 1.14, seed=4); row([14, 7, 25], 1.42, .78, 1.14, seed=8)
        tome(18, (-2.13, .50, 0), .88, .15, (-7, 0, 10)); cup(-1.62, -.66, 0, .60, '#F6B8C6'); zz = pile([(28, .16), (12, .14)], 1.98, -.22, 0, .98, 3, 3); cat3(1.86, -.26, zz, .70, 6)
    W = lambda s, w: ('word', (0, .86, 1.93), .4, 'fly', lambda: soft(text(s, 'fr', .36, CREAMB, 0, 1.845, .86, .016, .005, .97, fit=w, glow=.7 if 'Night' in s else 0)))
    B = [(27, (-2.05, .66, 1.14), .74, -3), (19, (-1.69, .84, 1.14), .70, 6), (24, (1.99, .82, 1.14), .70, -5), (17, (2.30, .64, 1.14), .74, -9), (37, (-1.70, .06, 0), .74, 14)]
    STK = [('bk', (x, y, z + h / 2), h, 'A', lambda n=n, x=x, y=y, z=z, h=h, a=a: tome(n, (x, y, z), h, .12, (-7, 0, a), title=False)) for n, (x, y, z), h, a in B]
    STK += [('title', (0, .86, 2.80), .7, 'A', lambda: soft(text('Book Tracker', 'fr', .90, CREAMB, 0, 2.50, .86, .05, .008, .97, fit=4.52)))]
    STK += [('num4', p, .5, 'fly', lambda p=p, k=k: pop('b-w-' + k, p, 1.0, (0, 0, 0), t=.05, pad=.03, edge='#FFFFFF')) for p, k in (((-1.76, .20, 1.98), 'read'), ((1.76, .20, 1.98), 'pages'), ((-1.76, .20, 1.50), 'hours'), ((1.76, .20, 1.50), 'rating'))]
    STK += [W(s, w) for s, w in (('Add a book once', 2.1), ('Type the ISBN, get the cover', 2.45), ('Every cover, one gallery', 2.42), ('Your shelves fill themselves', 2.45), ('See your reading add up', 2.42), ("Can't choose? Ask the jar", 2.42), ('Every reading day counts', 2.42), ('Your year, wrapped', 2.3), ('Blush or Night', 2.2))]
    return dict(room_=room_, light_=light_, props=props, dev_=lambda: book('shelves', 0, 2.46, 0), lamp_thing=lamp_thing, STK=STK, WALL=('wall',), SHELF=('shelf',), LAMP=[-2.18, -.62, .20], PAGE=[1306, 871],
                TEXTS={'edge': ('A', [T('13 TABS  •  REAL COVERS  •  TBR JAR  •  2 THEMES', 'nu', .125, 0, -.167, 3.7, -.951, .002, .001)])}, NIGHTLIGHT=dict(loc=(-4.2, -2.6, 4.6), size=1.4, energy=200, color=(.80, .66, 1)))

def lines3(L, size, c, x, z, y, w, gap=None, glow=0, e=.012, b=.004):
    """A few words on two or three lines, next to the phone."""
    gap = gap or size * 1.16
    for i, t in enumerate(L): soft(text(t, 'fr', size, c, x, z + (len(L) - 1) * gap / 2 - i * gap - size * .32, y, e, b, .97, fit=w, glow=glow))
def liner(x, y, s, c, z0=.03, z1=.755, r=.300):
    """The room seen through the back of a glass jar: the layers of a film have nothing behind them."""
    n = 40; me = bpy.data.meshes.new('liner'); V = [(r * math.cos(math.pi * i / n), r * math.sin(math.pi * i / n), z) for z in (z0, z1) for i in range(n + 1)]; F = [(i, i + 1, n + 2 + i, n + 1 + i) for i in range(n)]; me.from_pydata(V, [], F); me.update(); o = obj('liner', me, mat('liner' + c, c, .9, glow=.42), (x, y, 0)); o.scale = (s,) * 3; return o
@world
def adhdapp():
    def room_(): room(APR, '#FFF6EA', wy=1.3, sf=.95, sh=.34, edge=None); fluted(1.3, 0, 1.42, '#F4A56C')
    def light_(): light(1.3, tint=(1, .92, .82), fill=140)
    def lamp_thing(): moonlamp(-2.12, -.52, .165, 0, 9)
    def props(): coinjar(1.46, -.06, 0, 1.08, 14); liner(1.46, -.06, 1.08, '#F6B98C'); meter(2.12, .34, 0, .98, -10); sprout(-1.62, .02, 0, .74, turn=20); stack(.96, -.68, 3, .13, seed=4); coin((1.98, -.62, .14), .14, (84, 0, -12))
    W = lambda L, c=INKG: ('word', (-1.14, .30, 1.45), .8, 'fly', lambda: lines3(L, .275, c, -1.14, 1.50, .30, 1.12, glow=.5 if c != INKG else 0))
    STK = [('title', (0, .86, 2.80), .7, 'A', lambda: soft(text('ADHD Budget', 'fr', .74, INKG, 0, 2.60, .86, .045, .007, .97, fit=4.3))), ('title', (0, .86, 2.34), .5, 'A', lambda: soft(text('Planner App', 'fr', .46, '#C2431F', 0, 2.20, .86, .030, .005, .98, fit=2.7)))]
    STK += [('seal', (1.62, .50, 1.66), .70, 'A', lambda: seal((1.62, .50, 1.66), .70, 'Free', 'DEMO', TANG, '#FFFFFF', (4, 0, -6)))]
    STK += [('gold', (-.4 + i * .5, -.95, 1.3), .30, 'fly', lambda i=i: coin((-.4 + i * .5, -.95, 1.3), .15, (90, 0, 0))) for i in range(3)]
    STK += [W(L) for L in (["Know what's", 'safe to', 'spend'], ['Log it in', 'a few taps'], ['Paid a bill?', 'You earn', 'a coin'], ['A full jar', 'is your', 'treat'], ['No bank', 'login'], ['Want it?', 'Park it for', '48 hours'], ['Every bill', 'on its day'], ['Spot the subs', 'you forgot'], ['See your', 'debt-free', 'month'])] + [W(['4 themes,', 'light', 'or dark'], '#FFF1D6')]
    return dict(room_=room_, light_=light_, props=props, dev_=lambda: cell('home', (0, -.1, 0), 2.08, 0, 6), lamp_thing=lamp_thing, STK=STK, WALL=('wall',), SHELF=('shelf',), LAMP=[-2.12, -.52, .20], PAGE=[390, 844],
                TEXTS={'edge': ('A', [T(FOOTA, 'nu', .125, 0, -.167, 3.7, -.951, .002, .001)])}, NIGHTLIGHT=dict(loc=(-4.2, -2.6, 4.6), size=1.4, energy=210, color=(.86, .74, 1)))

@world
def adhdplan():
    BUT = '#FADB88'
    def room_(): room(BUT, '#FFFCF1', wy=1.3, sf=.95, sh=.34, edge=None); fluted(1.3, 0, 1.42, '#F2C964')
    def light_(): light(1.3, tint=(1, .97, .86), fill=140)
    def lamp_thing(): moonlamp(2.26, -.64, .135, 0, 6)
    def props(): alarm(1.76, .04, 0, .90, -12, hh=9, mm=0); donut(1.52, -.66, .115, .155, '#EE6E9A', (66, 0, 14))
    W = lambda s, w, c=INKP: ('word', (0, .86, 1.98), .4, 'fly', lambda: soft(text(s, 'fr', .37, c, 0, 1.885, .86, .016, .005, .97, fit=w, glow=.7 if 'late' in s else 0)))
    mini = lambda n, x, z, a: ('mini', (x, .10, z), .56, 'fly', lambda: tablet3('G-' + n, (x, .10, z - .28), .727, .56, .022, .045, .022, a, 0, glow=.34, base=.4, body= '#6B3A58' if 'night' in n else '#F3E3DE', t=.045))
    HB = (-1.80, -.06, 0); note = lambda L, x, z, c: ('note', (x, -.42, z), .5, 'fly', lambda: sticky(L, (x, -.42, z), .50, c, (0, 0, 0), size=.135))
    STK = [('brain', (HB[0], HB[1], .42), .9, 'A', lambda: brain(*HB, 1.0, 14)), ('brain', (HB[0], HB[1], .42), .9, 'fly', lambda: brain(*HB, 1.0, 14, sleepy=True))]
    STK += [('title', (0, .86, 2.82), .7, 'A', lambda: soft(text('ADHD Planner', 'fr', .80, INKP, 0, 2.56, .86, .045, .007, .97, fit=4.5))), ('title', (0, .86, 2.17), .5, 'fly', lambda: soft(text('2027', 'fr', .56, HOTP, 0, 1.98, .86, .034, .005, .98)))]
    STK += [note(L, x, z, c) for L, x, z, c in ((['birthday card', 'for Mia'], -1.98, 1.36, '#FFE27A'), (['book car', 'service'], -1.42, 1.62, '#FF9FBB'), (['ideas for', 'Saturday?'], -1.90, 1.96, '#A9E3D2'), (['return', 'the parcel'], -1.36, 1.10, '#CDB8F0'))]
    STK += [mini(*m) for m in (('blush-cover', -1.76, 1.34, 8), ('berry-cover', -1.76, 1.98, 8), ('plum-cover', 1.76, 1.34, -8), ('plumnight-cover', 1.76, 1.98, -8))]
    STK += [W(s, w) for s, w in (('Tap a date, land on its day', 2.5), ('Months, weeks and days', 2.45), ('32 tools, one tap away', 2.45), ('5 colours, light or dark', 2.45), ('Just one thing a day', 2.4), ('Then your top 3', 2.2), ('Busy head? Dump it here', 2.5), ('A calm plan for the day', 2.45), ('Stuck? Order a boost', 2.4))] + [W('Dark mode for late nights', 2.5, '#FFE9F0')]
    return dict(room_=room_, light_=light_, props=props, dev_=lambda: slate('rose-day', (0, -.02, 0), 1.80, 0, 7), lamp_thing=lamp_thing, STK=STK, WALL=('wall',), SHELF=('shelf',), LAMP=[2.26, -.64, .18], PAGE=[1366, 1024],
                TEXTS={'edge': ('A', [T(FOOTP, 'nu', .118, 0, -.165, 4.1, -.951, .002, .001)])}, NIGHTLIGHT=dict(loc=(-4.2, -2.6, 4.6), size=1.4, energy=210, color=(.86, .74, 1)))
