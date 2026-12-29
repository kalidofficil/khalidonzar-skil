# Every photo of the Moonlit Library app listing: a reading room at dusk with a moon window, rainbow books and the app's own shelf decorations, cut out thick. Loaded by world.py.
# W-{P,T,L}-* are whole screens, w-* single cards (shots-moon.mjs): the real app with its own example books. The covers are our own drawings of public-domain books.
import cv2
RA = os.path.join(F4, '../reading-app/src'); _SM = [x[0] for x in json.load(open(RA + '/sample.json'))]
_bk = open(f'{F4}/books.py').read(); _keep = dict(SCENES); exec(compile(_bk.split('def cover_(mood)')[0], 'books', 'exec')); SCENES.clear(); SCENES.update(_keep)
COV = lambda n: f'{RA}/covers/{n:02d}.jpg'; BOOKS = [{'title': t} for t in _SM]; BN = {t: i for i, t in enumerate(_SM)}
INDIGO, VIOLET, CRM, BUTT, PINK, INKM, MINT, SKYB = '#211A55', '#6B4BC4', '#FFF3DC', '#FFD978', '#FF86AD', '#2B1B4D', '#5FD6A0', '#7AB3FF'
RAIN = ['#FF86AD', '#FF6F87', '#FF7F6B', '#FF9A5C', '#FFBB57', '#FFDC6B', '#CFE874', '#8FDF8F', '#4FCB9C', '#52CCC6', '#7AD4F5', '#7AB3FF', '#8F9DFF', '#A98CFF', '#CBA0FF', '#F29BEA']
READ = ['Mansfield Park', 'Anna Karenina', 'Great Expectations', 'North and South', 'Jane Eyre', 'Peter Pan', 'The Sign of Four', 'The Picture of Dorian Gray', 'Dracula', 'Emma', 'The Wonderful Wizard of Oz', 'Frankenstein', 'The Adventures of Sherlock Holmes', 'Wuthering Heights', 'Sense and Sensibility', 'The Count of Monte Cristo', 'Moby-Dick', 'Little Women', 'A Study in Scarlet', 'Pride and Prejudice', 'A Christmas Carol', 'Northanger Abbey', 'Persuasion', "Alice's Adventures in Wonderland", 'The Secret Garden', 'Treasure Island']   # the 26 finished example books, in the app's rainbow order
FIGS = ['plant', 'trailing', 'cat', 'candle', 'vase', 'stack', 'mug', 'lamp', 'frame', 'teddy', 'jar', 'globe', 'monstera', 'cactus', 'sunny', 'lavender', 'camera', 'ghost', 'mushroom', 'bunny', 'frog', 'duck', 'phones', 'drink', 'teapot', 'moonlamp', 'snowglobe', 'clock', 'house', 'capy', 'catnap', 'radio', 'pearl', 'roses']
def rain(i, n=26): return RAIN[min(15, i * 16 // n)]

# ---------- rooms ----------
def paint(stops, z0=0, z1=3.6, glow=.62):
    for o in col.objects:
        if o.name.startswith('wall'): o.data.materials.clear(); o.data.materials.append(vgrad('wallg' + stops[0][1], stops, z0, z1, glow, .95, 1))
def dusk(edge=None, fl=None, wy=1.6, **k): std('#4A3A9C', '#F3B9CF', edge, INKM, fl, wy, **{'tint': (.86, .80, 1), 'key': 215, 'sun': .9, 'amb': .42, 'fill': 115, 'front': 80, **k}); paint([(0, '#E58FB9'), (.34, '#8E63C9'), (.72, '#3E2F8E'), (1, '#251E66')], glow=.40)
def rose(edge=None, fl=None, wy=1.6, **k): std('#FBD3DC', '#FFF6EE', edge, '#8E2A5B', fl, wy, **{'tint': (1, .92, .92), **k})
def lilac_(edge=None, fl=None, wy=1.6, **k): std('#D3C3F7', '#FBF7FF', edge, '#5A3FA0', fl, wy, **{'tint': (.95, .9, 1), **k})
def butter(edge=None, fl=None, wy=1.6, **k): std('#FFDD8F', '#FFF9EA', edge, '#7A4A10', fl, wy, **{'tint': (1, .96, .86), **k})
def mint_(edge=None, fl=None, wy=1.6, **k): std('#A9E3CB', '#FAFFFC', edge, '#1E5C57', fl, wy, **{'tint': (.94, 1, .97), **k})
def sky_(edge=None, fl=None, wy=1.6, **k): std('#A9CFFB', '#F7FBFF', edge, '#2B3A8C', fl, wy, **{'tint': (.93, .96, 1), **k})
def coral_(edge=None, fl=None, wy=1.6, **k): std('#FF9F8C', '#FFF4EA', edge, '#8E2A3B', fl, wy, **{'tint': (1, .9, .86), **k})
def hm(t, sub=None, on='day', **k): d = on == 'dark'; head(t, sub, c=CRM if d else INKM, **{'z': 2.80, 'sc': BUTT if d else '#A82F63', 'wy': 1.6, 'size': .54, **k})

# ---------- things ----------
def fig(k, loc, h=.6, turn=0, t=.075, parent=None, glow=.30, edge='#FFFDF6'):
    """One of the app's own shelf decorations, cut out thick with a cream rim. h = height of its full 240 x 300 drawing; loc = where it stands."""
    p = f'{A}/fig/{k}.png'; q = f'{A}/fig/_{k}.png'; im = cv2.imread(p, cv2.IMREAD_UNCHANGED); H_, W_ = im.shape[:2]; a = im[:, :, 3].astype('f4') / 255; M = (a > .55).astype('u1'); pad = 60
    M = cv2.copyMakeBorder(M, pad, pad, pad, pad, cv2.BORDER_CONSTANT); M = cv2.dilate(M, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (35, 35))); M = cv2.morphologyEx(M, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (45, 45))); cs, _ = cv2.findContours(M, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); cs = sorted(cs, key=cv2.contourArea)[-1:]
    if not os.path.exists(q): rim = np.array([int(edge[i:i + 2], 16) for i in (5, 3, 1)], 'f4'); big = np.zeros((H_ + 2 * pad, W_ + 2 * pad, 4), 'f4'); big[pad:-pad, pad:-pad] = im; al = np.where(big[:, :, 3:] > 140, big[:, :, 3:] / 255, 0); cv2.imwrite(q, (big[:, :, :3] * al + rim * (1 - al)).clip(0, 255).astype('u1'))
    s = h / H_; W2, H2 = (W_ + 2 * pad) * s, (H_ + 2 * pad) * s; P = cs[0].reshape(-1, 2).astype('f8'); n = len(P); K = np.array([P[(np.arange(-7, 8) + i) % n].mean(0) for i in range(0, n, 7)]); low = K[:, 1].max(); c = empty(loc, (R(-3), 0, R(turn)), parent); g = empty((0, 0, (low - (H_ + 2 * pad) / 2) * s), (0, 0, 0), c)
    plate('fig', [((x - (W_ + 2 * pad) / 2) * s, ((H_ + 2 * pad) / 2 - y) * s) for x, y in K], W2, H2, -t / 2, t / 2, picmat(q, .80, glow, .42, .25), min(.014, t * .3), g, 3); c['w'] = (K[:, 0].max() - K[:, 0].min()) * s; return c
def spine(i, x, y, z=0, h=.66, t=.14, n=26, title=None, fs=1.15, lean=0): return tome(None, (x, y, z), h, t, (0, lean, 90), sc=rain(i, n), name=title or READ[i], fs=fs)
def shelfrow(ids, x, y, z, w, seed=1, hs=(.58, .70), t=None, fs=1.15):
    """A run of rainbow books and decorations that fills w exactly. ids: book numbers or decoration names."""
    rnd = random.Random(seed); bw = lambda k: (t or .135) if isinstance(k, int) else {'monstera': .42, 'cat': .36, 'ghost': .33, 'mushroom': .42, 'lavender': .30, 'sunny': .40, 'cactus': .36, 'bunny': .28, 'capy': .40, 'duck': .42, 'frog': .38, 'jar': .28, 'candle': .36, 'teddy': .34, 'mug': .36, 'globe': .34, 'vase': .28, 'camera': .40, 'phones': .40, 'house': .44, 'lamp': .28, 'radio': .42, 'teapot': .46, 'stack': .38, 'drink': .30, 'clock': .38}.get(k, .36)
    tot = sum(bw(k) for k in ids); s = (w - tot) / max(1, len(ids)); X = x - w / 2
    for k in ids:
        b = bw(k); c = X + b / 2 + s / 2
        if isinstance(k, int): spine(k, c, y + .22, z, rnd.uniform(*hs), b * .97, fs=fs)
        else: fig(k, (c, y + .02, z), .62)
        X += b + s
def moonpic(phase=.87, name='moonp'):
    p = f'{A}/cut/_{name}{int(phase * 100)}.png'
    if os.path.exists(p): return p
    N = 900; y, x = np.mgrid[0:N, 0:N].astype('f4'); u, v = (x - N / 2) / (N / 2), (y - N / 2) / (N / 2); im = np.ones((N, N, 3), 'f4') * np.array((255, 232, 176), 'f4')
    for cx, cy, r, d in ((.34, -.30, .17, .10), (.52, .16, .11, .09), (.10, .30, .22, .10), (-.18, -.10, .12, .07), (.28, .62, .09, .08), (-.05, -.58, .10, .08), (-.30, .46, .08, .06)): m = np.clip((r - np.hypot(u - cx, v - cy)) / .02, 0, 1)[..., None]; im *= 1 - m * d
    if phase < 1: off = 2 * (1 - phase) * 1.18; m = np.clip((np.hypot(u - off, v) - 1.0) / .05 + .5, 0, 1)[..., None]; im = im * (1 - m) + np.array((86, 66, 150), 'f4') * m
    _I.fromarray(im.clip(0, 255).astype('u1')).save(p); return p
def moon3(loc, r, phase=.87, glow=1.0, power=0):
    c = empty(loc); plate('moon', [(r * math.cos(2 * math.pi * i / 120), r * math.sin(2 * math.pi * i / 120)) for i in range(120)], 2 * r, 2 * r, -r * .10, r * .10, picmat(moonpic(phase), .5, glow, .8), r * .08, c, 6)
    if power: p = bpy.data.lights.new('mp', 'POINT'); p.energy = power; p.color = (1, .84, .55); p.shadow_soft_size = r * .7; o = bpy.data.objects.new('mp', p); col.objects.link(o); o.location = (loc[0], loc[1] - r * .9, loc[2])
    return c
def archp(w, h, k=48): r = w / 2; return [(-r, 0)] + [(-r * math.cos(math.pi * i / k), h - r + r * math.sin(math.pi * i / k)) for i in range(k + 1)] + [(r, 0)]
def skypic(name, cols, halo, hc=(255, 214, 160), seed=3, stars=90, asp=1.0):
    p = f'{A}/cut/_sky{name}.png'; H_, W_ = 1200, int(1200 * asp); y = np.linspace(0, 1, H_, dtype='f4'); st = [c[0] for c in cols]; rg = [[int(c[1][i:i + 2], 16) for i in (1, 3, 5)] for c in cols]; im = np.repeat(np.stack([np.interp(y, st, [q[j] for q in rg]) for j in range(3)], 1)[:, None], W_, 1).astype('f4'); Y, X = np.mgrid[0:H_, 0:W_].astype('f4'); d = np.hypot(X - halo[0] * W_, Y - halo[1] * H_) / (halo[2] * H_); im += (np.array(hc, 'f4') - im) * (np.exp(-d * d * 1.4) * .75)[..., None]; rnd = random.Random(seed)
    for _ in range(stars): sx, sy, r = rnd.uniform(0, W_), rnd.uniform(0, H_ * .62), rnd.uniform(1.6, 4.6); m = np.clip(r - np.hypot(X - sx, Y - sy), 0, 1)[..., None] if False else 0; cv2.circle(im, (int(sx), int(sy)), max(1, int(r)), (255, 246, 214), -1, cv2.LINE_AA)
    _I.fromarray(im.clip(0, 255).astype('u1')).save(p); return p
def window(x, y, z, w, h, mr=.4, mx=0, mz=None, frame='#5A63D8', cat=True, phase=.87, sky=None, hills=('#6A4AA8', '#4A3590', '#33276E'), fr=.055, power=4, name='n', houses=True):
    """The app's moon window, built for real: an arch with a deep frame, a sky, a glowing moon, three hills and a black cat."""
    c = empty((x, y, z)); mz = mz or h - w * .42; r = w / 2; im = skypic(name, sky or [(0, '#2A2170'), (.45, '#6B45AE'), (.80, '#D879B6'), (1, '#FFB7A8')], (.5 + mx / w, 1 - mz / h, mr * 1.9 / h), asp=w / h)
    q = empty((0, 0, h / 2), (0, 0, 0), c); plate('sky', [(a, b - h / 2) for a, b in archp(w, h)], w, h, -.01, -.01, picmat(im, .35, .72, .9), 0, q); moon3((x + mx, y - .07, z + mz), mr, phase, 1.0, power)
    for i, hc in enumerate(hills): f = lambda u, i=i: h * (.20 - .055 * i) + h * .045 * math.sin(u * (2.3 + i) + i * 1.9 + .6); plate('hill', [(-r + .01, 0)] + [(-r + .01 + (w - .02) * j / 40, f(-1 + j / 20)) for j in range(41)] + [(r - .01, 0)], w, h, -.10 - .05 * i, -.07 - .05 * i, mat('hill' + hc, hc, .9, glow=.12), .006, c)
    M = mat('frm' + frame, frame, .42, coat=.35); P = [(a, 0, b) for a, b in archp(w + 2 * fr, h + fr)]; sweep('frame', [Vector((p[0], -.13, p[2])) for p in P], [fr] * len(P), M, c, 20); sweep('frame2', [Vector((p[0] * (1 + .5 * fr / r), -.02, p[2] * 1.005)) for p in P], [fr * 1.3] * len(P), M, c, 20); box('sill', (w + 5 * fr, .30, .075), M, (0, -.15, -.0375), .02, parent=c)
    if cat: catblack((x + r * .56, y - .22, z), h * .24)
    return c
def catblack(loc, h=.5, turn=0, c='#221A44'):
    """The black cat of the app's window, seen from behind, looking at the moon."""
    g = empty(loc, (0, 0, R(turn))); g.scale = (h,) * 3; M = mat('bcat', c, .55, sheen=.6, coat=.1); lathe('cb', [(0, 0)] + spline([(.30, 0), (.36, .10), (.32, .34), (.20, .56), (.13, .66), (.0, .70)]), M, (0, 0, 0), 48, g); ball((0, 0, .74), .205, M, g, (1.08, .95, .9))
    for s in (-1, 1): plate('ear', [(-.085, 0), (.085, 0), (s * .05, .19)], .2, .2, -.035, .035, M, .015, empty((s * .125, 0, .85), (0, R(-s * -8), 0), g))
    tube([(.26 + .20 * math.sin(t * 1.9), -.10, .06 + .02 * math.sin(t * 3) + .34 * t * t * .6) for t in np.linspace(0, 1.1, 20)], .042, M, g); return g
def lights(x0, x1, z, y, n=14, sag=.16, swags=2, r=.036):
    """The coloured string lights of the app's shelves."""
    P = lambda t: Vector((x0 + (x1 - x0) * t, y, z - sag * abs(math.sin(math.pi * swags * t)))); tube([P(i / 160) for i in range(161)], .006, mat('wireb', '#3A2F7A', .6))
    for i in range(n): c = ('#FF86AD', '#FFD45E', '#5FD6A0', '#6FB5FF', '#B89DFF', '#FF9F68')[i % 6]; ball(P((i + .5) / n) + Vector((0, -.012, -.055)), r, mat('lb' + c, c, .4, glow=1.5), None, (.85, .85, 1.25))
def screen(d, n, r=''): return f'W-{d}-{n}' + (f'-{r}' if r else '')
def ml(n, x, w, turn=0, r='', **k): return lap(screen('L', n, r), x, w, turn, **{'body': '#C9C2F0' if not r else '#F1D3DE', 'keys': '#F7F4FF', 'back': 1.35, 'glow': .72, 'base': .35, **k})
def mp(n, loc, h=1.6, turn=0, lean=7, r='', **k): return phone(screen('P', n, r), loc, h, turn, lean, **{'body': '#C9C2F0', 'glow': .72, 'base': .35, **k})
def mt(n, loc, h=1.4, turn=0, lean=7, r='', **k): return ipad(screen('T', n, r), loc, h, turn, lean, **{'body': '#C9C2F0', 'glow': .72, 'base': .35, **k})
def lab(s, x, y, z, bg=INKM, fg='#FFFFFF', h=.13, rot=0): return pill(s, x, z, y, h, bg, fg, font='nu', rot=rot)
def bay(x0, x1, zs, top, y=1.6, d=.52, wood='#6C5BD0', back='#2A2163', t=.07):
    """One bookcase with a dark back."""
    M = mat('case' + wood, wood, .45, coat=.3); w = x1 - x0; xm = (x0 + x1) / 2; box('cb', (w, .03, top), mat('cbk' + back, back, .85), (xm, y - .02, top / 2), .001)
    for x in (x0, x1): box('cs', (t, d, top), M, (x, y - d / 2, top / 2), .014)
    for z in zs: box('cz', (w - t, d - .01, t), M, (xm, y - d / 2, z - t / 2), .01)
    box('ct', (w + .12, d + .05, t * 1.4), M, (xm, y - d / 2 - .01, top + t * .7), .016)

FACTS = 'WORKS OFFLINE  •  NO SUBSCRIPTION'
def cover_(mood):   # Etsy cuts the sides off in search: words and devices stand in the middle square, only shelves outside it
    d = mood == 'a'
    if d: dusk(FACTS); wood, back, ink, sub, fr = '#6C5BD0', '#251C5C', '#FFF6E4', BUTT, '#7C6BE6'
    else: rose(FACTS); wood, back, ink, sub, fr = '#F08FB0', '#FFF1F3', INKM, '#B8245F', '#F08FB0'
    text('Book Tracker', 'fr', 1.2, ink, 0, 2.63, 1.42 if d else 1.55, .05, .008, .98, fit=4.14, glow=.22 if d else 0); text('READING JOURNAL APP', 'nu', .28, sub, 0, 2.27, 1.42 if d else 1.585, .012, .003, 1.05, fit=3.55, glow=.25 if d else 0)
    window(0, 1.58, .58, 2.30, 1.56, .50, .0, 1.05, fr, cat=False, name='a' + mood, sky=None if d else [(0, '#8FA0F0'), (.5, '#C9A2EA'), (.85, '#FFC1CF'), (1, '#FFDDC4')], hills=('#6A4AA8', '#4A3590', '#33276E') if d else ('#B79AE6', '#9A7BD6', '#7F63C4'))
    for s, A_, B_ in ((-1, [0, 1, 2, 3, 'monstera'], ['cat', 8, 9, 10, 11]), (1, [14, 15, 16, 17, 'lavender'], [20, 21, 22, 'mushroom'])): a, b = (-2.95, -1.42) if s < 0 else (1.42, 2.95); bay(a, b, (.86,), 1.80, wood=wood, back=back); shelfrow(A_, (a + b) / 2, 1.22, .86, 1.36, 3 + s); shelfrow(B_, (a + b) / 2, 1.22, 0, 1.36, 5 + s)
    lights(-2.95, -1.30, 2.09, 1.06, 9, .10, 2); lights(1.30, 2.95, 2.09, 1.06, 9, .10, 2); ml('home', -.34, 2.20, 5, r='' if d else 'day'); mp('library', (1.22, -.34, 0), 1.60, -9, 7, r='day' if d else ''); seal((1.49, -.20, 1.87), .58, 'Free', 'DEMO', '#FF5F7E', '#FFFFFF', (4, 0, -8))
@scene
def thumb_a(): cover_('a')
@scene
def thumb_b(): cover_('b')

def stand(n, x, y, w, turn=0, z=0, **k):
    im = _I.open(f'{A}/cut/{n}.png'); h = w * im.height / im.width; return pop(n, (x, y, z + h / 2 + .06), w, (-8, 0, turn), t=.05, pad=.03, **k)

# ---------- the photos ----------
@scene
def shelves():
    lilac_('SORT THEM BY RAINBOW OR BY DATE. THE APP PLACES EVERY BOOK FOR YOU'); hm('Finish a book, fill a shelf', 'a rainbow of everything you have read'); ledge(1.42, y=1.6, d=.62, w=5.6, wood='#C9A6F2')
    x = -2.40
    for i in range(26): t = .172; tome(None, (x + t / 2, 1.28, 1.42), .62 + .07 * ((i * 5) % 4) / 3, t, (0, 0, 90), sc=rain(i), name=READ[i], fs=1.15); x += t + .0125
    ml('shelves', 0, 1.92, 0, front=-.86, back=1.1)
    for k, x, y, h, a in (('ghost', -1.58, -.05, .82, 8), ('monstera', -2.12, .35, 1.0, 10), ('cat', -1.92, -.45, .62, 12), ('mushroom', 1.60, -.05, .86, -8), ('sunny', 2.14, .35, 1.0, -10), ('frog', 1.98, -.45, .62, -10)): fig(k, (x, y, 0), h, a)
@scene
def inside():
    sky_('ONE BUTTON ADDS A BOOK. EVERY PAGE UPDATES BY ITSELF'); hm('10 cozy pages, one app', z=2.86); ledge(1.30, y=1.6, d=.55, w=5.6, wood='#8FB4F2')
    for i, (k, n) in enumerate((('home', 'Reading room'), ('shelves', 'Shelves'), ('library', 'Library'), ('tbr', 'TBR jar'), ('wish', 'Wishlist'), ('calendar', 'Calendar'), ('series', 'Series'), ('sky', 'Challenges'), ('quotes', 'Quotes'), ('stats', 'Year stats'))):
        r, q = divmod(i, 5); x = (q - 2) * (1.0 if r == 0 else .94); mp(k, (x, 1.22 if r == 0 else .12, 1.30 if r == 0 else 0), 1.22, 0, 6, r='' if (i + r) % 2 == 0 else 'day', body='#DCE6FF'); lab(n, x, 1.0 if r == 0 else -.24, 1.225 if r == 0 else .10, (INKM, '#C22F6B')[(i + r) % 2], '#FFFFFF', .105)
@scene
def find():
    coral_('EXAMPLE COVERS SHOWN. YOURS COME FROM THE FREE OPEN LIBRARY'); hm('Type it, get the cover', 'title, author and pages come with it', sc='#8E1F45')
    for i, (n, l) in enumerate((('find1', '1  Type it'), ('find2', '2  Tap your book'), ('find3', '3  All filled in'))): x = (i - 1) * 1.50; mp(n, (x, (.12, -.14, .12)[i], 0), 1.94, (7, 0, -7)[i], 7); lab(l, x, (-.32, -.60, -.32)[i], .12, (INKM, '#C22F6B', INKM)[i], '#FFFFFF', .115)
@scene
def dash():
    butter('ALL OF IT FROM THE BOOKS YOU LOG. NOTHING TO CALCULATE'); hm('Your whole year at a glance', 'stars, genres, pages and hours', sc='#B8245F')
    pop('w-genres', (-1.28, .62, 1.52), 2.04, (-4, 0, 6), t=.06, pad=.035, edge='#FF86AD'); pop('w-months', (1.12, .62, 1.52), 2.32, (-4, 0, -6), t=.06, pad=.035, edge='#7AB3FF')
    for i in range(5): pop(f'w-t{i}-day', ((i - 2) * .875, -.20 - .05 * (i % 2), .225), .83, (-8, 0, 0), t=.05, pad=.022, edge=('#FFD45E', '#FF86AD', '#5FD6A0', '#B89DFF', '#6FB5FF')[i])
@scene
def tbr():
    mint_('FILTER BY MOOD, GENRE OR LENGTH FIRST, IF YOU LIKE'); hm("Can't choose? Shake the jar", 'it picks your next read', sc='#A82F63'); slips(-1.45, .12, 0, 1.80, lid='#FF86AD', label='read me next', n=36)
    for x, y, r, c in ((-.62, -.52, 20, '#FF9A5C'), (-2.25, -.55, -30, '#CFE874'), (-.80, -.22, 70, '#8F9DFF')): box('slip', (.32, .13, .02), mat('slip' + c, c, .8), (x, y, .012), .006, (0, 0, R(r)))
    mp('tbr', (.20, -.02, 0), 2.0, 3, 7, r='day'); tome(BN['The Time Machine'] if 'The Time Machine' in BN else 34, (1.62, .18, 0), 1.62, .20, (-7, 0, -10)); lab('tonight you read', 1.62, -.50, .125, '#C22F6B', '#FFFFFF', .12)
@scene
def bookpage():
    rose('HALF STARS, SPICE, MOODS, TROPES, DATES, FORMAT AND YOUR OWN SHELVES'); hm('Remember how it felt', 'a page for every book: review, quotes, diary'); mt('book', (.52, .20, 0), 1.86, -4, 8, r='day', body='#F1D3DE'); tome(BN['Pride and Prejudice'], (-1.62, .10, 0), 1.56, .24, (-7, 0, 14)); fig('roses', (-2.24, -.42, 0), .66, 12); fig('mug', (-.92, -.62, 0), .52, 6)
@scene
def ratings():
    lilac_('TAP A STAR TWICE FOR A HALF. SPICE IS OPTIONAL'); hm('Half stars and spice', 'rate it exactly how you mean it'); tome(BN['Emma'], (-1.48, .25, 0), 1.86, .24, (-7, 0, 14))
    for i in range(5):
        x = -.18 + i * .56
        if i == 4: star3((x, .30, 1.76), .27, '#D9CDF6', (-4, 0, 0), m=mat('dim', '#CDBEF0', .6)); star3((x, .26, 1.76), .27, '#FFC23C', (-4, 0, 0), half=True)
        else: star3((x, .30, 1.76), .27, '#FFC23C', (-4, 0, 0))
        heart((x, .20, .86), .40, '#FF4F7B' if i < 2 else '#E3D3F7', (0, 0, 0), True)
    lab('4.5 stars', .94, .10, 1.36, INKM, '#FFFFFF', .14); lab('spice 2 of 5', .94, .10, .42, '#C22F6B', '#FFFFFF', .14)
@scene
def many():
    sky_('PASTE A LIST OF TITLES, OR EXPORT A CSV FILE FROM YOUR OLD BOOK APP'); hm('Bring your books with you', 'no need to type them one by one'); mp('many', (-1.15, .02, 0), 2.10, 7, 7, body='#DCE6FF'); mp('backup', (.42, -.10, 0), 2.10, -3, 7, body='#DCE6FF'); z = 0
    for i, (n, t) in enumerate((('Little Women', .20), ('Dracula', .16), ('Emma', .17), ('Moby-Dick', .21), ('Jane Eyre', .18), ('Peter Pan', .13))): c = empty((1.84 + .04 * (-1) ** i, .05, z + t / 2), (0, 0, R((-6, 5, -3, 7, -5, 3)[i]))); g = empty((0, 0, 0), (0, R(-90), 0), c); g2 = empty((0, 0, 0), (0, 0, R(90)), g); tome(None, (0, 0, -.45), .90, t, (0, 0, 0), g2, sc=RAIN[(1, 4, 5, 10, 12, 15)[i]], name=n, fs=1.05); z += t + .002
    fig('catnap', (1.86, 0, z), .74, -4)
@scene
def session():
    dusk('THE MINUTES GO STRAIGHT INTO YOUR READING CALENDAR'); hm('Light a candle and read', 'with rain, a fireplace, waves or a night garden', 'dark'); window(-1.42, 1.58, .74, 1.42, 1.42, .33, .12, .92, '#7C6BE6', cat=False, name='s'); mp('session', (.12, -.16, 0), 2.10, 0, 7)
    lathe('cplate', [(0, 0), (.42, 0), (.50, .05), (.48, .06), (.38, .03), (0, .03)], mat('cpl', '#C58BD6', .3, coat=.6), (-1.42, -.18, 0)); lathe('cwax', [(0, .03), (.17, .03), (.17, .98), (.155, 1.0), (.12, .975), (0, .965)], mat('cwx', '#FFF1DC', .45, sss=.35), (-1.42, -.18, 0)); flame3(-1.42, -.18, .98, 1.5)
    tome(BN['The Strange Case of Dr Jekyll and Mr Hyde'], (1.50, .15, 0), 1.20, .20, (-7, 0, -12)); fig('catnap', (1.72, -.60, 0), .72, -8); fig('mug', (.98, -.66, 0), .46, 0)
def flame3(x, y, z, s=1):
    f = bpy.data.materials.new('flame3'); f.use_nodes = True; e = f.node_tree.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value = rgb('#FFB347'); e.inputs[1].default_value = 1.6; f.node_tree.links.new(e.outputs[0], f.node_tree.nodes['Material Output'].inputs[0]); g = empty((x, y, z)); g.scale = (s,) * 3; lathe('wick', [(0, 0), (.009, 0), (.009, .05), (0, .05)], mat('wick', '#2A1A14', .9), (0, 0, 0), 12, g); lathe('fl', [(0, .035)] + [(.052 * math.sin(math.pi * u ** .62) ** .9 * (1 - .25 * u) + .0002, .035 + .185 * u) for u in [i / 40 for i in range(1, 40)]] + [(0, .22)], f, (0, 0, 0), 32, g)
    p = bpy.data.lights.new('fp', 'POINT'); p.energy = 9; p.color = (1, .66, .34); p.shadow_soft_size = .08; o = bpy.data.objects.new('fp', p); col.objects.link(o); o.location = (x, y - .05, z + .42 * s)
@scene
def cal():
    coral_('PAGES, MINUTES LISTENED AND THE DAY YOU FINISHED'); hm('Every reading day counts', 'tap a day to add pages or minutes', sc='#8E1F45'); ml('calendar', -.42, 2.54, 4, body='#F1D3DE', back=1.4); mp('calendar', (1.52, -.30, 0), 1.62, -9, 7, r='day', body='#F1D3DE')
@scene
def series():
    butter('TAP AN EMPTY PLACE TO ADD THE MISSING BOOK'); hm('Which one comes next?', 'see your place in every series', sc='#B8245F'); ledge(1.36, y=1.6, d=.60, w=5.6, wood='#F2B45C')
    for i, t in enumerate(('A Study in Scarlet', 'The Sign of Four', 'The Adventures of Sherlock Holmes', None, 'The Hound of the Baskervilles')):
        x = (i - 2) * .92
        if t: tome(BN[t], (x, 1.25, 1.36), .96, .15, (-6, 0, 0)); 
        else: c = empty((x, 1.25, 1.84), (R(-6), 0, 0)); slab('gap', .64, .95, .04, 0, .02, mat('gapm', '#FFF3D2', .8), .004, c); text('?', 'fr', .52, '#D98A1F', 0, -.17, -.004, .02, .004, parent=c)
        lab(('book 1', 'book 2', 'book 3', 'missing', 'book 5')[i], x, .96, 1.30, ('#1E7A55', '#1E7A55', '#1E7A55', '#C22F6B', INKM)[i], '#FFFFFF', .10)
    stand('w-ser0-day', -.96, .22, 1.50, 4, edge='#FF86AD'); stand('w-ser1-day', .92, .10, 1.86, -4, edge='#7AB3FF')
CATS = [((x - 60) / 100, (60 - y) / 100) for x, y in ((20, 28), (40, 50), (80, 50), (100, 28), (102, 82), (60, 104), (18, 82))]   # the app's own drawing
@scene
def sky():
    dusk('34 READING PROMPTS IN 6 CONSTELLATIONS'); hm('Read a prompt, light a star', 'the night cat is complete', 'dark'); P = [(-1.40 + x * 1.62, 1.30, 1.44 + z * 1.62) for x, z in CATS]; M = mat('cline', '#FFE9B0', .5, glow=1.2)
    for a, b in zip(P, P[1:] + P[:1]): tube([a, b], .011, M)
    for p in P: star3((p[0], p[1] - .06, p[2]), .125, '#FFD978', (0, 0, 0), m=mat('lit', '#FFD978', .4, glow=.95))
    rnd = random.Random(4); [ball((rnd.uniform(-2.6, 2.6), 1.52, rnd.uniform(.5, 2.3)), rnd.uniform(.008, .018), mat('tiny', '#FFF3DC', .5, glow=1.4)) for _ in range(46)]
    mt('sky', (.88, .10, 0), 1.72, -5, 8); catblack((-1.42, -.10, 0), .58); fig('moonlamp', (-2.20, .1, 0), .74, 8)
@scene
def cards():
    rose('POST SIZE OR STORY SIZE, SAVED AS A PICTURE'); hm('Pretty cards to share', 'your year, your month, a book or a quote')
    for i, (k, n) in enumerate((('year', 'my year'), ('month', 'my month'), ('book', 'just finished'), ('quote', 'a quote'))):
        x = (i - 1.5) * 1.20; im = _I.open(f'{A}/cut/w-card-{k}.png'); h = 1.12 * im.height / im.width; c = empty((x, (.18, .02, .02, .18)[i], h / 2 + .01), (R(-8), 0, R((8, 3, -3, -8)[i]))); slab('pc', 1.16, h + .04, .05, 0, .04, mat('pce', '#FFFFFF', .5, coat=.2), .008, c); slab('pf', 1.12, h, .04, -.0014, -.0014, picmat(f'{A}/cut/w-card-{k}.png', .6, .42, .45, .06), 0, c); lab(n, x, (-.32, -.48, -.48, -.32)[i], .12, (INKM, '#C22F6B')[i % 2], '#FFFFFF', .12)
@scene
def wish():
    mint_('MUST HAVE, SOON OR SOMEDAY. ONE TAP WHEN YOU GOT IT'); hm('A wishlist that adds up', 'prices and release dates in one place', sc='#A82F63'); ml('wish', -.62, 2.34, 6, r='day', back=1.4)
    for t, x, y, a, s, d in (('A Room with a View', 1.12, -.10, -4, '$12', 'Jan 22'), ('Villette', 1.96, .10, -12, '$11', 'Feb 19')): tome(BN[t], (x, y, 0), 1.18, .17, (-7, 0, a)); lab(d, x, y - .28, .125, '#C22F6B', '#FFFFFF', .12); lab(s, x + .02, y - .05, 1.36, BUTT, INKM, .17)
@scene
def stats():
    sky_('BOOKS BY MONTH, READING DAYS, GENRES, FORMATS, AUTHORS AND MORE'); hm('26 books, month by month', 'your year in color', sc='#C22F6B'); V = [1, 2, 3, 2, 2, 2, 3, 2, 2, 3, 2, 2]; C = ['#F2558A', '#F2607A', '#FF8A4C', '#FFB23E', '#F7CF4A', '#7FD070', '#3FC08C', '#55B8E8', '#5E9BF2', '#7C86F2', '#A07BEE', '#E07BDD']
    bars3(-1.02, .62, V, .19, .036, 1.70, C, [''] * 12, '#FFFFFF', 0, .24)
    for i, m in enumerate('JFMAMJJASOND'): text(m, 'nu', .115, '#FFFFFF', -1.02 + (i - 5.5) * .226, .05, .47, .004, .001); text(str(V[i]), 'nu', .125, '#FFFFFF', -1.02 + (i - 5.5) * .226, V[i] / 3 * 1.70 - .12, .47, .004, .001)
    ml('stats', 1.36, 1.62, -8, r='day', back=1.4)
ROOMS_ = (('', 'Midnight'), ('forest', 'Forest cabin'), ('plum', 'Plum velvet'), ('sea', 'Deep sea'), ('day', 'Rose morning'), ('linen', 'Linen and sage'))
@scene
def rooms():
    lilac_('CHANGE IT ANY TIME IN SETTINGS. YOUR BOOKS STAY WHERE THEY ARE'); hm('Six rooms to read in', 'dark for the night, light for the day')
    box('bench', (4.9, .62, .40), mat('bench', '#B79AF0', .45, coat=.3), (0, .24, .20), .05)
    for i, (r, n) in enumerate(ROOMS_): x = (i - 2.5) * .775; f = i in (1, 4); y = (.34, .10, .34, .10, .34, .10)[i]; mp('home', (x, y, .40), 1.60, 0, 7, r=r, body=('#C9C2F0', '#C79A6E', '#C98BB0', '#6FA9B8', '#F1D3DE', '#D9C9A4')[i]); lab(n, x, -.13, .30 - .16 * (i % 2), INKM if i % 2 == 0 else '#C22F6B', '#FFFFFF', .086)
@scene
def decor():
    butter('KEEP THEM ALL OR CHOOSE YOUR FAVORITES'); hm('34 little shelf friends', '12 of them are earned by reading', sc='#B8245F'); F = FIGS; k = 0
    for z, n, h in ((1.62, 12, .60), (.86, 11, .66), (0, 11, .72)):
        if z: ledge(z, y=1.6 if z > 1 else 1.25, d=.46, w=5.6, wood='#F6BE6A')
        for j in range(n): fig(F[k], ((j - (n - 1) / 2) * 4.72 / n, 1.30 if z > 1 else (.95 if z else .15), z), h, 0); k += 1
@scene
def devices():
    dusk('NO SYNC BETWEEN DEVICES: MOVE YOUR LIBRARY WITH A BACKUP FILE'); hm('Works where you read', 'offline, private, no account', 'dark'); ml('home', -.62, 2.34, 6, back=1.4); mt('library', (1.36, .10, 0), 1.36, -9, 9, r='day'); mp('tbr', (.92, -.62, 0), 1.12, -3, 9); lights(-2.7, 2.7, 2.32, 1.5, 26, .10, 6)
@scene
def info():
    rose('QUESTIONS? SEND US A MESSAGE, WE ARE HAPPY TO HELP'); hm('Good to know', z=2.80); c = empty((0, .6, 1.26)); slab('inf', 4.7, 2.52, .1, 0, .05, mat('infb', '#FFFDFB', .6), .01, c); z = 1.03
    for k, t, ls in (('#FF5F7E', 'What you get', ['A PDF guide with your private app link, and an offline copy of the app. Nothing is shipped.']), ('#FFC23C', 'How it opens', ['In your browser on phone, tablet or computer. Add it to your home screen like an app.', 'It is not in the App Store or on Google Play.']), ('#3FC08C', 'Where your books live', ['On your own device, not on our servers. Devices do not sync: save a backup file and open it', 'on the other one.']), ('#5E9BF2', 'Covers', ['You need the internet to search for books and covers. In our photos you see example covers', 'we made for classic books. Yours come from the free Open Library, or from your own photo.']), ('#A07BEE', 'How it was made', ['Designed by The QuietWins Studio with the help of AI tools. The screens are real, the room is a 3D render.'])):
        ball((-2.12, -.02, z + .035), .066, mat('dot' + k, k, .3, coat=.6), c, (1, .35, 1)); text(t, 'nu', .132, INKM, -1.94, z, -.002, .003, .001, align='LEFT', parent=c); z -= .178
        for l in ls: text(l, 'n7', .098, '#4A3A66', -1.94, z, -.002, .001, .0003, align='LEFT', parent=c, fit=4.1); z -= .150
        z -= .070

# ---------- the rooms of the two films (see video/moon-film.py): a white screen where the real app plays ----------
def fl(n, w=3.10): ml(n, 0, w, 0, front=-.62, back=1.12)
def f_home(): dusk(None, wy=1.7); hm('Finish a book, fill a shelf', None, 'dark', z=2.84, wy=1.7); lights(-2.9, 2.9, 2.60, 1.60, 24, .10, 6); fl('white', 3.10)
def f_lib(): coral_(None, wy=1.7); hm('Every book gets a page', None, z=2.84, wy=1.7); fl('white', 3.10)
def f_stats(): sky_(None, wy=1.7); hm('Your year in color', None, z=2.84, wy=1.7); fl('white', 3.10)
def f_rooms(): lilac_(None, wy=1.7); hm('Six rooms to read in', None, z=2.84, wy=1.7); fl('white', 3.10)
def ph(): mp('white', (0, -.30, 0), 2.30, 0, 7)
def f_add(): rose(None, wy=1.7); hm('Type it, get the cover', None, z=2.84, wy=1.7); ph(); tome(BN['Emma'], (-1.50, .20, 0), 1.46, .22, (-7, 0, 14)); fig('roses', (-2.20, -.30, 0), .66, 10); fig('mushroom', (1.36, -.10, 0), .86, -8); fig('cat', (2.02, .05, 0), .92, -10)
def f_jar(): mint_(None, wy=1.7); hm("Can't choose? Shake the jar", None, z=2.84, wy=1.7); ph(); slips(-1.56, .12, 0, 1.62, lid='#FF86AD', label='read me next', n=36); tome(BN['The Time Machine'], (1.52, .18, 0), 1.46, .20, (-7, 0, -12))
def f_candle():
    dusk(None, wy=1.7); hm('Read by candlelight', None, 'dark', z=2.84, wy=1.7); ph(); lathe('cplate', [(0, 0), (.42, 0), (.50, .05), (.48, .06), (.38, .03), (0, .03)], mat('cpl', '#C58BD6', .3, coat=.6), (-1.52, -.05, 0)); lathe('cwax', [(0, .03), (.17, .03), (.17, .98), (.155, 1.0), (.12, .975), (0, .965)], mat('cwx', '#FFF1DC', .45, sss=.35), (-1.52, -.05, 0)); flame3(-1.52, -.05, .98, 1.5)
    tome(BN['The Strange Case of Dr Jekyll and Mr Hyde'], (1.50, .18, 0), 1.40, .20, (-7, 0, -12)); fig('mug', (1.98, -.42, 0), .46, -6)
def f_rate():
    butter(None, wy=1.7); hm('Rate it exactly', None, z=2.84, wy=1.7); ph(); tome(BN['Emma'], (-1.52, .20, 0), 1.46, .22, (-7, 0, 14)); [star3((1.14 + i * .34, .40, 1.62 - .10 * (i % 2)), .17, '#FFC23C', (-4, 0, 0)) for i in range(4)]; [heart((1.30 + i * .52, .30, 1.02), .40, '#FF4F7B', (0, 0, 0), True) for i in range(2)]; fig('candle', (1.60, -.05, 0), .66, -8)
def f_end():
    dusk('WORKS OFFLINE  •  NO SUBSCRIPTION  •  NO ACCOUNT', wy=1.7); hm('Moonlit Library', 'a cozy book tracker app', 'dark', z=2.84, wy=1.7); lights(-2.9, 2.9, 2.20, 1.60, 24, .10, 6)
    yield lambda: ml('home', -.46, 2.50, 5, back=1.12)
    yield lambda: mp('library', (1.36, -.30, 0), 1.62, -9, 7, r='day')
    yield lambda: fig('cat', (-2.10, -.42, 0), .66, 10)
    yield lambda: fig('mushroom', (2.16, .10, 0), .80, -10)
    yield lambda: seal((1.80, -.30, 1.86), .68, 'Free', 'DEMO', '#FF5F7E', '#FFFFFF', (4, 0, -8))
FILM = dict(home=f_home, lib=f_lib, stats=f_stats, rooms=f_rooms, add=f_add, jar=f_jar, candle=f_candle, rate=f_rate, end=f_end)
exec(open(f'{F4}/moonlib.py').read())   # the old library at night: thumbnails lib_* and the reading-room photo
