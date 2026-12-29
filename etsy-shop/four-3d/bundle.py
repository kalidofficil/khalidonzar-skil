# Every photo of the Reading Bundle listing: a warm coral reading corner where the five products stand together. Loaded by world.py.
# M-L-* = the Moonlit tracker, B-L-* = the Cozy tracker, J-* = the GoodNotes journal, K-* = the printable journal: always the real pages with example books.
_bk = open(f'{F4}/books.py').read(); _keep = dict(SCENES); exec(compile(_bk.split('def cover_(mood)')[0] + 'def barcode' + _bk.split('def barcode')[1].split('@scene')[0], 'books', 'exec')); SCENES.clear(); SCENES.update(_keep)
CORAL, CRM, PLUMI, BUTT, TEAL, NAVY, EMER = '#EE7A5F', '#FFF3E4', '#4A1732', '#FFD27A', '#2F7F79', '#1B2547', '#123F31'
OAK = '#E2AE74'
def coral(edge=None, fl='#E0694F', **k): std(CORAL, '#FFF1E2', edge, '#B5432B', fl, **{'tint': (1, .86, .76), 'key': 255, 'sun': 1.5, 'fill': 125, 'front': 85, **k})
def cream(edge=None, fl='#F6D9BE', **k): std('#FBE7D0', '#FFFBF5', edge, '#B5432B', fl, **{'tint': (1, .93, .84), **k})
def teal(edge=None, fl='#256A66', **k): std('#2F7F79', '#FFF1E2', edge, '#1E5C57', fl, **{'tint': (.86, .97, .95), 'key': 250, 'sun': 1.3, 'fill': 125, 'front': 85, **k})
def night_(edge=None, fl='#1A2350', **k): std('#26305F', '#E9DDF3', edge, '#3A2F7A', fl, **{'tint': (.86, .86, 1), 'key': 235, 'sun': 1.0, 'amb': .45, 'fill': 120, 'front': 85, **k})
def hr(t, sub=None, on='dark', **k): d = on == 'dark'; head(t, sub, c=CRM if d else PLUMI, **{'z': 2.80, 'sc': BUTT if d else '#D4482E', **k})
def jr(name, loc, h=1.6, turn=0, lean=7, body='#F3E3DE', **k): bz = .055; W = (h - 2 * bz) * 1366 / 1024 + 2 * bz; return tablet3('J-' + name, loc, W, h, bz, .11, .055, turn, lean, body, t=.06, **k)
def moonl(name, x, w, turn=0, dz=0, **k):
    g = lap('M-L-' + name, x, w, turn, **{'body': '#3A4270', 'keys': '#232A4C', 'back': 1.1, **k}); q = g
    while q.parent: q = q.parent
    q.location.z += dz; return g
def sheet_(k, loc, h, rot=(-6, 0, 0), parent=None, glow=.22, t=.006, bend=True):
    """One printed page (US Letter)."""
    w = h * 8.5 / 11; c = empty(loc, tuple(R(a) for a in rot), parent); slab('pg', w, h, .006, 0, t, mat('pgp', '#FFFEFA', .8), .001, c); slab('pf', w, h, .006, -.0014, -.0014, picmat(page('K-' + k), .74, glow, .55, .05), 0, c); c['wh'] = (w, h); return c
def binder(k, loc, h, rot=(-7, 0, 0), color=EMER, parent=None, t=.13, n=15, ring='#E9BE5A'):
    """The printed journal, ring-bound at home. loc = middle of the bottom edge."""
    w = h * 8.5 / 11; g = empty(loc, tuple(R(a) for a in rot), parent); q = empty((0, 0, h / 2), (0, 0, 0), g); slab('bb', w + .03, h + .03, .03, t - .02, t, mat('bd' + color, color, .6), .005, q); box('bp', (w - .02, t - .025, h - .02), mat('pages', '#FBF1E3', .9, bump=(90, .3, .004)), (.004, t / 2, 0), .002, parent=q)
    slab('bf', w, h, .02, -.012, .004, mat('bd' + color, color, .6), .003, q); slab('bfp', w - .002, h - .002, .02, -.0135, -.0135, picmat(page('K-' + k), .74, .24, .42, .25), 0, q); M = goldm(ring, .22)
    for i in range(n):
        z = (i / (n - 1) - .5) * h * .90; a = [2 * math.pi * j / 24 for j in range(25)]; tube([(-w / 2 + .035 + .075 * math.cos(b), t / 2 + (.5 * t + .045) * math.sin(b), z) for b in a], .0085, M, q)
    g['w'] = w; return g

def title_(ink, sub):   # close to the wall, so the shadow of the title stays under its own letters
    text('Reading Bundle', 'fr', .925, ink, 0, 2.771, 1.70, .05, .008, .97, fit=5.02); text('BOOK TRACKERS  +  READING JOURNALS', 'nu', .226, sub, 0, 2.415, 1.70, .008, .002, 1.02, fit=4.74)
def cover_(mood):   # Etsy cuts the sides off in search: words and products all stand in the middle square, only props outside it
    foot = 'GOOGLE SHEETS  •  GOODNOTES  •  PRINTABLE'
    if mood == 'a': coral(foot, None, wy=1.95); ink, sub, bg, fg = CRM, PLUMI, PLUMI, BUTT
    else: teal(foot, None, wy=1.95); ink, sub, bg, fg = CRM, BUTT, '#C93F2B', CRM
    for w, z in (('Reading', 2.69), ('Bundle', 2.00)): text(w, 'fr', .99, ink, 0, z, 1.70, .05, .008, .97, fit=3.3)
    text('BOOK TRACKERS + READING JOURNALS', 'nu', .215, sub, 0, 1.705, 1.70, .008, .002, 1.0, fit=3.4)
    lap('B-L-shelves', -.87, 1.76, 8, body='#EFD3DB', keys='#FFFFFF', back=1.12, front=-.62); moonl('gallery', .87, 1.76, -8, front=-.62, back=1.12, dz=.012)
    jr('rose-shelf', (.02, -.70, 0), .95, 0, 9); binder('emerald-1', (-1.24, -.62, 0), .98, (-8, 0, 10)); jr('midnight-review', (1.21, -.64, 0), .72, -10, 9, '#2B2F55')
    seal((0, -.10, 1.24), .70, '5 in 1', 'BUNDLE', bg, fg)
    tome(18, (-2.20, .10, 0), .82, .14, (-7, 0, 12)); zz = pile([(28, .16), (12, .14)], 2.18, .10, 0, .52, 3, 3); cat3(2.18, .08, zz, .38, 6)
@scene
def thumb_a(): cover_('a')
@scene
def thumb_b(): cover_('b')

def lab(s, x, y, z, bg=PLUMI, fg='#FFFFFF', h=.135): return pill(s, x, z, y, h, bg, fg, font='nu')
def num(n, x, y, z, bg=PLUMI, fg=BUTT, r=.15): c = empty((x, y, z)); plate('num', [(r * math.cos(2 * math.pi * i / 64), r * math.sin(2 * math.pi * i / 64)) for i in range(64)], 2 * r, 2 * r, -.03, .03, mat('nm' + bg, bg, .3, coat=.5), .012, c); text(str(n), 'fr', r * 1.35, fg, 0, -r * .44, -.032, .004, .001, parent=c); return c
def pencil(p0, p1, c='#F4B94A'): return stylus(p0, p1, .036, c)
def moon_(loc, r=.4, c='#F9D98C', rot=(0, 14, 0)):
    g = empty(loc, tuple(R(a) for a in rot)); P = [(r * math.cos(a), r * math.sin(a)) for a in np.linspace(R(52), R(308), 60)]; cx = r * .50; x1, y1 = P[-1]; r2 = math.hypot(x1 - cx, y1); b0 = math.atan2(y1, x1 - cx); P += [(cx + r2 * math.cos(a), r2 * math.sin(a)) for a in np.linspace(2 * math.pi + b0, -b0, 50)[1:-1]]
    plate('moon3', P, 2 * r, 2 * r, -r * .16, r * .16, mat('moon' + c, c, .32, coat=.5, glow=.35), r * .13, g, 6); return g
def lamp_(x, y, z=0): candle(x, y, .11, .26)

@scene
def five():
    cream('TWO BOOK TRACKERS, TWO DIGITAL JOURNALS, ONE PRINTABLE', None, wy=1.7); hr('Five products, one bundle', None, 'day', wy=1.7, z=2.84); ledge(1.36, y=1.5, d=.85, w=4.9, wood=OAK)
    for i, (x, k) in enumerate(((-1.16, 'B-L-dash'), (1.16, 'M-L-gallery'))):
        c = empty((x, .92, 2.02), (R(-3), 0, R(-6 if x > 0 else 6))); slab('wb', 1.86, 1.26, .05, 0, .05, mat('wbe' + str(i), ('#EFD3DB', '#2B3260')[i], .4, .4), .008, c); slab('wf', 1.79, 1.19, .03, -.0014, -.0014, picmat(page(k), .6, .42, .45, .08), 0, c)
    jr('blush-shelf', (-1.50, .08, 0), 1.06, 6, 7); jr('forest-review', (.06, .08, 0), 1.06, 0, 7, '#23402F'); binder('navy-1', (1.62, .10, 0), 1.10, (-7, 0, -8), NAVY)
    for n, t, x, y, z in ((1, 'Cozy Library tracker', -1.16, .50, 1.475), (2, 'Moonlit Library tracker', 1.16, .50, 1.475), (3, 'Digital journal, light', -1.50, -.40, .115), (4, 'Digital journal, dark', .06, -.40, .115), (5, 'Printable journal', 1.62, -.40, .115)): lab(f'{n}  {t}', x, y, z, PLUMI if n < 5 else '#C93F2B', CRM, .118)
@scene
def ways():
    coral('USE ONE OR USE ALL OF THEM: THEY ARE ALL YOURS', None, wy=1.7); hr('Type it, write it, print it', 'pick the way you like to log a book', wy=1.7, z=2.80)
    lap('B-L-dash', -1.52, 1.55, 8, body='#EFD3DB', keys='#FFFFFF', back=1.2, front=-.30); jr('rose-review', (.02, .12, 0), 1.24, 0, 8); pencil((.60, -.36, .30), (.86, -.52, .90), '#FFFFFF'); sheet_('cream-4', (1.98, .44, .72), 1.36, (-7, 9, -8)); sheet_('cream-24', (1.44, .20, .72), 1.36, (-7, -4, -4))
    for t, s, x in (('TYPE', 'Google Sheets, Excel', -1.55), ('WRITE', 'GoodNotes, Notability', .02), ('PRINT', 'US Letter, A4, A5', 1.64)): lab(t, x, -.28, 1.72, BUTT, PLUMI, .19); lab(s, x, -.66, .125, PLUMI, CRM, .118)
@scene
def cozy():
    cream('COZY LIBRARY: 13 TABS, WITH A BLUSH AND A NIGHT THEME', None); hr('Shelves that fill themselves', 'type a book once, every tab updates', 'day', z=2.80); book('shelves', -.02, 2.62, 0)
    pop('b-read', (-1.98, -.20, 1.42), .74, (-6, 0, 10), t=.05, pad=.035, edge='#FFFFFF'); pop('b-pages', (1.98, -.20, 1.42), .74, (-6, 0, -10), t=.05, pad=.035, edge='#FFFFFF')
    tome(18, (-2.02, -.10, 0), .82, .14, (-7, 0, 12)); zz = pile([(28, .16), (12, .14)], 1.94, -.28, 0, .90, 3, 3); cat3(1.84, -.32, zz, .60, 6)
@scene
def moonlit():
    night_('MOONLIT LIBRARY: 15 TABS IN DARK MODE', None); hr('The Moonlit Library', 'the same easy log, made for the night', z=2.80, sc='#F2B8C6'); moonl('shelves', -.60, 2.50, 4); ipad('M-T-gallery', (1.42, -.24, 0), 1.34, -8, 9, '#3A4270')
    moon_((1.98, .60, 2.12), .30)
    for x, z, s in ((-2.10, 2.14, .085), (-2.30, 1.80, .055), (1.42, 2.18, .055), (1.30, 1.84, .04), (-1.78, 2.40, .05)): star3((x, .5, z), s, '#F9D98C')
@scene
def goals():
    night_('MOONLIT LIBRARY: THE MONTHLY GOALS AND MOOD BOARD TABS', None); hr('Fill the moon every month', 'a book goal and a page goal', z=2.80, sc='#F2B8C6'); pop('m-goals', (-1.02, .32, 1.13), 2.34, (-5, 0, 5), t=.06, pad=.05, edge='#CDB6EA'); pop('m-book', (1.32, .10, 1.03), 1.78, (-5, 0, -7), t=.06, pad=.05, edge='#F2B8C6')
    for i, u in enumerate((.42, .30, .20)): star3((1.52 + i * .30, .5, 2.20 + .12 * (i == 1)), .07 - .008 * i, '#F9D98C')
@scene
def isbn_():
    coral('WORKS IN BOTH TRACKERS. NO COVER THERE? PASTE A PICTURE LINK', None); hr('Type the ISBN, get the cover', 'it comes from the free Open Library', z=2.80)
    ledge(.52, d=.9, wood=OAK); c = tome(12, (-1.35, .82, .52), 1.50, .20, (-5, 0, 0), title=False); b = empty((-1.35, .60, 1.27), (R(-5), 0, 0)); cc = ccol(12); slab('bback', 1.0, 1.5, .012, -.012, 0, mat('cloth' + cc, cc, .62, bump=(150, .16, .003), sheen=.2, coat=.1), .004, b); q = empty((.10, -.02, -.40), (0, 0, 0), b); barcode(q, .72)
    for i, w in enumerate((.74, .78, .70, .76, .42)): box('ln', (w, .003, .02), mat('lnc', '#E9B3C2', .6), (-.41 + w / 2, -.0135, .52 - i * .085), .001, parent=b)
    arrow((-.60, .30, 1.45), (.46, .30, 1.45), BUTT, .042, .22); tome(12, (1.25, .75, .52), 1.62, .20, (-5, 0, -10)); pop('b-row', (0, -.35, .27), 4.25, (-8, 0, 0), t=.05, pad=.045, edge='#FFFFFF')
@scene
def tbr_():
    teal('PICK A MOOD AND A PAGE LIMIT, OR LET IT SURPRISE YOU', None); hr("Can't choose? Ask the jar", 'it picks your next read', z=2.80); slips(-1.45, .15, 0, 1.72, label='TBR', n=34)
    for x, y, z, r, c in ((-.72, -.55, .012, 20, '#F7C6CF'), (-2.2, -.6, .012, -30, '#FBE3A6'), (-.55, -.25, .012, 70, '#BFE3D2')): box('slip', (.30, .12, .02), mat('slip' + c, c, .8), (x, y, z), .006, (0, 0, R(r)))
    tome(38, (.42, .50, 0), 1.60, .20, (-7, 0, 10)); pop('b-next', (1.36, -.45, .44), 1.72, (-7, 0, -6), t=.05, pad=.04, edge=BUTT); arrow((-1.35, -.1, 1.74), (.10, .1, 1.90), BUTT, .036, .34)
@scene
def wrap_():
    coral('IN BOTH TRACKERS: TOP GENRE, TROPE, AUTHOR AND BUSIEST MONTH', None); hr('Your year, all wrapped up', 'made to screenshot and share', z=2.80)
    for i, n in enumerate(('b-w-read', 'b-w-pages', 'b-w-hours', 'b-w-rating')): pop(n, ((i - 1.5) * 1.16, .55, 1.90), 1.08, (-3, 0, 0), t=.05, pad=.035, edge='#FFFFFF'); lab(('Genre: Romance', 'Trope: Forbidden love', 'Author: Jane Austen', 'Month: September')[i], (i - 1.5) * 1.16, .50, 1.575, '#FFFFFF', PLUMI, .086)
    for i, (n, t, s) in enumerate(((19, .15, 'favorite'), (14, .36, 'longest'), (26, .07, 'fastest'), (15, .15, 'spiciest'))): x = (i - 1.5) * 1.16; tome(n, (x, .10, 0), 1.18, t, (-6, 0, 16)); lab(s, x + .02, -.55, .13, BUTT, PLUMI)
@scene
def tap():
    cream('256 PAGES  •  7,100+ LINKS  •  ROOM FOR 200 BOOKS', None); hr('Write a title, tap the spine', 'its review page opens', 'day', z=2.80); jr('rose-shelf', (-1.12, .18, 0), 1.66, 5, 8); jr('rose-review', (1.20, -.02, 0), 1.66, -5, 8); arrow((-.62, -.28, 1.60), (.72, -.34, 1.72), '#D4482E', .042, .30); pencil((-1.52, -.50, .55), (-1.94, -.86, .18), '#FFFFFF')
    lab('your shelf', -1.12, -.62, .125, PLUMI, CRM); lab('your review', 1.20, -.66, .125, PLUMI, CRM)
@scene
def review():
    coral('100 FULL REVIEWS, 100 MOODBOARDS AND 100 QUICK REVIEWS', None); hr('Remember how it felt', 'a review and a moodboard for each book', z=2.80); jr('blush-review', (-1.14, -.02, 0), 1.72, 5, 8); jr('blush-mood', (1.18, .16, 0), 1.72, -5, 8); pencil((-.56, -.52, .42), (-.22, -.86, .10), '#FFFFFF')
    lab('review', -1.40, -.66, .125, BUTT, PLUMI); lab('moodboard', 1.22, -.62, .125, BUTT, PLUMI)
@scene
def colours():
    teal('ALL 8 COLORS ARE IN YOUR DOWNLOAD', None, wy=1.7); hr('Eight colors, day and night', 'four light journals and four dark ones', wy=1.7, z=2.84); ledge(1.36, y=1.5, d=.8, w=4.9, wood=OAK)
    for i, (k, n) in enumerate((('blush', 'Blush'), ('rose', 'Rose'), ('berry', 'Berry'), ('plum', 'Plum'), ('plumnight', 'Plum Night'), ('midnight', 'Midnight Ink'), ('forest', 'Forest Night'), ('espresso', 'Espresso'))):
        r, q = i // 4, i % 4; x = (q - 1.5) * 1.19; d = r == 1; jr(k + '-review', (x, .95 if r == 0 else .15, 1.36 if r == 0 else 0), .84, 0, 7, '#2A2430' if d else '#F3E3DE'); lab(n, x, .62 if r == 0 else -.20, 1.45 if r == 0 else .11, '#FFFFFF' if r == 0 else BUTT, PLUMI, .108)
@scene
def months():
    cream('12 MONTHLY LOGS AND A SQUARE TO COLOR FOR EVERY READING DAY', None); hr('See your reading year grow', 'month by month, square by square', 'day', z=2.80); jr('blush-year', (1.18, .16, 0), 1.72, -5, 8); jr('midnight-month', (-1.14, -.02, 0), 1.72, 5, 8, '#2B2F55')
    lab('monthly log', -1.14, -.66, .125, PLUMI, CRM); lab('my reading year', 1.22, -.62, .125, '#C93F2B', CRM)
@scene
def print_():
    coral('93 PAGES IN US LETTER, A4 AND A5, PLUS A NIGHT VERSION', None); hr('Print the pages you need', 'one review page, or the whole journal', z=2.80)
    for k, x, y, r, h in (('cream-9', -1.86, .62, 12, 1.50), ('night-1', 1.86, .62, -12, 1.50), ('cream-4', -1.02, .30, 7, 1.74), ('cream-1', 1.02, .30, -7, 1.74)): sheet_(k, (x, y, h / 2 + .01), h, (-7, 0, r))
    sheet_('cream-24', (0, -.05, .985), 1.95, (-7, 0, 0)); pencil((.52, -.62, .05), (1.32, -.50, .05)); lab('30 full review pages', 0, -.62, .125, PLUMI, CRM)
@scene
def luxury():
    cream('LUXURY EDITION: EMERALD OR NAVY, IN US LETTER, A4 AND A5', None); hr('Dressed in emerald and navy', 'the printable journal, with gold corners', 'day', z=2.80)
    sheet_('emerald-24', (-.62, .55, .90), 1.76, (-6, 0, 5)); sheet_('navy-24', (.66, .55, .90), 1.76, (-6, 0, -5)); binder('emerald-1', (-1.62, .02, 0), 1.62, (-8, 0, 10)); binder('navy-1', (1.66, .02, 0), 1.62, (-8, 0, -8), NAVY); sheet_('emerald-9', (-.44, -.10, .60), 1.16, (-9, 0, 4)); sheet_('navy-4', (.50, -.14, .60), 1.16, (-9, 0, -4))
@scene
def play():
    teal('BINGO, 24 PROMPTS, 50 PROMPTS, 100 BOOKS, A TO Z AND MORE', None); hr('Pick your reading challenge', 'type it, tap it or color it in', z=2.80); pop('b-prompts', (-.55, .72, 1.80), 3.10, (-4, 0, 4), t=.06, pad=.05, edge='#FFFFFF'); jr('rose-challenge' if os.path.exists(page('J-rose-challenge')) else 'blush-challenge', (-1.02, -.16, 0), 1.14, 6, 8); sheet_('cream-9', (.62, -.06, .74), 1.46, (-7, 0, -3)); sheet_('emerald-5', (1.72, .06, .80), 1.56, (-7, 0, -9))
    lab('24 prompts', -1.90, .42, 2.30, BUTT, PLUMI); lab('50 prompts', -1.02, -.66, .12, BUTT, PLUMI); lab('bingo', .62, -.66, .12, BUTT, PLUMI); lab('100 books', 1.78, -.62, .12, BUTT, PLUMI)
@scene
def together():
    cream('OR JUST PICK THE ONE YOU LIKE. THERE IS NO WRONG WAY', None, wy=1.7); hr('How we use them together', None, 'day', wy=1.7, z=2.84)
    for i, (n, a, b) in enumerate((('1', 'Finish a book', 'type one row in the tracker'), ('2', 'Loved it?', 'write its page in the journal'), ('3', 'End of the year', 'print and fill in your top 10'))):
        x = (i - 1) * 1.62; slab('stp', 1.50, .60, .08, 0, .05, mat('stpb', '#FFFDFB', .6), .012, empty((x, 1.60, 2.26))); num(n, x - .55, 1.55, 2.30, ('#C93F2B', '#2F7F79', PLUMI)[i], CRM, .13); text(a, 'nu', .125, PLUMI, x - .36, 2.315, 1.595, .003, .001, align='LEFT', fit=1.05); text(b, 'n7', .092, '#5A3348', x - .36, 2.155, 1.595, .002, .0006, align='LEFT', fit=1.08)
    lap('B-L-library', -1.60, 1.52, 7, body='#EFD3DB', keys='#FFFFFF', back=1.2, front=-.42); jr('rose-review', (.0, .02, 0), 1.24, 0, 8); sheet_('cream-84', (1.62, .20, .76), 1.46, (-7, 0, -7)); pencil((1.36, -.50, .05), (2.04, -.40, .05)); arrow((-1.02, -.2, 1.66), (-.42, -.2, 1.70), BUTT, .034, .16); arrow((.62, -.2, 1.68), (1.22, -.2, 1.72), BUTT, .034, .16)
@scene
def need():
    coral('NOTHING TO INSTALL FOR THE GOOGLE SHEETS VERSION', None, wy=1.7); hr('What you need', None, wy=1.7, z=2.84)
    for i, (t, L) in enumerate((('Trackers', ['a free Google account,', 'or Excel for Microsoft 365']), ('Digital journal', ['a tablet and a PDF notes app', '(GoodNotes, Notability, Xodo...)']), ('Printable', ['any home printer', 'or a print shop']))):
        x = (i - 1) * 1.62; slab('stp', 1.52, .74, .08, 0, .05, mat('stpb', '#FFFDFB', .6), .012, empty((x, 1.60, 2.16))); text(t, 'fr', .165, '#C93F2B', x, 2.30, 1.595, .004, .001, fit=1.35)
        for j, l in enumerate(L): text(l, 'nu', .092, PLUMI, x, 2.115 - j * .15, 1.595, .002, .0006, fit=1.38)
    lap('M-L-dash', -1.60, 1.50, 7, body='#3A4270', keys='#232A4C', back=1.2, front=-.42); jr('forest-shelf', (.0, .02, 0), 1.20, 0, 8, '#23402F'); binder('emerald-1', (1.62, .16, 0), 1.42, (-8, 0, -6)); phone('B-P-gallery', (-.74, -.62, 0), .74, 4, 10)
@scene
def files_():
    teal('INSTANT DOWNLOAD  •  NOTHING IS SHIPPED', None, wy=1.7); hr('What you download', 'one guide and four folders', wy=1.7, z=2.82); c = empty((0, .50, 1.60), (R(-4), 0, 0)); slab('pdf', 1.30, 1.42, .04, 0, .04, mat('pdfb', '#FFFDFB', .7), .005, c); slab('pdh', 1.30, .50, .03, -.003, -.001, mat('pdhc', BUTT, .5), 0, empty((0, 0, .46), (0, 0, 0), c)); text('START HERE', 'fr', .19, PLUMI, 0, .40, -.004, .003, .001, parent=c, fit=1.12)
    for j, l in enumerate(('the PDF guide', 'your 6 Google Sheets', 'copy links, set-up steps', 'and printing tips')): text(l, 'nu' if j == 0 else 'n7', .108 if j == 0 else .10, '#C93F2B' if j == 0 else PLUMI, 0, .06 - j * .165, -.003, .002, .0006, parent=c, fit=1.14)
    for i, (h, L, k) in enumerate((('1  Type it', ['6 Excel files'], '#C93F2B'), ('2  Write it, light', ['4 GoodNotes PDFs'], '#D9577F'), ('3  Write it, dark', ['4 GoodNotes PDFs'], '#2B3260'), ('4  Print it', ['10 printable PDFs'], '#123F31'))):
        x = (i - 1.5) * 1.19; y = -.16; z = .385; slab('fbk', 1.06, .80, .05, .05, .09, mat('fk' + k, mixc(k, '#000000', .22), .5), .006, empty((x, y, z + .06))); slab('ftb', .42, .16, .04, .05, .09, mat('fk' + k, mixc(k, '#000000', .22), .5), .006, empty((x - .30, y + .03, z + .47))); g = empty((x, y - .03, z), (R(6), 0, 0)); slab('ffr', 1.10, .74, .05, -.03, .01, mat('ff' + k, k, .45, coat=.3), .008, g)
        text(h, 'nu', .122, CRM, 0, .06, -.034, .003, .001, parent=g, fit=.98); text(L[0], 'n7', .098, CRM, 0, -.13, -.034, .002, .0006, parent=g, fit=.98)
@scene
def info():
    cream('QUESTIONS? SEND US A MESSAGE, WE ARE HAPPY TO HELP', None); hr('Good to know', None, 'day', z=2.76); c = empty((0, .5, 1.25)); slab('inf', 4.5, 2.44, .1, 0, .05, mat('infb', '#FFFDFB', .6), .01, c); z = .97
    for k, t, ls in (('#C93F2B', 'Digital download', ['Nothing is shipped. For personal use. The folders are zip files: tap or double-click to open.']), ('#F4B94A', 'Book covers', ['They load from the free Open Library. Click "Allow access" once.', 'In Excel they need Microsoft 365. No cover there? Paste a picture link.']), ('#2F7F79', 'Any year', ['Both trackers work for 2024 to 2032. Both journals are undated.']), ('#4A1732', 'How it was made', ['Designed by The QuietWins Studio with the help of AI tools. Every photo shows the real pages', 'with example books. This room is a 3D render; the Moonlit example covers were made with AI.'])):
        ball((-2.0, -.02, z + .035), .07, mat('dot' + k, k, .3, coat=.6), c, (1, .35, 1)); text(t, 'nu', .138, PLUMI, -1.80, z, -.002, .003, .001, align='LEFT', parent=c); z -= .19
        for l in ls: text(l, 'n7', .104, '#5A3348', -1.80, z, -.002, .001, .0003, align='LEFT', parent=c, fit=3.9 if len(l) > 62 else 0); z -= .158
        z -= .085

# ---------- the film (video/bundle-plates.py renders these, video/bundle-film.py cuts them) ----------
def f_type(): teal(None, wy=1.7); hr('Type it', 'type the ISBN, get the cover', z=2.86, wy=1.7); lap('B-L-white', 0, 3.24, 0, body='#EFD3DB', keys='#FFFFFF', back=1.12, front=-.62)
def f_moon(): night_(None, wy=1.7); hr('Or go dark', 'Moonlit Library, 15 tabs', z=2.86, wy=1.7, sc='#F2B8C6'); moonl('white', 0, 3.24, 0, front=-.62, back=1.12); moon_((-2.06, .5, 2.62), .26); [star3(p, s, '#F9D98C') for p, s in (((2.02, .5, 2.70), .085), ((2.26, .5, 2.38), .055), ((1.70, .5, 2.98), .05))]
def f_write(): cream(None, wy=1.7); hr('Write it', 'in GoodNotes or any PDF notes app', 'day', z=2.86, wy=1.7); jr('white', (0, -.20, 0), 2.14, 0, 8)
def f_print():
    """The empty room, then one more thing on every plate."""
    coral(None, wy=1.7); hr('Print it', 'US Letter, A4, A5', z=2.86, wy=1.7)
    yield lambda: sheet_('cream-9', (-1.06, .46, .92), 1.66, (-7, 0, 9))
    yield lambda: sheet_('cream-4', (1.06, .46, .92), 1.66, (-7, 0, -9))
    yield lambda: sheet_('cream-24', (0, .20, 1.03), 2.02, (-7, 0, 0))
    yield lambda: binder('emerald-1', (-1.66, -.26, 0), 1.44, (-8, 0, 10))
    yield lambda: binder('navy-1', (1.70, -.26, 0), 1.44, (-8, 0, -8), NAVY)
def f_all():
    coral('GOOGLE SHEETS  •  EXCEL  •  GOODNOTES  •  PRINTABLE PDF', None, wy=1.95); title_(CRM, PLUMI)
    yield lambda: lap('B-L-shelves', -1.17, 2.36, 8, body='#EFD3DB', keys='#FFFFFF', back=1.12, front=-.62)
    yield lambda: moonl('gallery', 1.17, 2.36, -8, front=-.62, back=1.12, dz=.012)   # a hair higher, so the two keyboards do not cut into each other
    yield lambda: binder('emerald-1', (-1.66, -.60, 0), 1.24, (-8, 0, 10))
    yield lambda: jr('midnight-review', (1.64, -.62, 0), .92, -10, 9, '#2B2F55')
    yield lambda: jr('rose-shelf', (.02, -.70, 0), 1.24, 0, 9)
    yield lambda: seal((0, -.10, 1.70), .84, '5 in 1', 'BUNDLE', PLUMI, BUTT)
FILM = dict(type=f_type, moon=f_moon, write=f_write, print=f_print, all=f_all)
