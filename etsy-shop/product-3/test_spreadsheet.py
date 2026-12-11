"""
test_spreadsheet.py: checks the Set-It-Once Budget engine against plain Python.

    python3 build_spreadsheet.py --blank --today 2027-06-15 --out base.xlsx
    RECALC=/path/to/recalc.py python3 test_spreadsheet.py base.xlsx

It types tricky Recurring lines and Money Log lines into the blank file, recalculates it with
LibreOffice, then checks: every date on the Schedule, one-time changes, the month tabs
(category spent, income, savings, debt), account balances today, and everyday money on the Days tab.
"""
import calendar
import datetime as dt
import json
import os
import subprocess
import sys

from openpyxl import load_workbook

D = dt.date
TODAY = D(2027, 6, 15)
YS, YE = D(2027, 1, 1), D(2027, 12, 31)
RECALC = os.environ.get('RECALC', 'recalc.py')
base = sys.argv[1]
out = base.replace('.xlsx', '-test.xlsx')

REC = [  # item, type, category, amount, freq, first, end, from, to
    ('Pay', 'Income', '💼 Salary', 2000, 'Every 2 weeks', D(2026, 11, 6), None, None, None),
    ('Weekly cleaner', 'Expense', '🏡 Home & household', 40, 'Weekly', D(2026, 12, 29), D(2027, 9, 30), None, None),
    ('Rent', 'Expense', '🏠 Rent', 1200, 'Monthly', D(2027, 1, 31), None, None, None),
    ('Twice', 'Expense', '💡 Utilities', 10, 'Twice a month (15th + last day)', D(2026, 12, 20), None, None, None),
    ('Twice B', 'Expense', '💡 Utilities', 5, 'Twice a month (15th + last day)', D(2027, 3, 3), None, None, None),
    ('4 weeks', 'Income', '🧺 Side hustle', 300, 'Every 4 weeks', D(2026, 12, 1), None, None, 'Cash'),
    ('Bi-monthly', 'Expense', '📱 Phone & internet', 30, 'Every 2 months', D(2026, 11, 30), None, None, None),
    ('Quarterly', 'Expense', '🛡️ Insurance', 90, 'Every 3 months', D(2026, 8, 15), None, None, None),
    ('Half-year', 'Expense', '🛡️ Insurance', 200, 'Every 6 months', D(2027, 5, 31), None, None, None),
    ('Yearly old', 'Expense', '📺 Subscriptions', 120, 'Yearly', D(2024, 2, 29), None, 'Visa card', None),
    ('Once before', 'Income', '🎁 Gifts & refunds', 999, 'Just once', D(2026, 12, 31), None, None, None),
    ('Once in', 'Income', '🎁 Gifts & refunds', 500, 'Just once', D(2027, 4, 2), None, None, 'Savings account'),
    ('Save', 'Savings', 'Trip', 50, 'Monthly', D(2027, 1, 10), D(2027, 6, 10), None, 'Savings account'),
    ('Card', 'Debt payment', 'Loan', 75, 'Monthly', D(2027, 1, 20), None, None, None),
    ('Move', 'Transfer', None, 100, 'Monthly', D(2027, 1, 25), None, 'Everyday checking', 'Cash'),
    ('Too late', 'Expense', '✨ Other', 7, 'Monthly', D(2028, 1, 1), None, None, None),
]
LOGS = [(D(2027, 6, 1), 'Food', None, '🛒 Groceries', 80, None, None),
        (D(2027, 6, 3), 'Coffee', 'Expense', '☕ Coffee & treats', 5, 'Cash', None),
        (D(2027, 6, 14), 'Gift', 'Income', '✨ Other income', 25, None, None),
        (D(2027, 5, 20), 'Shoes', 'Expense', '👗 Clothes', 60, 'Visa card', None),
        (D(2027, 6, 20), 'Future dinner', 'Expense', '🍔 Eating out', 30, None, None),
        (D(2027, 6, 5), 'Extra save', 'Savings', 'Trip', 20, None, 'Savings account')]
CHANGES = [(D(2027, 3, 31), 'Rent', 1250), (D(2027, 4, 30), 'Rent', 0)]
START = {'Everyday checking': 1000, 'Savings account': 500, 'Cash': 50, 'Visa card': -100}


def edate(d, n):
    y, m = divmod(d.month - 1 + n, 12)
    y, m = d.year + y, m + 1
    return D(y, m, min(d.day, calendar.monthrange(y, m)[1]))


def eom(y, m):
    return D(y, m, calendar.monthrange(y, m)[1])


def occurrences(freq, s, end):
    last = min(YE, end or YE)
    if freq == 'Just once':
        return [s] if YS <= s <= last else []
    outl = []
    for i in range(0, 2000):
        if freq in ('Weekly', 'Every 2 weeks', 'Every 4 weeks'):
            d = s + dt.timedelta(days={'Weekly': 7, 'Every 2 weeks': 14, 'Every 4 weeks': 28}[freq] * i)
        elif freq.startswith('Twice'):
            j = i + (1 if s.day > 15 else 0)
            y, m = divmod(s.month - 1 + j // 2, 12)
            y, m = s.year + y, m + 1
            d = D(y, m, 15) if j % 2 == 0 else eom(y, m)
        else:
            step = {'Monthly': 1, 'Every 2 months': 2, 'Every 3 months': 3, 'Every 6 months': 6, 'Yearly': 12}[freq]
            d = edate(s, step * i)
        if d > last:
            break
        if d >= YS:
            outl.append(d)
    return outl


# ---- type the inputs ---------------------------------------------------------------------------
wb = load_workbook(base)
su = wb['Setup']
for r in range(15, 25):
    n = su[f'C{r}'].value
    if n in START:
        su[f'E{r}'] = START[n]
su['D7'] = D(2027, 1, 1)
rc = wb['Recurring']
for k, x in enumerate(REC):
    for col, v in zip('BCDEFGHIJ', x):
        rc[f'{col}{8 + k}'] = v
lg = wb['Money Log']
for k, x in enumerate(LOGS):
    for col, v in zip('BCDEFGH', x):
        lg[f'{col}{8 + k}'] = v
sc = wb['Schedule']
for k, (d, it, a) in enumerate(CHANGES):
    sc[f'L{8 + k}'], sc[f'M{8 + k}'], sc[f'N{8 + k}'] = d, it, a
wb['Savings Goals']['B8'], wb['Savings Goals']['C8'] = 'Trip', 1000
dp = wb['Debt Payoff']
dp['B11'], dp['C11'], dp['D11'], dp['E11'] = 'Loan', 3000, 0.1, 75
wb.save(out)
res = json.loads(subprocess.run([sys.executable, RECALC, out, '300'], capture_output=True, text=True).stdout)
fails = []


def check(name, got, want, tol=0.01):
    ok = (abs((got or 0) - want) <= tol) if isinstance(want, (int, float)) else got == want
    if not ok:
        fails.append(f'{name}: got {got!r}, want {want!r}')


check('recalc errors', res.get('total_errors'), 0)
v = load_workbook(out, data_only=True)

# ---- expected schedule ---------------------------------------------------------------------------
MAIN = 'Everyday checking'
exp = []
for idx, x in enumerate(REC, start=1):
    item, typ, cat, amt, freq, s, end, frm, to = x
    frm = frm or (MAIN if typ in ('Expense', 'Savings', 'Debt payment', 'Transfer') else '')
    to = to or (MAIN if typ == 'Income' else '')
    for d in occurrences(freq, s, end):
        a = amt
        for cd, ci, ca in CHANGES:
            if cd == d and ci == item:
                a = ca
        exp.append((d, idx, item, typ, cat or '', frm, to, a))
exp.sort(key=lambda e: (e[0], e[1]))
s_ = v['Schedule']
got = []
for r in range(8, 1008):
    d = s_[f'B{r}'].value
    if d in (None, ''):
        break
    got.append((d.date(), s_[f'C{r}'].value, s_[f'D{r}'].value, s_[f'E{r}'].value or '', s_[f'F{r}'].value or '', s_[f'G{r}'].value or '', s_[f'I{r}'].value))
check('schedule length', len(got), len(exp))
for g, e in zip(got, exp):
    want = (e[0], e[2], e[3], e[4], e[5], e[6], e[7])
    if g != want:
        fails.append(f'schedule row: got {g}, want {want}')
        break

# ---- month tabs ------------------------------------------------------------------------------------
lines = [(e[0], e[3], e[4], e[5], e[6], e[7], True) for e in exp]
for d, w, t, c, a, f, to in LOGS:
    t = t or 'Expense'
    frm = f or ('' if t == 'Income' else MAIN)
    tto = to or (MAIN if t == 'Income' else '')
    lines.append((d, t, c or '', frm, tto, a, False))


def actual(typ, cat, s, e):
    return sum(l[5] for l in lines if l[1] == typ and (cat is None or l[2] == cat) and s <= l[0] <= e
               and (not l[6] or l[0] <= TODAY))


MS = 18  # month tabs: rows the charts strip pushes the tables down (MS in build_spreadsheet.py)
cats = {}
for r in range(37, 61):
    c = v['Setup'][f'C{r}'].value
    if c:
        cats[r - 37] = c
for mi, t in enumerate(['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Dec']):
    m = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].index(t) + 1
    s, e = D(2027, m, 1), eom(2027, m)
    ws = v[t]
    for k, c in cats.items():
        check(f'{t} spent {c}', ws[f'I{11 + MS + k}'].value, actual('Expense', c, s, e))
    check(f'{t} income actual', ws[f'D{12 + MS}'].value, actual('Income', None, s, e))
    check(f'{t} income planned', ws[f'C{12 + MS}'].value, sum(l[5] for l in lines if l[6] and l[1] == 'Income' and s <= l[0] <= e))
    check(f'{t} savings actual', ws[f'D{16 + MS}'].value, actual('Savings', None, s, e))
    check(f'{t} debt actual', ws[f'D{17 + MS}'].value, actual('Debt payment', None, s, e))

# ---- chart helpers (hidden ChartData tab): a finished month's chart shows what was actually spent
cdv = v['ChartData']
for mi, t in enumerate(['Jan', 'Feb', 'Mar']):
    c0 = 1 + mi * 13
    for i, r in enumerate([13, 14, 15, 16, 17]):
        check(f'{t} chart type {i}', cdv.cell(2 + i, c0 + 1).value or 0, v[t][f'D{r + MS}'].value or 0)
    spent = sorted((v[t][f'I{11 + MS + k}'].value or 0 for k in cats), reverse=True)
    top = [cdv.cell(2 + n, c0 + 8).value for n in range(6)]
    check(f'{t} chart top spent', sum(x for x in top if isinstance(x, (int, float))), sum(x for x in spent[:6] if x > 0))

# ---- accounts and everyday money ------------------------------------------------------------------
def bal(acc, upto):
    b = START.get(acc, 0)
    for l in lines:
        if YS <= l[0] <= upto:
            if l[4] == acc:
                b += l[5]
            if l[3] == acc:
                b -= l[5]
    return b


ac = v['Accounts']
for r in range(8, 18):
    n = ac[f'B{r}'].value
    if n:
        check(f'account today {n}', ac[f'G{r}'].value, bal(n, TODAY))
plan_day = sum(v['Setup'][f'F{r}'].value or 0 for r in range(37, 61) if v['Setup'][f'D{r}'].value == 'Spending') * 12 / 365
dy = v['Days']
for d in (D(2027, 3, 1), TODAY, D(2027, 8, 31)):
    want = bal('Everyday checking', d) + bal('Cash', d) - plan_day * max(0, (d - TODAY).days)
    check(f'everyday money {d}', dy[f'D{5 + (d - YS).days}'].value, want, tol=0.05)
check('goal saved', v['Savings Goals']['F8'].value, actual('Savings', 'Trip', YS, TODAY))
check('debt paid so far', v['Debt Payoff']['M11'].value, actual('Debt payment', 'Loan', YS, TODAY))

print(json.dumps({'checks_failed': len(fails), 'schedule_lines': len(exp), 'fails': fails[:20]}, indent=1, ensure_ascii=False))
sys.exit(1 if fails else 0)
