# Every photo of the Budget Spreadsheet 2027 listing. Loaded by world.py. Every number is on the spreadsheet's own example pages.
INK, LEAF, DEEP, GOLD3, WALLG = '#1C4634', '#2F6B4D', '#23563F', '#EDB13F', '#B7CCAB'
def day(wall=WALLG, shelf='#FBF8EF', edge=None, ecol=LEAF, flute='#A0BB95', tint=(.97, 1, .93), **k): std(wall, shelf, edge, ecol, flute, tint=tint, **k)
def eve(edge=None, **k): std('#28513F', '#3A6A54', edge, '#FFDFA6', '#1F4334', **{'key': 190, 'sun': .8, 'amb': .5, 'tint': (.72, .95, .84), 'fill': 110, 'front': 75, **k})
def hd(t, sub=None, c=INK, sc='#A8690F', **k): head(t, sub, c=c, sc=sc, **{'z': 2.76, **k})
BODY, KEYS = '#DDE5DA', '#FFFFFF'
def book(name, x, w, turn=0, **k): return lap('S-L-' + name, x, w, turn, **{'body': BODY, 'keys': KEYS, **k})
NET = {'Jan': 8819, 'Mar': 12030, 'May': 16449, 'Jul': 19164, 'Sep': 21847, 'Nov': 26497}      # Net Worth tab
GRADE = ('#CFE3C3', '#A9CCA2', '#7DB088', '#4F9068', '#2F6B4D', '#EDB13F')

CREAMW, SKY, BLUSH, LAV, BUTTER = '#F1E6CF', '#C5DBE3', '#F1CFCB', '#D6CDEA', '#F6DFA4'
def tile(k, loc, w, edge='#FFFFFF', name=None, rot=(0, 0, 0), night=False, lc=INK, ls=.075, pad=.02, parent=None):
    """One tab of the spreadsheet as a framed card, with its name under it."""
    h = w * .72; c = empty(loc, tuple(R(a) for a in rot), parent); slab('tf', w + 2 * pad, h + 2 * pad, .03, 0, .03, mat('pe' + edge, edge, .45, coat=.25), .008, c); slab('tp', w, h, .02, -.0014, -.0014, picmat(f"{A}/tabs/{'n' if night else 's'}-{k}.png", .62, .4, .5), 0, c)
    if name: text(name, 'nu', ls, lc, 0, -h / 2 - pad - ls * 1.12, .01, .003, .001, 1.02, parent=c, fit=w * 1.02)
    return c
def tabcard(k, loc, h, rot=(0, 0, 0), parent=None, night=False, **o): return card('', loc, h, rot, 1000 / 720, .03, .016, f"{A}/tabs/{'n' if night else 's'}-{k}.png", parent=parent, **{'glow': .34, 'base': .64, **o})
MONTHS = ('jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec')

@scene
def thumb_a():
    day(edge='GOOGLE SHEETS & EXCEL  •  BILLS  •  DEBT  •  SAVINGS'); year_(GOLD3); text('Budget Spreadsheet', 'fr', .52, INK, 0, 1.92, 1.28, .016, .005, .97, fit=3.68)
    book('dash', -.2, 2.42, 0); pilea(-2.04, .12, 0, .98); bars3(1.56, .12, list(NET.values())[1:], .15, .035, 1.3, GRADE[1:]); pop('s-big', (-.96, -.74, .45), 1.2, (-8, 0, 7)); stack(2.0, -.52, 5, .17, seed=3); stack(1.62, -.62, 2, .17, seed=5); coin((1.24, -.7, .17), .17, (84, 0, 14)); seal((2.06, 1.0, 2.44), .74, '29', 'TABS', LEAF, '#FFF6DC', (4, 0, -6))
@scene
def thumb_b():
    eve('GOOGLE SHEETS & EXCEL  •  BILLS  •  DEBT  •  SAVINGS'); year_('#F2BC55'); text('Budget Spreadsheet', 'fr', .52, '#FFF0CF', 0, 1.92, 1.28, .016, .005, .97, fit=3.68, glow=.42); fairy(1.72, 1.2, 30, sag=.11, swags=5)
    book('dash-night', -.2, 2.42, 0, body='#C9D6CC', glow=.95, keyglow=.1); pilea(-2.04, .12, 0, .98); bars3(1.56, .12, list(NET.values())[1:], .15, .035, 1.3, GRADE[1:]); pop('s-big-night', (-.96, -.74, .45), 1.2, (-8, 0, 7), glow=.8, edge='#8FD8B4'); stack(2.0, -.52, 5, .17, seed=3); stack(1.62, -.62, 2, .17, seed=5); coin((1.24, -.7, .17), .17, (84, 0, 14)); seal((2.06, 1.0, 2.44), .74, '29', 'TABS', '#EDB13F', '#23452F', (4, 0, -6))

@scene
def inside():
    room('#C3D5B8', wy=1.3, floor=False); light(1.3, tint=(.95, 1, .92)); camera(4.95, 1.34); hd('Everything inside', None, z=2.78, size=.6); sm = mat('shelf', '#FBF8EF', .5, coat=.15)
    N = [('29', 'TABS, ALL CONNECTED', GOLD3), ('13', 'CHARTS THAT DRAW THEMSELVES', '#3E8A62'), ('12', 'CURRENCIES, OR TYPE YOURS', '#3E8A62'), ('10', 'ACCOUNTS IN ONE PLACE', GOLD3), ('2', 'THEMES: LIGHT AND DARK', GOLD3), ('3', 'STEPS TO SET UP', '#3E8A62')]
    for i, (n, t, c) in enumerate(N):
        x = (i % 2 - .5) * 2.4; z = 1.65 - (i // 2) * 1.02; w = .56 * len(n); x0 = x - .46
        for k, ch in enumerate(n): balloon(ch, (x0 + (k - (len(n) - 1) / 2) * .55, .78, z + .36), .66, c, (3, (-3, 2, -2)[k], 0))
        text(t, 'nu', .135, INK, x, z - .185, .69, .003, .001, 1.02, fit=2.2); q = x0 + w / 2 + .56
        if i == 0:
            for k, p in enumerate(('jan', 'year', 'dashboard')): tabcard(p, (q + k * .1 - .02, .98 - k * .11, z + .30 + (2 - k) * .10), .5, (-7, (4, -2, 1)[k], 0))
        if i == 1: bars3(q + .07, .82, [3, 4.4, 4, 5.6, 7], .1, .035, .56, GRADE[1:], z=z, d=.16)
        if i == 2:
            for k, y_ in enumerate(('$', '€', '£', '¥', 'C$')): coin((q + (k % 3 - 1) * .33 + (.165 if k > 2 else 0) + .04, .84 - (.12 if k < 3 else 0), z + (.15 if k < 3 else .43)), .15, (86, 0, (-4, 3, 0, 4, -3)[k]), y_)
        if i == 3:
            for k, (h, r_) in enumerate((('#2F6B4D', -10), ('#EDB13F', 0), ('#7FA9C4', 10))): b = empty((q - .02 + k * .13, .95 - k * .1, z + .26 + (2 - k) * .06), (R(-8), R(r_), 0)); slab('bc', .74, .47, .05, 0, .02, mat('gl' + h, h, .3, coat=.5), .006, b); slab('chip', .11, .085, .02, -.003, .002, mat('chipm', '#F6E2AE', .3, .8), .001, b).location = (-.22, 0, .04)
        if i == 4:
            for k, (h, e) in enumerate((('#FBF8EF', '#CFE3C3'), ('#17201B', '#8FD0AA'))): b = empty((q + (k - .5) * .46 + .06, .85, z + .27), (R(-5), 0, R(-6 + 12 * k))); slab('th', .42, .52, .06, 0, .03, mat('th' + h, h, .5, coat=.2), .008, b); [slab('ln', .28 - .06 * j, .05, .02, -.004, 0, mat('ln' + e, e, .5), 0, b).__setattr__('location', (-.03 * j, 0, .13 - .11 * j)) for j in range(3)]
        if i == 5:
            for k in range(3): tick(q - .3 + k * .34, z + .2 + k * .11, .8, .29, ('#7DB088', '#4F9068', LEAF)[k], (-5, 3, 6)[k])
    for k in range(3): box('sh', (6.4, .6, .25), sm, (0, 1.0, 1.65 - k * 1.02 - .127), .014)

@scene
def left():
    day(edge='SPENDING, BILLS, SAVINGS AND DEBT ON ONE DASHBOARD'); hd('Know what is left to spend', 'one number, the moment you open it')
    book('dash', -.62, 2.8, 2); pop('s-big', (1.24, -.38, 1.42), 2.0, (-5, 0, -9), t=.06); pop('s-tiles1', (1.36, -.66, .42), 1.5, (-9, 0, -7), pad=.03); coin((-1.99, -.76, .17), .17, (84, 0, 16)); stack(-1.6, -.8, 2, .16, seed=8)

@scene
def once():
    day('#F3E3B8', '#FFFBF0', 'PAY, BILLS, SUBSCRIPTIONS, SAVINGS AND DEBT', '#8A5A08', '#EBD59B', tint=(1, .97, .88)); hd('Set it once', 'and all 12 months fill in by themselves', size=.66, z=2.72, gap=.40)
    book('recurring', -1.16, 2.16, 7)
    for i, m in enumerate(MONTHS): r, k = divmod(i, 3); tile(m, (.70 + k * .70, .66 - r * .10, 1.92 - r * .52), .53, GRADE[1:5][r], m.title(), (-4, (1.5, -1.5, 1, -2, 1.2)[i % 5], -3), lc='#6B4708')
    arrow((-.5, -.1, 1.62), (.26, .1, 1.80), '#E0982A', .034, .26); coin((-2.06, -.7, .17), .17, (84, 0, 16)); stack(-1.66, -.78, 2, .16, seed=8)

@scene
def oneline():
    day(edge='DATE, WHAT, CATEGORY, AMOUNT. THAT IS ALL.', wall='#C3D5B8'); hd('Type one line. 10 seconds.', 'every page updates by itself', size=.54)
    pop('s-newline', (0, .1, 1.86), 3.9, (-3, 0, 0), t=.05, pad=.04, edge='#4F9068'); tag('YOU TYPE THIS', -1.42, 2.06, .02, .095, LEAF)
    for k, (n, x, t) in enumerate((('s-big', -1.24, 'BEFORE'), ('s-big-after', 1.24, 'AFTER'))): pop(n, (x, -.25 - .1 * k, .76), 1.86, (-6, 0, 5 - 10 * k), t=.06); tag(t, x, 1.40, -.34 - .1 * k, .10, ('#8FA79A', LEAF)[k])
    arrow((-.22, -.4, .84), (.20, -.4, .84), '#E0982A', .045, .16); stack(-.1, -.62, 2, .15, seed=2); stack(.2, -.55, 4, .15, seed=9)

@scene
def dip():
    day(SKY, '#F6FAFA', 'YOUR BALANCE FOR THE NEXT 60 DAYS', '#235C7C', '#B1CDD8', tint=(.92, .98, 1)); hd('See the dip before it happens', 'so you can move a bill in time', c='#1D4258', sc='#A8690F', size=.52)
    c = pop('s-next60', (-.42, .25, 1.20), 3.3, (-5, 0, 3), t=.07, pad=.05); W, H = c['wh']; tube([((.187 - .5) * W + .15 * math.cos(a), -.03, (.5 - .612) * H + .15 * math.sin(a)) for a in [i * math.pi / 24 for i in range(49)]], .016, mat('ringr', '#E0457F', .35, coat=.4), c)
    calblock('JAN', '21', (1.86, -.05, 1.16), .86, '#235C7C', (-6, 4, -9), '#1D4258'); pop('s-low', (1.24, -.70, .17), 1.9, (-10, 0, -4), pad=.03); stack(-2.02, -.62, 3, .16, seed=3); coin((-1.62, -.74, .15), .15, (84, 0, 14))

@scene
def bills():
    day(edge='PAYDAYS AND BILLS, WITH YOUR BALANCE EACH EVENING'); hd('Every bill on its day', 'see what is coming, week by week')
    book('calendar', -.62, 2.82, 2); pop('s-coming', (1.44, -.42, .98), 1.66, (-5, 0, -8), t=.055, pad=.035); calblock('JAN', '15', (-1.94, -.62, .32), .56, LEAF, (-8, 0, 12), INK)

@scene
def debt():
    day('#CADEE8', '#FBFDFF', 'SNOWBALL, AVALANCHE OR YOUR OWN ORDER', '#235C7C', '#B7D0DD', tint=(.92, .97, 1)); hd('See your debt-free date', 'smallest one first, then it rolls', c='#1D4258', sc='#A8690F')
    pop('s-debtplan', (1.40, -.1, 1.30), 1.86, (-5, 0, -8), t=.06, pad=.04)
    for x, y, r, n, a in ((-2.02, -.35, .27, 'Store card', '$1,150'), (-1.36, .0, .44, 'Car loan', '$6,200'), (-.30, .3, .66, 'Student loan', '$8,400')): snowball(x, y, r); flat_on(text(a, 'fr', r * .46, '#1D4258', x, r * 1.0, y - r - .006, .002, .0008, fit=r * 1.45)); flat_on(text(n, 'nu', r * .21, '#47708A', x, r * .72, y - r * .97 - .006, .001, .0004, fit=r * 1.25))
    seal((1.74, -.66, .42), .8, '2029', 'NOVEMBER', '#C8485E', '#FFFFFF', (-6, 0, -6)); stack(.98, -.7, 3, .15, seed=3)

@scene
def goals():
    day('#F6E2AE', '#FFFBF0', 'NAME A GOAL, PICK A DATE, WATCH IT FILL', '#8A5A08', '#EED394', tint=(1, .97, .88)); hd('Watch your savings grow', 'a little every payday')
    box('plank', (4.3, .72, .07), mat('plank', '#C99A6A', .55, bump=(3, .25, .02), coat=.15), (0, .45, .80), .012); [box('leg', (.07, .6, .77), mat('plank', '#C99A6A', .55), (sx * 1.9, .5, .385), .01) for sx in (-1, 1)]
    for i, (n, c, t) in enumerate((('Emergency fund', 32, '$1,600 of $5,000'), ('Summer trip', 27, '$325 of $1,200'), ('New laptop', 0, '$0 of $900'), ('Holiday gifts', 8, '$50 of $600'))): x = -1.59 + i * 1.06; jar(x, .42, .835, 1.22, n, round(c * .75), t, seed=i + 2); tag(f'{c}%', x, 2.04, .3, .12, LEAF if c else '#A9A48F')
    pop('s-goals', (0, -.45, .40), 3.3, (-10, 0, 0), pad=.035)

@scene
def charts():
    day(edge='TYPE A NUMBER AND EVERY CHART UPDATES'); hd('13 charts that draw themselves', 'nothing to set up', size=.5)
    donut3((-1.12, .1, .92), [39, 2, 28, 9, 10, 12], ['#4F7A63', '#5E4A99', '#DE9E2E', '#8FB89D', '#A3506B', '#E3E4DA'], .40, .86, .24, (-6, 0, 10), lift={0: .05}, labels=['Bills|39%', None, 'Spending|28%', 'Savings|9%', 'Debt|10%', 'Left|12%']); text('Where January goes', 'fr', .135, INK, -1.12, 1.98, .3, .006, .002)
    inn = [4150, 4150, 4790, 6100, 4150, 4150, 4150, 4150, 4150, 6100, 4150, 4150]; out = [3649, 3685, 3704, 3845, 3685, 3565, 3637, 3560, 3440, 3540, 3560, 3440]
    box('step', (2.34, .5, .2), mat('stepw', '#FFFDF7', .5, coat=.2), (1.25, .2, .1), .014)
    for i, m in enumerate('JFMAMJJASOND'): x = .22 + i * .187; [box('b', (.074, .17, v / 6100 * 1.45), mat('gl' + c, c, .32, coat=.35), (x + dx, .2, v / 6100 * .725 + .2), .012) for v, c, dx in ((inn[i], '#3E7A5A', -.038), (out[i], '#EDB13F', .04))]; text(m, 'nu', .11, INK, x, .062, -.053, .003, .001)
    text('Money in vs money out', 'fr', .135, INK, 1.25, 1.98, .3, .006, .002); coin((-2.24, -.7, .15), .15, (84, 0, 16)); coin((-.06, -.72, .13), .13, (84, 0, -12))

@scene
def year():
    day('#D3E2C6', '#FBF8EF', 'ACTUAL FOR MONTHS GONE, THE PLAN FOR MONTHS TO COME', LEAF, '#BFD5B0'); hd('Your whole year on one page', 'income, bills, savings, what is left', size=.52)
    book('year', -.62, 2.8, 2); pop('s-ycat', (1.56, -.3, 1.46), 1.42, (-5, 0, -9), pad=.03); pop('s-inout', (1.44, -.66, .46), 1.56, (-9, 0, -7), pad=.03); calblock('YEAR', '2027', (-1.96, -.62, .30), .52, GOLD3, (-8, 0, 12), INK)

@scene
def split():
    day(LAV, '#FAF8FF', 'OR 60 / 20 / 20, 70 / 20 / 10, OR YOUR OWN', '#5E4A99', '#C6BBE0', tint=(.96, .94, 1)); hd('50 / 30 / 20 made easy', 'needs, wants and savings, side by side', c='#33285C', sc='#A8690F'); box('step', (4.4, .95, .58), mat('stepv', '#EFEAFB', .5, coat=.2), (0, .62, .29), .02)
    for i, (v, n, c) in enumerate(((50, 'Needs', '#4F8A6A'), (30, 'Wants', '#EDB13F'), (20, 'Savings', '#6E5BB0'))): x = -1.42 + i * 1.42; h = 1.36 * v / 50; o = lathe('col', [(0, 0), (.40, 0), (.42, .02), (.42, h - .02), (.40, h), (0, h)], mat('gl' + c, c, .3, coat=.45), (x, .62, .58)); split_(o, 50); text(str(v), 'fr', .36, '#FFFFFF', x, .58 + h / 2 - (.04 if v > 20 else .02), .62 - .43, .01, .003); text(n, 'nu', .12, '#FFFFFF', x, .58 + h / 2 - (.24 if v > 20 else .20), .62 - .427, .003, .001); stack(x + .02, .62, 2 + (2 - i), .2, .58 + h, seed=i + 1)
    pop('s-split', (0, -.45, .32), 4.0, (-10, 0, 0), pad=.03)

@scene
def subs():
    day(BLUSH, '#FFF9F7', 'MARK THE ONES TO CANCEL AND SEE WHAT YOU SAVE', '#8E3B4C', '#E6BCB8', tint=(1, .95, .94)); hd('What subscriptions really cost', 'five small ones, one big number a year', c='#54202E', sc='#B0503F', size=.54)
    money('$919', (0, .75, 1.50), .92, GOLD3, .74); pop('s-subs', (0, -.42, .48), 3.9, (-9, 0, 0), t=.055, pad=.035); coin((-2.2, .2, .17), .17, (84, 0, 16)); stack(2.12, .3, 4, .17, seed=6)

@scene
def networth():
    day(edge='YOUR ACCOUNTS AND DEBTS FILL IT IN FOR YOU'); hd('Net worth, month by month', 'from $8,819 to a planned $27,891', size=.54); V = [8819, 10169, 12030, 15202, 16449, 17860, 19164, 20424, 21847, 25187, 26497, 27891]; C = [mixc('#CFE3C3', '#2F6B4D', i / 10) for i in range(11)] + [GOLD3]
    X = bars3(.0, .3, V, .30, .062, 1.80, C, [m.title() for m in MONTHS], ['#1F4A36'] * 6 + ['#FFFFFF'] * 5 + ['#1F4A36'], d=.4, z=0, ls=.098)
    coin((X[-1][0], .3, X[-1][1] + .18), .17, (86, 0, -8)); pop('s-tiles2', (-1.34, -.4, 1.56), 1.6, (-4, 0, 6), pad=.03); pilea(-2.16, -.55, 0, .5, 7)

@scene
def tabs():
    room('#2F604A', '#FBF8EF', wy=1.3, sf=.95, sh=.34); text('EVERY DAY  •  MONTHS  •  BIG PICTURE  •  GOALS', 'nu', .125, LEAF, 0, -.167, -.951, .002, .001, 1.06, fit=3.7); light(1.3, tint=(.9, 1, .94), sun=1.2); camera(4.95, 1.34); hd('29 tabs, all connected', 'type it once, use it everywhere', c='#FFF0CF', sc='#FFD07A', glow=.35)
    N = {'start': 'Start Here', 'log': 'Money Log', 'week': 'This Week', 'yearcat': 'By Category', '503020': '50-30-20', 'goals': 'Savings Goals', 'debt': 'Debt Payoff', 'networth': 'Net Worth', 'subs': 'Subscriptions'}
    rows = [('#A9D3B0', ['start', 'dashboard', 'log', 'week', 'calendar', 'setup', 'recurring', 'schedule']), ('#EDB13F', MONTHS[:6] + ('quarter',)), ('#EDB13F', MONTHS[6:] + ('year',)), ('#E39AA6', ['yearcat', 'accounts', '503020', 'goals', 'debt', 'subs', 'networth'])]
    for r, (e, L) in enumerate(rows):
        p = 4.72 / len(L) if len(L) > 7 else .665
        for j, k in enumerate(L): w = min(p, .665) - .125; tile(k, ((j - (len(L) - 1) / 2) * p, 1.2, 2.03 - r * .552), w, '#8FC4DC' if k in ('quarter', 'year', 'yearcat', 'accounts', '503020') else e, N.get(k, k.title()), (0, 0, 0), lc='#FFF6DF', ls=.082)
    pilea(-2.10, -.42, 0, .40, 7); stack(1.98, -.42, 5, .15, seed=3); stack(1.62, -.62, 2, .15, seed=8); coin((1.22, -.60, .15), .15, (84, 0, -14))

@scene
def themes():
    std('#C3D5B8', '#FBF8EF', 'BOTH ARE IN YOUR DOWNLOAD, BLANK OR WITH EXAMPLES', LEAF, None, tint=(.95, 1, .92)); box('dark', (5, .06, 6), mat('dk', '#1F3A2E', .9), (2.5, 1.28, 2), .001); box('darks', (5, 2.27, .02), mat('dks', '#2B4A3B', .5, coat=.2), (2.5, .17, .001), .002)
    text('Light', 'fr', .62, INK, -1.24, 2.56, 1.24, .018, .005); text('or dark', 'fr', .62, '#FFF0CF', 1.24, 2.56, 1.24, .018, .005, glow=.35); text('sage, calm and bright', 'cv', .26, '#A8690F', -1.24, 2.22, 1.244, .004, .0015); text('night, deep and cozy', 'cv', .26, '#FFD98F', 1.24, 2.22, 1.244, .004, .0015, glow=.35)
    fairy(1.98, 1.22, 14, sag=.08, x0=.06, x1=2.6, swags=3); lap('S-L-dash', -1.23, 2.2, 3, body=BODY, keys=KEYS); lap('S-L-dash-night', 1.23, 2.2, -3, body='#5E6E64', keys='#26302B', glow=.95)

@scene
def devices():
    day(edge='A FREE GOOGLE ACCOUNT IS ENOUGH, OR USE EXCEL 2010 AND NEWER'); hd('Google Sheets or Excel', 'computer, tablet or phone')
    book('dash', -.36, 2.66, 0); ipad('S-T-jan', (1.46, -.42, 0), 1.3, -7, 8, body=BODY); phone('S-P-dash', (-1.95, -.45, 0), 1.56, 9, 8, body=BODY)

@scene
def steps3():
    day('#F3E3B8', '#FFFBF0', 'ABOUT 15 MINUTES, WITH EXAMPLE NUMBERS TO GUIDE YOU', '#8A5A08', None, tint=(1, .97, .88)); hd('Start in 3 small steps', 'green cells are yours, the rest fills in', size=.58)
    for i, (n, t, s, k, c) in enumerate((('1', 'Setup', 'currency, accounts, budget', 'setup', '#4F9068'), ('2', 'Recurring', 'type each bill one time', 'recurring', '#D9912A'), ('3', 'Money Log', 'one line when you spend', 'log', '#6E5BB0'))):
        g = empty(((i - 1) * 1.58, .1, 1.02), (R(-4), 0, R((1 - i) * 4))); slab('b', 1.46, 1.96, .12, 0, .06, mat('board', '#FFFDF7', .6), .014, g); tabcard(k, (0, -.05, .08), .94, (0, 0, 0), g); q = empty((-.54, -.07, .82), (0, 0, 0), g); slab('n', .42, .42, .209, -.03, .03, mat('num' + c, c, .4, coat=.3), .01, q); text(n, 'fr', .28, '#FFFFFF', 0, -.095, -.032, .003, .001, parent=q)
        text(t, 'fr', .2, INK, 0, -.64, -.004, .005, .0015, parent=g, fit=1.3); text(s, 'n7', .098, '#5F7567', 0, -.82, -.003, .002, .0005, parent=g, fit=1.32)

@scene
def files():
    day('#C3D5B8', edge='INSTANT DOWNLOAD  •  NOTHING IS SHIPPED', flute=None); hd('What you download', '4 Excel files and a guide with your Google Sheets copies', ss=.25)
    for i, (k, nt, t) in enumerate((('dashboard', 0, 'LIGHT, EXAMPLE'), ('start', 0, 'LIGHT, BLANK'), ('dashboard', 1, 'DARK, EXAMPLE'), ('start', 1, 'DARK, BLANK'))):
        x, z = -.0 + (i % 2) * 1.38 + .22, 1.52 - (i // 2) * .98; tabcard(k, (x + .18, .3 - (i // 2) * .25, z), .86, (-4, (1.5, -1.5, -1, 2)[i], -3), night=bool(nt)); tag(t, x + .18, z - .43, .16 - (i // 2) * .25, .088, (LEAF, LEAF, '#1D3A2D', '#1D3A2D')[i])
    card('start-here', (-1.42, .1, .98), 1.92, (-5, 0, 6), ratio=1275 / 1650, r=.04, t=.05, base=.72, glow=.2); tag('START HERE (PDF)', -1.42, .1, -.36, .11, '#D9912A'); 

@scene
def info():
    day('#D3E2C6', edge='QUESTIONS? SEND US A MESSAGE, WE ARE HAPPY TO HELP', flute=None); hd('Good to know', None, size=.6, z=2.68)
    g = empty((0, .3, 1.26), (R(-4), 0, 0)); slab('b', 4.0, 2.5, .14, 0, .06, mat('board', '#FFFDF7', .6), .014, g)
    T = [('Digital download', ['Nothing is shipped. For personal use.']), ('Your numbers stay in your own file', ['No bank login. We never see your budget.']), ('A planning tool, not financial advice', ['The numbers in the photos are examples.']), ('How it was made', ['Designed by The QuietWins Studio with the help of AI tools. Every photo', 'and video shows the real spreadsheet with example numbers.', 'The desk scenes are 3D renders.'])]
    for i, (a, L) in enumerate(T):
        z = .97 - i * .515; c = ('#4F9068', '#D9912A', '#6E5BB0', '#C8485E')[i]; q = empty((-1.72, -.02, z + .055), (0, 0, 0), g); slab('n', .2, .2, .099, -.02, .02, mat('num' + c, c, .4, coat=.3), .008, q); text(a, 'nu', .17, INK, -1.5, z, -.003, .003, .001, parent=g, align='LEFT')
        for j, b in enumerate(L): text(b, 'n7', .122, '#5F7567', -1.5, z - .19 - j * .165, -.003, .002, .0005, parent=g, align='LEFT', fit=3.35)
