"""Checks the paycheck dates and bills-per-paycheck math against plain Python for every pay frequency.

    RECALC=/path/to/recalc.py python3 test_spreadsheet.py preview.xlsx
"""
import datetime as dt, calendar, subprocess, json, sys, os, tempfile
CASE = os.path.join(tempfile.mkdtemp(), 'case.xlsx')
from openpyxl import load_workbook
RECALC=os.environ.get('RECALC', 'recalc.py')
def eom(y,m): return calendar.monthrange(y,m)[1]
def add_months(d,k):
    m=d.month-1+k; y=d.year+m//12; m=m%12+1
    return dt.date(y,m,min(d.day,eom(y,m)))
def paydays(freq, first):
    out=[]; n=1
    while True:
        if freq=='Weekly': d=first+dt.timedelta(7*(n-1))
        elif freq=='Every 2 weeks': d=first+dt.timedelta(14*(n-1))
        elif freq=='Monthly': d=add_months(first,n-1)
        else:
            idx=n-1+(1 if first.day>15 else 0); m=first.month+idx//2; y=first.year+(m-1)//12; m=(m-1)%12+1
            d=dt.date(y,m,15) if idx%2==0 else dt.date(y,m,eom(y,m))
        out.append(d); n+=1
        if d.year>first.year: return out
def bills_in(bills, s, e):
    tot=0; d=s
    while d<=e:
        for amt,day in bills:
            if min(day,eom(d.year,d.month))==d.day: tot+=amt
        d+=dt.timedelta(1)
    return tot
cases=[('Weekly',dt.date(2027,1,1)),('Every 2 weeks',dt.date(2027,1,15)),('Twice a month (15th + last day)',dt.date(2027,1,15)),
       ('Twice a month (15th + last day)',dt.date(2027,1,31)),('Monthly',dt.date(2027,1,31)),('Monthly',dt.date(2027,1,1)),('Every 2 weeks',dt.date(2027,1,6))]
bills=[(1000,31),(50,30),(20,29),(7,1),(13,15),(99,16)]
bad=0
for freq,first in cases:
    wb=load_workbook(sys.argv[1])
    st=wb['Start Here']; st['D9']=freq; st['D10']=first; st['D11']=2000
    bl=wb['Bills']
    for r in range(8,38):
        for c in 'BCD': bl[f'{c}{r}']=None
    for i,(a,d) in enumerate(bills):
        bl[f'B{8+i}']=f'b{i}'; bl[f'C{8+i}']=a; bl[f'D{8+i}']=d
    wb.save(CASE)
    r=json.loads(subprocess.run(['python3',RECALC,CASE,'120'],capture_output=True,text=True).stdout)
    assert r['status']=='success', r
    v=load_workbook(CASE,data_only=True)['Paychecks']
    pdays=paydays(freq,first)
    exp=[(d, pdays[i+1]-dt.timedelta(1)) for i,d in enumerate(pdays[:-1]) if d.year==first.year]
    got=[(v[f'C{r}'].value.date(), v[f'D{r}'].value.date(), v[f'F{r}'].value) for r in range(8,61) if v[f'C{r}'].value]
    ok = len(exp)==len(got)
    for (s,e),(gs,ge,gf) in zip(exp,got):
        eb=bills_in(bills,s,e)
        if (s,e,eb)!=(gs,ge,gf): ok=False; print('  MISMATCH',freq,first,s,e,eb,'got',gs,ge,gf)
    yearly=sum(g[2] for g in got)
    print(f'{freq:32} {first}  paychecks={len(got)} (expected {len(exp)})  bills total={yearly}  {"OK" if ok else "FAIL"}')
    bad+= not ok
print('FAILURES', bad)
