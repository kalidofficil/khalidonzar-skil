# Every photo of the Money Planner App listing. Loaded by world.py. Every number is on the app's own example pages.
INK, BERRYP, DEEP, GOLD3 = '#4F1A33', '#A34C66', '#7A2F48', '#EDB13F'; PIG = '#EE6E9A'; BODY = '#F0D9D8'
MINT, LAVN, BUTR, SKYB, ROSEP = '#C9E9DD', '#DED3F3', '#F8E3A6', '#C9E1F1', '#F8D3D2'
def day(wall='#F6C6C2', shelf='#FFF7F1', edge=None, ecol=BERRYP, arch_c='#FBE0D8', tint=(1, .93, .92), aw=3.5, ah=2.5, **k):
    std(wall, shelf, edge, ecol, None, tint=tint, **k)
    if arch_c: arch(0, 1.21, aw, ah, arch_c)
def hd(t, sub=None, c=INK, sc='#B5475F', **k): head(t, sub, c=c, sc=sc, **{'z': 2.76, 'wy': 1.21, **k})
def book(name, x, w, turn=0, **k): return lap('A-L-' + name, x, w, turn, **{'body': BODY, 'keys': '#FFFFFF', 'back': 1.1, **k})
def cell(n, loc, h=1.5, turn=0, lean=8, **k): return phone('A-P-' + n, loc, h, turn, lean, **{'body': BODY, **k})
def tile(path, loc, w, ratio, edge='#FFFFFF', name=None, rot=(0, 0, 0), lc=INK, ls=.1, pad=.025, parent=None):
    h = w * ratio; c = empty(loc, tuple(R(a) for a in rot), parent); slab('tf', w + 2 * pad, h + 2 * pad, .05, 0, .035, mat('pe' + edge, edge, .45, coat=.25), .01, c); slab('tp', w, h, .03, -.0014, -.0014, picmat(page(path), .6, .42, .5), 0, c)
    if name: flat_on(text(name, 'nu', ls, lc, 0, -h / 2 - pad - ls * 1.12, .01, .003, .001, 1.02, parent=c, fit=w * 1.04))      # no shadow: it would read as the name printed twice
    return c
FOOT = 'PAY ONCE  •  WORKS OFFLINE  •  NO BANK LOGIN'
def cover(ink, wink=None):
    text('Budget', 'fr', .92, ink, -.10, 2.50, 1.19, .024, .007, .96); text('Planner App', 'fr', .56, ink, -.10, 1.98, 1.19, .018, .005, .97)
    book('home', .06, 2.18, 0); cell('home', (-1.60, -.42, 0), 1.52, 9); piggy(1.56, -.30, 0, .98, -14, PIG); pop('a-big', (.20, -.86, .445), 1.42, (-7, 0, -2), t=.06, pad=.03)
    stack(2.18, -.62, 3, .15, seed=3); coin((-.92, -.78, .15), .15, (84, 0, 14)); stack(-2.16, -.7, 2, .15, seed=8)

@scene
def thumb_a(): day(edge=FOOT); cover(INK); seal((1.86, 1.0, 2.42), .84, 'Free', 'DEMO', '#C8385F', '#FFFFFF', (4, 0, 8))
@scene
def thumb_b(): day('#F8DC94', '#FFFBF0', FOOT, '#8A5108', '#FCEBBB', tint=(1, .96, .86)); cover('#7A1F45'); seal((1.86, 1.0, 2.42), .84, 'Free', 'DEMO', '#E0457F', '#FFFFFF', (4, 0, 8))

@scene
def inside():
    room('#F6C6C2', '#FFF7F1', wy=1.3, sf=.95, sh=.34); text('EVERY PAGE TALKS TO THE OTHERS', 'nu', .125, BERRYP, 0, -.167, -.951, .002, .001, 1.06, fit=3.7); light(1.3, tint=(1, .93, .92)); camera(4.95, 1.34); hd('12 tools, one calm app', None, z=2.80, size=.56, wy=1.3)
    N = [('home', 'Home', ROSEP), ('spending', 'Spending', ROSEP), ('bills', 'Bills', ROSEP), ('subscriptions', 'Subscriptions', ROSEP), ('paycheck', 'Paycheck plan', MINT), ('budget', 'Monthly budget', MINT), ('calendar', 'Calendar', MINT), ('savings', 'Savings', LAVN), ('goals', 'Goals', LAVN), ('debt', 'Debt payoff', LAVN), ('reports', 'Reports', BUTR), ('settings', 'Settings', BUTR)]
    for i, (k, n, e) in enumerate(N):      # two rows on the wall, the third one stands on the shelf
        r, j = divmod(i, 4); tile('A-T-' + k, ((j - 1.5) * (1.12, 1.12, 1.03)[r], (1.18, 1.18, -.30)[r], (2.19, 1.245, .49)[r]), (.955, .955, .88)[r], 862 / 1180, mixc(e, '#C0506E', .18), n, rot=(0, 0, 0) if r < 2 else (-5, 0, 0), ls=.105)

@scene
def safe():
    day(edge='YOUR PAY, MINUS BILLS, SAVINGS AND WHAT YOU SPENT'); hd("Know what's safe to spend", 'until payday, and about how much a day', size=.54); pop('a-big', (-.34, .25, 1.52), 2.36, (-4, 0, 3), t=.07, pad=.04); piggy(1.58, .15, .60, 1.02, -16, PIG); box('step', (4.7, 1.0, .60), mat('steps', '#FFEFEA', .5, coat=.2), (0, .55, .30), .02)
    for i, n in enumerate(('in', 'bills', 'saving', 'spent')): x = (i - 1.5) * 1.13; pop('a-' + n, (x, -.42, .34), 1.0, (-8, 0, 0), t=.045, pad=.022); i and slab('mn', .15, .042, .02, -.02, .02, mat('mnk', '#C8385F', .4, coat=.3), .006, empty((x - .565, -.52, .34), (R(-8), 0, 0)))
    stack(-1.96, .3, 3, .16, .60, seed=3)

@scene
def add():
    day('#CDE8DE', '#FAFFFC', 'AMOUNT, CATEGORY, SAVE', '#2C6E5C', '#E0F3EB', tint=(.94, 1, .97)); hd('Log a spend in a few taps', 'done before the coffee is ready', c='#1D4A3E', sc='#B5475F', size=.55)
    for i, (n, x, y, t, l) in enumerate((('home', -1.5, -.1, 6, '1  TAP +'), ('add', 0, -.35, 0, '2  TYPE IT'), ('added', 1.5, -.1, -6, '3  DONE'))): cell(n, (x, y, 0), 1.82, t, 7); tag(l, x, 2.0, y - .16, .10, ('#6FAE9A', '#C8385F', '#2C6E5C')[i])
    cup(.78, -.6, 0, .66, '#FFFDF6'); coin((-.76, -.66, .14), .14, (84, 0, 14))

@scene
def bills():
    day('#D9CFF0', '#FBF9FF', 'REPEATING BILLS COME BACK BY THEMSELVES', '#5E4A99', '#E9E2F8', tint=(.97, .94, 1)); hd("See what's due next", 'tick it off, done', c='#33285C'); book('bills', -.62, 2.7, 0); pop('a-coming', (1.44, -.3, 1.0), 1.56, (-5, 0, -8), t=.055, pad=.03); calblock('JAN', '18', (-1.98, -.62, .31), .54, '#6E5BB0', (-8, 0, 12), '#33285C')

@scene
def paycheck():
    day('#CDE8DE', '#FAFFFC', 'WEEKLY, EVERY 2 WEEKS, TWICE A MONTH OR MONTHLY', '#2C6E5C', '#E0F3EB', tint=(.94, 1, .97)); hd('Plan every paycheck', 'see which pay covers which bills', c='#1D4A3E')
    for i, (n, x, y, t) in enumerate((('a-pay1', -1.52, -.1, 6), ('a-pay2', 0, -.3, 0), ('a-pay3', 1.52, -.1, -6))): pop(n, (x, y, 1.13), 1.34, (-4, 0, t), t=.06, pad=.03, edge=('#8CCBB6', '#C0506E', '#A993DC')[i])
    stack(-.76, -.68, 3, .15, seed=2); stack(.78, -.68, 5, .15, seed=9); coin((2.2, -.74, .14), .14, (84, 0, -14))

@scene
def envelopes():
    day('#F8DC94', '#FFFBF0', 'PLANNED NEXT TO REAL, FOR EACH CATEGORY', '#8A5108', '#FCEBBB', tint=(1, .96, .86)); hd('Give every dollar a job', 'one envelope for each part of life', c='#5E2A12', sc='#C8385F')
    for i, (n, x, e, d, l, a) in enumerate((('a-env1', -1.72, '#A9DCC6', '#1F5B49', 'Groceries', '$450'), ('a-env3', -.575, '#B4D3EE', '#1F4A73', 'Transport', '$300'), ('a-env5', .575, '#F8BBA8', '#84311D', 'Eating out', '$150'), ('a-env6', 1.72, '#E3CDA6', '#5F4117', 'Coffee', '$50'))): pop(n, (x, .3, 1.44), 1.06, (-3, 0, 0), t=.05, pad=.022); envelope((x, -.52 + abs(i - 1.5) * .05, .005), .92, e, d, l, a, (-8, 0, (4, 1, -1, -4)[i]), 2)

@scene
def calendar():
    day('#C9E1F1', '#F8FCFF', 'ADD YOUR OWN NOTES TO ANY DAY', '#2D6388', '#DDEDF7', tint=(.94, .98, 1)); hd('Paydays and due dates', 'one look at your whole month', c='#1D3F5C'); pop('a-cal', (-.66, .1, 1.12), 1.94, (-4, 0, 4), t=.06, pad=.045, edge='#7FB3D5'); pop('a-days', (1.14, -.2, 1.22), 1.24, (-5, 0, -7), t=.055, pad=.035, edge='#7FB3D5'); calblock('JAN', '29', (2.02, -.5, .36), .62, '#2C8A6E', (-8, 0, -14), '#1D3F5C'); tag('PAYDAY', 2.0, .86, -.62, .085, '#2C8A6E'); coin((-2.1, -.66, .16), .16, (84, 0, 14)); stack(-1.76, -.74, 2, .15, seed=4)

@scene
def debt():
    day('#D9CFF0', '#FBF9FF', 'COMPARE SNOWBALL AND AVALANCHE SIDE BY SIDE', '#5E4A99', '#E9E2F8', tint=(.97, .94, 1)); hd('See your debt-free date', 'smallest one first, step by step', c='#33285C')
    M3_ = (('Card A', 'AUG 2027'), ('Card B', 'OCT 2028'), ('Car loan', 'MAY 2029'), ('Student loan', 'MAY 2030')); C4 = ('#F2A0BB', '#C9B6EC', '#F3C566', '#7CC7AE')
    for i, (n, m) in enumerate(M3_): h = .30 + i * .30; x = -1.94 + i * .76; box('st', (.74, .9, h), mat('gl' + C4[i], C4[i], .35, coat=.4), (x, .35, h / 2), .02); text(n, 'nu', .115, '#33285C', x, h - .15, -.103, .003, .001, fit=.70); text(m, 'nu', .082, '#5A4A7E', x, h - .26, -.103, .002, .0008, fit=.68)
    piggy(-1.18, .35, .60, .62, 24, PIG, coin_=False); coin((.34, .35, 1.36), .16, (86, 0, -6)); seal((1.58, .3, 1.66), 1.08, '2030', 'MAY', '#C8385F', '#FFFFFF', (-3, 0, -6), 'DEBT-FREE'); pop('a-compare', (1.40, -.44, .475), 1.78, (-7, 0, -4), t=.05, pad=.03)

@scene
def savings():
    day('#CDE8DE', '#FAFFFC', 'IT TELLS YOU WHAT TO PUT ASIDE EACH PAYDAY', '#2C6E5C', '#E0F3EB', tint=(.94, 1, .97)); hd('A fund for each thing', 'sinking funds made simple', c='#1D4A3E'); box('step', (4.6, .95, .62), mat('stepg', '#F1FBF6', .5, coat=.2), (0, .55, .31), .02)
    for i, (n, x, c, p, f) in enumerate((('a-g1', -1.55, '#6CC5A6', '32%', '#1F5B49'), ('a-g2', 0, '#7DB6E6', '26%', '#1F4A73'), ('a-g3', 1.55, '#B49AE8', '100%', '#4C3A86'))): piggy(x, .62, .62, .98, (14, 0, -14)[i], c); tag(p, x + .50, 1.62, .1, .13, f); pop(n, (x, -.42, .32), 1.46, (-9, 0, 0), t=.045, pad=.025)

@scene
def where():
    day(edge='YOUR MONTH IN PLAIN WORDS, NOT JUST CHARTS'); hd('See where it all goes', 'every category, without a formula')
    V = [1150, 470, 407, 202.71, 105, 86.4, 80.4, 173.51]; C8 = ['#E88BA7', '#B3A6AA', '#58C2A2', '#6AA8DB', '#A98FDD', '#EBC052', '#F0907A', '#8A6FC4']; donut3((-1.10, .05, 1.0), V, C8, .44, .90, .26, (-6, 0, 10), lift={0: .06}, labels=['43%', '18%', '15%', '8%', None, None, None, None]); text('$2,675', 'fr', .24, INK, -1.12, .98, .05, .008, .002); text('IN JANUARY', 'nu', .085, BERRYP, -1.12, .85, .05, .003, .001)
    pop('a-wordss', (1.16, -.24, 1.36), 1.74, (-5, 0, -7), t=.055, pad=.03)
    for i, (n, v, c) in enumerate((('Home', '$1,150', C8[0]), ('Debt payments', '$470', C8[1]), ('Groceries', '$407', C8[2]), ('Transport', '$203', C8[3]))): q = empty((.55 + (i % 2) * 1.14, -.62, .50 - (i // 2) * .28), (R(-9), 0, 0)); slab('lg', 1.06, .22, .109, 0, .04, mat('lgw', '#FFFDFB', .5, coat=.2), .008, q); slab('dt', .12, .12, .059, -.012, .01, mat('rg' + c, c, .35), .004, q).location = (-.42, 0, 0); text(n, 'nu', .078, INK, -.31, -.028, -.003, .002, .0006, parent=q, align='LEFT', fit=.46); text(v, 'nu', .085, BERRYP, .30, -.03, -.003, .002, .0006, parent=q)

@scene
def year():
    day('#C9E1F1', '#F8FCFF', 'EVERY MONTH IS SAVED, SO YOU CAN LOOK BACK', '#2D6388', '#DDEDF7', tint=(.94, .98, 1)); hd('Your year at a glance', 'small wins count here', c='#1D3F5C'); book('year6', -.62, 2.7, 0); pop('a-ykept', (1.50, -.2, 1.62), 1.36, (-4, 0, -8), t=.05, pad=.03); pop('a-ywins', (1.44, -.5, .70), 1.36, (-7, 0, -8), t=.05, pad=.03); coin((-2.12, -.7, .16), .16, (84, 0, 14)); stack(-1.82, -.8, 1, .15, seed=4)

@scene
def themes():
    day('#F8E9E2', '#FFFDFA', '5 THEMES, OR PICK ANY SHADE YOU LOVE', BERRYP, None, tint=(1, .97, .95)); hd('Make it yours', 'change it any time, in Settings', wy=1.3, size=.62)
    for i, (n, c, b_) in enumerate((('home', '#F2B6BE', '#E9B9C0'), ('home-sage', '#C2D6B9', '#C5D3BD'), ('home-lavender', '#D3C5EE', '#CDC2E4'), ('home-ocean', '#B9D6EA', '#BACFDF'), ('home-clay', '#EBC3A8', '#E3C2AC'))): x = (i - 2) * .94; arch(x, 1.24, .90, 2.10, c); cell(n, (x, (.25, .05, -.12, .05, .25)[i], 0), 1.70, (6, 3, 0, -3, -6)[i], 7, body=b_); flat_on(text(('Rose', 'Sage', 'Lavender', 'Ocean', 'Clay')[i], 'fr', .15, INK, x * .985, 1.86, .9, .004, .001))

@scene
def dark():
    std('#4A2340', '#5B3150', 'DARK MODE FOLLOWS EVERY THEME', '#FFD9A8', None, **{'key': 190, 'sun': .8, 'amb': .5, 'tint': (.95, .68, .86), 'fill': 110, 'front': 75}); arch(0, 1.21, 3.5, 2.5, '#5E3152'); hd('Made for late nights', 'dark mode, one tap', c='#FFE7D6', sc='#FFB9C9', size=.54, glow=.42); fairy(2.02, 1.18, 30, sag=.12, swags=5); book('home-dark', -.40, 2.5, 0, body='#7A5F72', keys='#3A2A36', glow=.95); cell('home-dark', (1.52, -.46, 0), 1.60, -9, body='#7A5F72', glow=.95); moonlamp(-2.04, -.30, .20, 0, 6); coin((-1.62, -.74, .14), .14, (84, 0, 14))

@scene
def devices():
    day(edge='SAFARI OR CHROME. EACH DEVICE KEEPS ITS OWN NUMBERS.'); hd('Phone, tablet or computer', 'opens in your browser, no app store', size=.55); book('home', -.34, 2.5, 0); ipad('A-T-budget', (1.44, -.44, 0), 1.28, -7, 8, body=BODY); cell('bills', (-1.96, -.46, 0), 1.54, 9)

@scene
def private():
    day('#CDE8DE', '#FAFFFC', 'YOUR NUMBERS STAY ON YOUR OWN DEVICE', '#2C6E5C', '#E0F3EB', tint=(.94, 1, .97)); hd('Private by design', 'just you and your money', c='#1D4A3E'); lock3((-1.30, .1, .92), 1.36, '#2F9C7E', '#EFFFF8', (-4, 5, 10))
    for i, (a, b) in enumerate((('No account', 'nothing to sign up for'), ('No bank login', 'you type what you want'), ('Works offline', 'after you open it once'), ('PIN lock and backup', 'both are in Settings'))): g = empty((.98, .1 - i * .06, 1.80 - i * .47), (R(-4), 0, R(-4))); slab('rw', 2.34, .41, .11, 0, .05, mat('rww', '#FFFFFF', .5, coat=.2), .012, g); tick(-.92, 0, -.03, .24, ('#2F9C7E', '#C8385F', '#6E5BB0', '#E0982A')[i], parent=g); text(a, 'nu', .145, '#1D4A3E', -.70, .015, -.003, .003, .001, parent=g, align='LEFT', fit=1.75); text(b, 'n7', .098, '#5F7E74', -.70, -.125, -.003, .002, .0005, parent=g, align='LEFT', fit=1.75)
    stack(-2.12, -.66, 2, .15, seed=4)

@scene
def demo():
    day('#F8DC94', '#FFFBF0', 'THE DEMO ADDRESS IS IN THE DESCRIPTION', '#8A5108', '#FCEBBB', tint=(1, .96, .86)); hd('Try it free first', 'play with example numbers, then decide', c='#7A1F45', sc='#C8385F', size=.62); book('home', -.10, 2.6, 0); piggy(1.62, -.36, 0, .94, -14, PIG); seal((-1.62, -.40, .66), 1.08, 'Free', 'DEMO', '#E0457F', '#FFFFFF', (-5, 0, 10)); stack(2.18, -.7, 2, .15, seed=3)

@scene
def steps3():
    day(edge='ABOUT 2 MINUTES TO SET UP'); hd('Ready in 3 small steps', 'no formulas, nothing to install from a store', size=.58, ss=.27)
    for i, (n, t, s, k, c) in enumerate((('1', 'Open it', 'from your START HERE guide', 'home', '#C8385F'), ('2', 'Add your pay', 'how much and how often', 'paycheck', '#2F9C7E'), ('3', 'Add your bills', 'they repeat by themselves', 'bills', '#6E5BB0'))):
        g = empty(((i - 1) * 1.58, .1, 1.02), (R(-4), 0, R((1 - i) * 4))); slab('b', 1.46, 1.96, .12, 0, .06, mat('board', '#FFFDFB', .6), .014, g); tile('A-T-' + k, (0, -.05, .18), 1.22, 862 / 1180, '#F3DAD8', parent=g); q = empty((-.54, -.07, .82), (0, 0, 0), g); slab('n', .42, .42, .209, -.03, .03, mat('num' + c, c, .4, coat=.3), .01, q); text(n, 'fr', .28, '#FFFFFF', 0, -.095, -.032, .003, .001, parent=q)
        text(t, 'fr', .2, INK, 0, -.62, -.004, .005, .0015, parent=g, fit=1.3); text(s, 'n7', .098, '#7F5F6B', 0, -.80, -.003, .002, .0005, parent=g, fit=1.32)

@scene
def files():
    day(edge='INSTANT DOWNLOAD  •  PAY ONCE  •  FREE UPDATES'); hd('What you get', 'the app, two guides and an offline copy', size=.6); cell('home', (-1.72, -.18, 0), 1.72, 7); tag('YOUR APP LINK', -1.72, .10, -.55, .09, '#C8385F')
    for p, x, y, z, t, l, c in (('app-start2', -.62, .25, .98, 4, 'START HERE (PDF)', '#2F9C7E'), ('app-guide2', .64, .16, .98, -2, 'USER GUIDE (PDF)', '#6E5BB0')): card(p, (x, y, z), 1.50, (-5, 0, t), ratio=816 / 1056, r=.05, t=.05, base=.7, glow=.22); tag(l, x, .30, y - .22, .085, c)
    laptop('A-L-home', (1.74, .30, 0), 1.12, -8, 12, body=BODY, keys='#FFFFFF'); tag('OFFLINE FILE (HTML)', 1.74, 1.16, .22, .085, '#D9832A')

@scene
def info():
    day('#F6C6C2', edge='QUESTIONS? SEND US A MESSAGE, WE ARE HAPPY TO HELP', arch_c=None); hd('Good to know', None, size=.6, z=2.68, wy=1.3); g = empty((0, .3, 1.26), (R(-4), 0, 0)); slab('b', 4.0, 2.5, .14, 0, .06, mat('board', '#FFFDFB', .6), .014, g)
    T = [('Digital download', ['Nothing is shipped. Please download it on etsy.com in a browser.']), ('Each device keeps its own numbers', ['The backup button moves them to a new phone.']), ('A planning tool, not financial advice', ['The numbers in the photos are examples. For personal use.']), ('How it was made', ['Designed by The QuietWins Studio with the help of AI tools. Every photo', 'and video shows the real app screens with example numbers.', 'The desk scenes are 3D renders.'])]
    for i, (a, L) in enumerate(T):
        z = .97 - i * .515; c = ('#2F9C7E', '#D9832A', '#6E5BB0', '#C8385F')[i]; q = empty((-1.72, -.02, z + .055), (0, 0, 0), g); slab('n', .2, .2, .099, -.02, .02, mat('num' + c, c, .4, coat=.3), .008, q); text(a, 'nu', .17, INK, -1.5, z, -.003, .003, .001, parent=g, align='LEFT')
        for j, b in enumerate(L): text(b, 'n7', .122, '#7F5F6B', -1.5, z - .19 - j * .165, -.003, .002, .0005, parent=g, align='LEFT', fit=3.35)
