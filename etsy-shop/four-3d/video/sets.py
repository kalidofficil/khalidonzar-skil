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
