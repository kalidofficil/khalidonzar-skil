import json,sys,glob
def num(v):
    try: return int(str(v).replace(',',''))
    except: return 0
for f in sorted(glob.glob('erank-pinterest-*.json')):
    d=json.load(open(f)); print('\n##',f)
    for k in sorted(d['keywords'],key=lambda k:-k['avg_searches']['order_value'])[:18]:
        tr={t['date']:t['value'] for t in k['search_trend']}
        print(f"{k['keyword'][:44]:44} {k['avg_searches']['value']:>7}  Dec25 {tr.get('Dec 2025',0):>5} Jan26 {tr.get('Jan 2026',0):>5} Nov26 {tr.get('Nov 2026',0):>5}")
