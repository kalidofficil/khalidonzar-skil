"""
cross_check_v2.py — proves Planner 2.0 and the app give the same numbers.

    python3 cross_check.py [number_of_random_cases]     (default 12)

For each case it types debts into a copy of Debt-Free-Payoff-Planner-Blush.xlsx, lets
LibreOffice calculate every formula, and compares the results with the app's
own math file (../debt-payoff-app/src/payoff-math.js, run with Node):
months, total interest and total paid for all three ways, the payoff order
with each debt's month, and this month's payments. Needs LibreOffice and Node.
"""
import json
import os
import random
import shutil
import subprocess
import sys
import tempfile
from openpyxl import load_workbook

HERE = os.path.dirname(os.path.abspath(__file__))
BOOK = os.path.join(HERE, 'Debt-Free-Payoff-Planner-Blush.xlsx')
MATH = os.path.join(HERE, '..', 'debt-payoff-app', 'src', 'payoff-math.js')
RECALC = os.environ.get('RECALC', 'recalc.py')  # path to the xlsx skill's recalc.py

FIXED = [
    # name, debts [(name, balance, apr %, min)], extra, method
    ('example', [('Card A', 1200, 24.99, 35), ('Card B', 3400, 27.99, 85),
                 ('Car loan', 7800, 6.9, 240), ('Student loan', 9500, 5.5, 110)], 150, 'Snowball'),
    ('ties + blanks between rows', [('A', 500, 20, 25), None, ('B', 500, 20, 25), ('C', 500, 22, 25),
                                    None, ('D', 2000, 22, 60)], 75, 'Avalanche'),
    ('zero interest + cascade in month 1', [('A', 30, 0, 10), ('B', 500, 0, 10)], 100, 'Snowball'),
    ('minimum below interest (never paid)', [('Big', 10000, 30, 100), ('Small', 300, 10, 50)], 0, 'Snowball'),
    ('fifteen debts', [(f'D{i}', 300 * i + 17.35, 3 + 1.9 * i, 15 + 4 * i) for i in range(1, 16)], 222.22, 'Avalanche'),
    ('one debt, no extra', [('Only', 100, 12, 50)], 0, 'Snowball'),
]

def random_case(rng, n):
    debts = []
    for i in range(rng.randint(1, 15)):
        bal = round(rng.uniform(50, 25000), 2)
        apr = round(rng.choice([0, rng.uniform(1, 36)]), 2)
        mn = round(max(10, bal * rng.uniform(0.01, 0.06)), 2)
        debts.append((f'Debt {i + 1}', bal, apr, mn))
    return (f'random {n}', debts, round(rng.choice([0, rng.uniform(0, 600)]), 2), rng.choice(['Snowball', 'Avalanche']))

def app_results(debts, extra):
    clean = [{'id': str(i), 'name': d[0], 'balance': d[1], 'apr': d[2], 'minPayment': d[3]}
             for i, d in enumerate(debts) if d]
    js = (f"const M=require({json.dumps(MATH)});"
          f"const r=M.compareAll({json.dumps(clean)},{extra});"
          f"process.stdout.write(JSON.stringify(r));")
    return json.loads(subprocess.check_output(['node', '-e', js]))

def sheet_results(debts, extra, method, tmp):
    wb = load_workbook(BOOK)
    md = wb['My Debts']
    for i in range(15):
        r = 5 + i
        d = debts[i] if i < len(debts) else None
        md[f'C{r}'], md[f'E{r}'], md[f'F{r}'], md[f'G{r}'], md[f'H{r}'], md[f'I{r}'], md[f'J{r}'] = (
            (d[0], None, d[1], d[2] / 100, d[3], None, None) if d else (None,) * 7)
    md['E22'], md['E23'] = extra, method
    path = os.path.join(tmp, 'case.xlsx')
    wb.save(path)
    out = json.loads(subprocess.check_output([sys.executable, RECALC, path, '300']))
    assert out.get('status') == 'success', out
    wbv = load_workbook(path, data_only=True)
    v, m = wbv['Calc'], wbv['My Debts']
    res = {}
    for key, row in (('snowball', 40), ('avalanche', 41), ('minimums', 44)):
        res[key] = {'months': v[f'B{row}'].value if v[f'C{row}'].value else '30+ years',
                    'interest': v[f'D{row}'].value, 'paid': v[f'E{row}'].value}
    rows = [r for r in range(5, 20) if v[f'B{r}'].value not in (None, '')]
    rows.sort(key=lambda r: (v[f'C{r}'].value, v[f'B{r}'].value))
    res['order'] = [(m[f'C{r}'].value, v[f'C{r}'].value) for r in rows]
    slot = sorted(rows, key=lambda r: v[f'B{r}'].value)
    res['first'] = [(m[f'C{r}'].value, v[f'G{r}'].value) for r in slot]
    return res

def compare(case, tmp):
    name, debts, extra, method = case
    app = app_results(debts, extra)
    sh = sheet_results(debts, extra, method, tmp)
    problems = []
    for key in ('snowball', 'avalanche', 'minimums'):
        a, s = app[key], sh[key]
        fits = a['payable'] and a['months'] <= 360   # the sheet runs 30 years
        months = a['months'] if fits else '30+ years'
        if s['months'] != months:
            problems.append(f'{key} months: app {months}, sheet {s["months"]}')
        if fits:
            if round(s['interest'], 2) != a['totalInterest']:
                problems.append(f'{key} interest: app {a["totalInterest"]}, sheet {s["interest"]}')
            if round(s['paid'], 2) != a['totalPaid']:
                problems.append(f'{key} paid: app {a["totalPaid"]}, sheet {s["paid"]}')
    chosen = app[method.lower()]
    if chosen['payable'] and chosen['months'] <= 360:
        want = [(o['name'], o['month']) for o in chosen['order']]
        if sh['order'] != want:
            problems.append(f'order: app {want}, sheet {sh["order"]}')
    want_first = [(f['name'], f['payment']) for f in chosen['firstMonth']]
    got_first = [(n, round(p, 2)) for n, p in sh['first']]
    if got_first != want_first:
        problems.append(f'this month: app {want_first}, sheet {got_first}')
    status = 'OK  ' if not problems else 'FAIL'
    s = app['snowball']
    print(f'{status} {name:38s} snowball {s["months"]} mo ${s["totalInterest"]:,.2f}'
          f' | avalanche {app["avalanche"]["months"]} | minimums {app["minimums"]["months"]}'
          f'{"" if app["minimums"]["payable"] else " (never)"}')
    for p in problems:
        print('     ', p)
    return not problems

if __name__ == '__main__':
    n = int(sys.argv[1]) if len(sys.argv) > 1 else 12
    rng = random.Random(20261209)
    cases = FIXED + [random_case(rng, i + 1) for i in range(n)]
    tmp = tempfile.mkdtemp()
    try:
        ok = sum(compare(c, tmp) for c in cases)
    finally:
        shutil.rmtree(tmp)
    print(f'\n{ok} of {len(cases)} cases match')
    sys.exit(0 if ok == len(cases) else 1)
