"""Checks the spreadsheet math against plain Python.

    python3 build_spreadsheet.py --blank --today 2027-06-15 --out /tmp/base.xlsx
    RECALC=/path/to/recalc.py python3 test_spreadsheet.py /tmp/base.xlsx

What it checks, for several cases each:
  * paydays and "covers until" for every pay frequency
  * bills per paycheck (monthly, every 3 months, every 6 months, yearly; due days 29-31 in short months)
  * other income per paycheck, per month (Year tab) and per day (Daily tab), every schedule incl. end dates
  * the debt plan (snowball, avalanche, own order): payoff month of each debt and total interest
  * leftover rolling into the next paycheck
"""
import calendar
import datetime as dt
import json
import os
import subprocess
import sys
import tempfile

from openpyxl import load_workbook

RECALC = os.environ.get('RECALC', 'recalc.py')
CASE = os.path.join(tempfile.mkdtemp(), 'case.xlsx')
BASE = sys.argv[1]
D = dt.date


def eom(y, m):
    return calendar.monthrange(y, m)[1]


def add_months(d, k):
    m = d.month - 1 + k
    y = d.year + m // 12
    m = m % 12 + 1
    return D(y, m, min(d.day, eom(y, m)))


def paydays(freq, first):
    out, n = [], 1
    while True:
        if freq == 'Weekly':
            d = first + dt.timedelta(7 * (n - 1))
        elif freq == 'Every 2 weeks':
            d = first + dt.timedelta(14 * (n - 1))
        elif freq == 'Monthly':
            d = add_months(first, n - 1)
        else:
            idx = n - 1 + (1 if first.day > 15 else 0)
            m = first.month + idx // 2
            y = first.year + (m - 1) // 12
            m = (m - 1) % 12 + 1
            d = D(y, m, 15) if idx % 2 == 0 else D(y, m, eom(y, m))
        out.append(d)
        n += 1
        if d.year > first.year:
            return out


STEP = {'Monthly': 1, 'Every 3 months': 3, 'Every 6 months': 6, 'Yearly': 12}
MONTHS = list(calendar.month_name)[1:]


def bill_days(s, e, bills):
    tot, d = 0, s
    while d <= e:
        for amt, day, rep, first in bills:
            sm = MONTHS.index(first) + 1 if first else 1
            if STEP[rep] == 1:
                sm = 1
            if min(day, eom(d.year, d.month)) == d.day and (d.month - sm) % STEP[rep] == 0:
                tot += amt
        d += dt.timedelta(1)
    return tot


def income_dates(freq, first, last, until):
    out, k = [], 0
    if freq == 'Just once':
        return [first]
    if freq == 'Twice a month (15th + last day)':
        d = D(first.year, first.month, 1)
        while d <= until:
            for x in (D(d.year, d.month, 15), D(d.year, d.month, eom(d.year, d.month))):
                if x >= first and (last is None or x <= last):
                    out.append(x)
            d = add_months(d, 1)
        return out
    while True:
        x = {'Weekly': first + dt.timedelta(7 * k), 'Every 2 weeks': first + dt.timedelta(14 * k),
             'Monthly': add_months(first, k)}[freq]
        if x > until or (last and x > last):
            return out
        out.append(x)
        k += 1


def run(wb):
    wb.save(CASE)
    r = json.loads(subprocess.run(['python3', RECALC, CASE, '300'], capture_output=True, text=True).stdout)
    assert r.get('status') == 'success', r
    return load_workbook(CASE, data_only=True)


def as_date(v):
    return v.date() if hasattr(v, 'date') else v


bad = 0


def check(label, ok, detail=''):
    global bad
    print(f'  {"OK  " if ok else "FAIL"} {label} {detail if not ok else ""}')
    bad += not ok


# ---------------------------------------------------------------- 1. pay frequencies x bills
BILLS = [(1000, 31, 'Monthly', None), (50, 30, 'Monthly', None), (20, 29, 'Monthly', None), (7, 1, 'Monthly', None),
         (13, 15, 'Monthly', None), (99, 16, 'Monthly', None), (300, 31, 'Every 3 months', 'February'),
         (120, 10, 'Every 6 months', 'March'), (500, 29, 'Yearly', 'February'), (80, 5, 'Yearly', 'December')]
cases = [('Weekly', D(2027, 1, 1)), ('Every 2 weeks', D(2027, 1, 15)), ('Twice a month (15th + last day)', D(2027, 1, 15)),
         ('Twice a month (15th + last day)', D(2027, 1, 31)), ('Monthly', D(2027, 1, 31)), ('Monthly', D(2027, 1, 1)),
         ('Every 2 weeks', D(2027, 1, 6))]
print('1. Paydays and bills per paycheck')
for freq, first in cases:
    wb = load_workbook(BASE)
    su = wb['Setup']
    su['D6'], su['D7'], su['D8'], su['D10'] = freq, first, 2000, 'No'
    bl = wb['Bills']
    for i, (a, d, rep, fm) in enumerate(BILLS):
        bl[f'B{8 + i}'], bl[f'C{8 + i}'], bl[f'D{8 + i}'], bl[f'E{8 + i}'], bl[f'F{8 + i}'] = f'b{i}', a, d, rep, fm
    v = run(wb)
    pc = v['Paychecks']
    pd = paydays(freq, first)
    exp = [(d, pd[i + 1] - dt.timedelta(1)) for i, d in enumerate(pd[:-1]) if d.year == first.year]
    got = [(as_date(pc[f'C{r}'].value), as_date(pc[f'D{r}'].value), pc[f'I{r}'].value) for r in range(8, 61) if pc[f'C{r}'].value]
    ok = len(exp) == len(got) and all((s, e, bill_days(s, e, BILLS)) == g for (s, e), g in zip(exp, got))
    check(f'{freq:32} from {first}: {len(got)} paychecks', ok, f'expected {len(exp)}')
    # Year tab bills per month
    yr = v['Year']
    ok = all(abs(yr[f'D{7 + m}'].value - bill_days(D(2027, m + 1, 1), D(2027, m + 1, eom(2027, m + 1)), BILLS)) < 0.01 for m in range(12))
    check('    Year tab bills per month', ok)

# ---------------------------------------------------------------- 2. other income
print('2. Other income (per paycheck, per month, per day)')
SOURCES = [('weekly', 40, 'Weekly', D(2027, 1, 3), None), ('biweekly', 300, 'Every 2 weeks', D(2027, 2, 9), D(2027, 9, 30)),
           ('twice', 150, 'Twice a month (15th + last day)', D(2027, 1, 31), None),
           ('monthly', 500, 'Monthly', D(2027, 1, 31), D(2027, 6, 30)), ('once', 640, 'Just once', D(2027, 3, 12), None)]
wb = load_workbook(BASE)
su = wb['Setup']
su['D6'], su['D7'], su['D8'], su['D10'] = 'Every 2 weeks', D(2027, 1, 8), 2000, 'No'
su['D21'], su['D22'] = D(2027, 1, 1), 1000
for i, (nm, a, fq, f1, l1) in enumerate(SOURCES):
    su[f'C{14 + i}'], su[f'D{14 + i}'], su[f'E{14 + i}'], su[f'F{14 + i}'], su[f'G{14 + i}'] = nm, a, fq, f1, l1
v = run(wb)
dates = {nm: income_dates(fq, f1, l1, D(2028, 2, 1)) for nm, a, fq, f1, l1 in SOURCES}
amt = {nm: a for nm, a, *_ in SOURCES}


def other_between(s, e):
    return sum(amt[nm] for nm, ds in dates.items() for d in ds if s <= d <= e)


pc = v['Paychecks']
rows = [r for r in range(8, 61) if pc[f'C{r}'].value]
ok = all(abs(pc[f'G{r}'].value - other_between(as_date(pc[f'C{r}'].value), as_date(pc[f'D{r}'].value))) < 0.01 for r in rows)
check(f'other income in {len(rows)} paychecks', ok,
      [(as_date(pc[f'C{r}'].value), pc[f'G{r}'].value, other_between(as_date(pc[f'C{r}'].value), as_date(pc[f'D{r}'].value))) for r in rows][:6])
yr = v['Year']
ok = all(abs(yr[f'L{7 + m}'].value - other_between(D(2027, m + 1, 1), D(2027, m + 1, eom(2027, m + 1)))) < 0.01 for m in range(12))
check('other income per month (Year tab)', ok, [yr[f'L{7 + m}'].value for m in range(12)])
dy = v['Daily']
main = set(as_date(pc[f'C{r}'].value) for r in rows)
okd = True
for r in range(8, 374):
    d = as_date(dy[f'B{r}'].value)
    exp = other_between(d, d) + (2000 if d in main else 0)
    if abs((dy[f'C{r}'].value or 0) - exp) > 0.01:
        okd = False
        print('     day', d, dy[f'C{r}'].value, exp)
        break
check('money in, every day for 366 days (Daily tab)', okd)

# ---------------------------------------------------------------- 3. debt plan
print('3. Debt plan')
DEBTS = [('A', 650, 0.2699, 25, 6, 3), ('B', 2400, 0.229, 60, 18, 1), ('C', 6200, 0.079, 285, 28, 4),
         ('D', 9800, 0.055, 180, 10, 2), ('E', 0, 0.1, 30, 5, 5)]


def plan(method, extra_month):
    live = [d for d in DEBTS if d[1] > 0]
    key = {1: lambda d: d[1], 2: lambda d: -d[2], 3: lambda d: d[5]}[method]
    order = sorted(live, key=key)
    bal = [d[1] for d in order]
    budget = sum(d[3] for d in order) + extra_month
    payoff, interest, m = [0] * len(order), 0.0, 0
    while sum(bal) > 0.005 and m < 300:
        m += 1
        owed = [b * (1 + d[2] / 12) for b, d in zip(bal, order)]
        interest += sum(o - b for o, b in zip(owed, bal))
        mins = [min(o, d[3]) for o, d in zip(owed, order)]
        pool = max(0, budget - sum(mins))
        new = []
        for o, mn in zip(owed, mins):
            ex = max(0, min(o - mn, pool))
            pool -= ex
            new.append(round(max(0, o - mn - ex), 2))
        for i, (b0, b1) in enumerate(zip(bal, new)):
            if b0 > 0.005 and b1 <= 0.005:
                payoff[i] = m
        bal = new
    return {d[0]: p for d, p in zip(order, payoff)}, interest, m


for method, name in [(1, 'Snowball (smallest balance first)'), (2, 'Avalanche (highest interest first)'), (3, 'My own order')]:
    wb = load_workbook(BASE)
    su = wb['Setup']
    su['D6'], su['D7'], su['D21'] = 'Every 2 weeks', D(2027, 1, 8), D(2027, 1, 1)
    dp = wb['Debt Payoff']
    dp['D6'], dp['D7'] = name, 50
    for i, (nm, b, apr, mn, due, own) in enumerate(DEBTS):
        dp[f'B{11 + i}'], dp[f'C{11 + i}'], dp[f'D{11 + i}'], dp[f'E{11 + i}'], dp[f'F{11 + i}'], dp[f'G{11 + i}'] = nm, b, apr, mn, due, own
    v = run(wb)
    dv = v['Debt Payoff']
    extra = 50 * 26 / 12
    exp_pay, exp_int, exp_m = plan(method, extra)
    got_pay = {dv[f'B{11 + i}'].value: dv[f'J{11 + i}'].value for i in range(len(DEBTS)) if dv[f'J{11 + i}'].value not in (None, '')}
    ok = got_pay == exp_pay and abs(dv['D27'].value - exp_int) < 0.05 and v['DebtCalc']['C5'].value == exp_m
    check(f'{name:36} payoff months {got_pay}, interest {dv["D27"].value:.2f}', ok, f'expected {exp_pay} {exp_int:.2f} {exp_m}')

# ---------------------------------------------------------------- 4. rollover
print('4. Leftover rolls into the next paycheck')
wb = load_workbook(BASE)
su = wb['Setup']
su['D6'], su['D7'], su['D8'], su['D10'] = 'Every 2 weeks', D(2027, 1, 8), 2000, 'Yes'
wb['Lists']['B2'] = D(2027, 3, 10)
lg = wb['Money Log']
lg['B8'], lg['C8'], lg['E8'] = D(2027, 1, 9), 500, 'x'
v = run(wb)
pc = v['Paychecks']
n_ = [pc[f'N{r}'].value for r in range(8, 14)]
h_ = [pc[f'H{r}'].value for r in range(8, 14)]
ends = [as_date(pc[f'D{r}'].value) for r in range(8, 14)]
exp_h = [0] + [n_[i - 1] if ends[i - 1] < D(2027, 3, 10) else 0 for i in range(1, 6)]
check(f'carried in {h_}', all(abs(a - b) < 0.01 for a, b in zip(h_, exp_h)), f'expected {exp_h}')
print('FAILURES', bad)
sys.exit(1 if bad else 0)
