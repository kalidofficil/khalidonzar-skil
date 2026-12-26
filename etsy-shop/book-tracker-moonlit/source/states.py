import sys; sys.path.insert(0,'.')
from render import *
import os; os.makedirs('v',exist_ok=True)
r=R('x/ex.xlsx',2003); style_charts(r)
r.set('Lists','P2','=DATE(2027;10;20)')
r.set('Shelves','E17','Books I\'ve read'); r.set('Calendar','C4','October')
cols='D E I J K L N O P S AE AH'.split()
L=r.doc.Sheets.getByName('Library')
F={c:L.getCellRangeByName(c+'34').Formula for c in cols}; print(F)
heart=L.getCellRangeByName('W34').Formula
for c in cols: L.getCellRangeByName(c+'34').Formula=''
def lib(n): r.shot('Library','A27:Z34',f'v/lib{n:02d}')
r.shot('Library','A1:Z6','v/libhead')
lib(0); r.shot('Dashboard','A1:S42','v/dash0'); r.shot('Shelves','A1:AV48','v/shelfA0'); r.shot('Gallery','A1:R21','v/gal0'); r.shot('Monthly Goals','A1:AG24','v/goals0')
n=1
def s(c,v,raw=False):
    global n
    x=L.getCellRangeByName(c+'34')
    if raw: x.Formula=v
    else: x.String=v
    lib(n); n+=1
for k in (3,6,9,11): s('D','Middlemarch'[:k])
for k in (6,12): s('E',F['E'][:k])
for c in 'I J K L O P S'.split(): s(c,F[c],True)
for c in cols: L.getCellRangeByName(c+'34').Formula=F[c]
lib(n)
print('lib states',n)
r.shot('Dashboard','A1:S42','v/dash1'); r.shot('Shelves','A1:AV48','v/shelfA1'); r.shot('Gallery','A1:R21','v/gal1'); r.shot('Monthly Goals','A1:AG24','v/goals1')
r.set('Shelves','E17','My library')
for i,(a,g) in enumerate([('Everything','All'),('Everything','Romance'),('Everything','Mystery'),('5-star reads','All'),('TBR','All')]):
    r.set('Shelves','S17',a); r.set('Shelves','AF17',g); r.shot('Shelves','A1:AV48',f'v/shelfB{i}')
for i,(cell,v) in enumerate([('N5','Top rated'),('D5','Gothic')]):
    r.set('Gallery',cell,v); r.shot('Gallery','A1:R21',f'v/galB{i}')
r.close()
