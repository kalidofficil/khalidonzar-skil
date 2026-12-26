H='<!DOCTYPE html><meta charset=utf8><link rel=stylesheet href=base.css><script src=lib.js defer></script>'
N='<body class=night><div class=stars></div>'
M='../xz/xl/media/image'
FINE='<div class=fine>Screens are the real spreadsheet · example covers are AI illustrations, yours load from the ISBN</div>'
def st(i,x,y,w,rot=0): return f'<img class=st src="{M}{i}.png" style="left:{x}px;top:{y}px;width:{w}px;transform:rotate({rot}deg)">'
def scr(s,c,x,y,w,extra=''): return f'<div class=scr data-s="{s}" data-c="{c}" style="left:{x}px;top:{y}px;width:{w}px;{extra}"></div>'
def head(t,size=250,y=110,x=0,w=3000,al='center'): return f'<h1 class=abs style="left:{x}px;width:{w}px;text-align:{al};top:{y}px;font-size:{size}px">{t}</h1>'
def sub(t,y,size=82,x=150,w=2700,al='center',st=''): return f'<div class="abs sub" style="left:{x}px;width:{w}px;top:{y}px;font-size:{size}px;text-align:{al};{st}">{t}</div>'
def pill(t,x,y,size=70,bg='#FFB3D1',fg='#1a1440',st=''): return f'<span class="abs pill" style="left:{x}px;top:{y}px;font-size:{size}px;background:{bg};color:{fg};padding:{size*.28:.0f}px {size*.62:.0f}px;{st}">{t}</span>'
S={}
def thumb(bg,title,pb,pf):
    return bg+f'''<h1 class=abs style="left:0;width:3000px;text-align:center;top:62px;font-size:520px;white-space:nowrap;color:{title};-webkit-text-stroke:9px {title}">Book Tracker</h1>
<div class=abs style="left:0;width:3000px;text-align:center;top:572px"><span class=pill style="background:{pb};color:{pf};font-size:112px;padding:16px 80px 24px">Google Sheets + Excel</span></div>'''+scr('shelves','.0085,.071,.9875,.597',100,816,2800)+f'''
<div class="abs pill" style="left:2010px;top:1985px;background:#FFE08A;color:#1a1440;box-shadow:0 16px 50px rgba(0,0,0,.5);border:12px solid #fff;transform:rotate(-4deg);font:700 italic 148px/1 CG;padding:22px 62px 46px">fills itself in</div>'''
S['01-thumbnail']=thumb(N,'#FFF6EC','#FFB3D1','#1a1440')
S['01-thumbnail-light']=thumb('<body style="background:linear-gradient(170deg,#F9DCE9,#E3D4FA 60%,#CBD6FB)">','#1d1950','#1d1950','#FFE3EF')
# 2 how it works
lab=lambda t,x,y:pill(t,x,y,58)
S['02-type-once']=N+head('Type a book <em>once</em>',290,60)+scr('library_row','0,0,1,.995',100,370,2800,'border-width:12px;border-radius:30px;border-color:#FFA9CB')+sub('…and every page <span class=pk>fills itself in</span>',1052,st='font:600 150px/1 CG;color:#FFF6EC')+\
 scr('dash','.0,.046,.975,.366',100,1300,1370)+scr('shelves','.0085,.071,.9875,.561',1530,1300,1370)+lab('Dashboard',190,1252)+lab('Bookshelves',1620,1252)
S['03-dashboard']=N+head('Your whole reading life, <em>at a glance</em>',205,104)+scr('dash','.0,.0,.978,.364',100,390,2800)
def strip(n,y,l,t): return scr(n,'.0085,.0,.9875,1',160,y,2680,'border-width:12px;border-radius:30px')+pill(l,372,y+24,64,t)
S['04-shelves']=N+head('One shelf, <em>any books you want</em>',236,76)+strip('strip0',372,'Whole library','#FFB3D1')+strip('strip1',977,'Just romance','#C9B4FF')+strip('strip3',1582,'5-star reads','#FFE08A')
S['05-covers']=N+head('Every cover, <em>beautifully displayed</em>',230,84)+scr('gallery','.0,.072,.985,.619',310,370,2380)
S['06-goals']=N+head('Watch the <em>moon</em> fill up as you read',214,96)+scr('goals','.0,.12,.908,.915',150,378,2700)
S['07-tbr']=N+head('Can’t choose? <em>Let it pick for you</em>',240,80)+scr('tbr','.0,.078,.99,.487',100,380,2800)+scr('tbr','.0,.619,.99,.939',100,1590,2000)+sub('Your TBR pile, plus a wishlist with prices and release countdowns',1640,82,x=2170,w=740,al='left',st='color:#FFF6EC')
S['08-year']=N+head('Your reading year, <em>wrapped</em>',250,76)+scr('year','.0,.052,.925,.715',525,370,1950)+st(25,130,1500,330)+st(14,2590,520,280,8)
S['09-month']=N+head('Every month gets <em>its own page</em>',240,76)+scr('mood','.0,.0,.9,.71',90,390,1400)+scr('cal','.0,.0,.985,.655',1540,390,1370)+pill('Mood board',560,2030,76)+pill('Finished-book calendar',1770,1500,76,'#C9B4FF')+st(8,2030,1700,390)
S['10-habit']=N+head('Build the <em>reading habit</em>',270,70)+scr('habit','.0,.125,.99,.985',100,480,2800)
S['11-book-page']=N+head('A page for <em>every book you love</em>',240,84)+scr('bookpage','.0,.0,.925,.665',260,350,2480)+pill('Half-star ratings',260,2000,70)+pill('Spice 0–5 🌶️',1010,2000,70,'#FFE08A')+pill('Tropes & moods',1590,2000,70,'#C9B4FF')+pill('Fave quotes',2255,2000,70,'#A9D4FF')
S['12-series']=N+head('Always know <em>what’s next</em> in a series',205,100)+scr('series','.0,.13,.99,.99',100,390,2800)+pill('Progress',250,1905,78)+pill('Average rating',760,1905,78,'#C9B4FF')+pill('Next up',1500,1905,78,'#FFE08A')+pill('Up to 20 series',1960,1905,78,'#A9D4FF')
S['12b-challenge']=N+head('24 prompts that <em>tick themselves</em>',246,80)+scr('challenge','.0,.05,.99,.375',150,384,2700)
tabs=[('dash','.0,.0,.97,.42','Dashboard'),('library','.0,.0,.62,.86','Library'),('shelves','.0,.0,1,.62','Bookshelves'),('gallery','.0,.0,1,.52','Cover Gallery'),('bookpage','.0,.0,.93,.77','Book Page'),('series','.0,.0,1,1','Series'),('tbr','.0,.0,1,1','TBR & Wishlist'),('habit','.0,.0,1,1','Reading Habit'),('goals','.0,.0,.92,.88','Monthly Goals'),('mood','.0,.0,.9,.46','Mood Board'),('challenge','.0,.0,1,.38','Challenge'),('cal','.0,.0,1,.78','Calendar'),('year','.0,.0,.93,.53','Year in Books'),('setup','.0,.0,1,.62','Setup'),('start','.0,.0,1,.62','Start Here')]
g=''
for i,(s,c,l) in enumerate(tabs):
    x=90+(i%5)*570; y=420+(i//5)*595
    g+=f'<div class=abs style="left:{x}px;top:{y}px;width:540px;height:430px;overflow:hidden;border-radius:26px;border:8px solid #4a5299;background:#121a33"><div data-s="{s}" data-c="{c}" style="width:524px"></div></div><div class=abs style="left:{x}px;width:540px;top:{y+442}px;text-align:center;font-weight:600;font-size:62px;white-space:nowrap">{l}</div>'
S['13-15-tabs']=N+head('15 tabs, <em>all connected</em>',270,80)+g
def card(x,y,w,h,inner): return f'<div class=abs style="left:{x}px;top:{y}px;width:{w}px;height:{h}px;background:rgba(74,82,153,.34);border:4px solid #59609f;border-radius:48px;padding:54px 60px">{inner}</div>'
def cc(t,d): return f'<div style="font-weight:700;font-size:84px;line-height:1.1">{t}</div><div class=sub style="font-size:64px;margin-top:18px">{d}</div>'
S['14-start']=N+head('Ready in <em>4 easy steps</em>',270,80)+''.join(card(100+(i%2)*1420,430+(i//2)*480,1380,440,f'<div style="position:absolute;left:54px;top:26px;font:700 italic 270px/1 CG;color:#FFA9CB">{i+1}</div><div style="margin-left:230px;padding-top:12px">{cc(*t)}</div>') for i,t in enumerate([('Download','Open the START-HERE PDF from your Etsy purchases'),('Make a copy','Click the link. Google Sheets saves your own copy'),('Allow covers','Click “Allow access” once so covers can load'),('Add your books','Type in the Library tab and watch it fill')]))+card(100,1420,2800,660,f'''<div style="font:600 118px/1 CG">What you <em class=pk>get</em></div><div style="display:grid;grid-template-columns:1fr 1fr;gap:34px 80px;margin-top:46px;font-size:68px;font-weight:600"><div>✓ Google Sheets, with examples</div><div>✓ Google Sheets, blank</div><div>✓ Excel files (Microsoft 365)</div><div>✓ START-HERE PDF guide</div></div><div class=sub style="font-size:56px;margin-top:50px">Free Google account, or Excel for Microsoft 365. Digital download, nothing is shipped.</div>''')
def photo(src,pos,t,x,y,w): return f'<body><img class=abs src="../own/{src}.jpg" style="left:0;top:0;width:3000px">'+f'<div class=abs style="left:{x}px;top:{y}px;width:{w}px;background:#141b42;border-radius:56px;padding:70px 80px 84px;box-shadow:0 30px 90px rgba(0,0,0,.5)"><h1 style="font-size:206px">{t}</h1></div>'
S['15-cozy-tablet']=photo('09n','','Curl up with your <em>whole library</em>',1500,70,1430)
S['16-cozy-desk']=photo('12n','','Your nightly <em>reading ritual</em>',60,70,1300)
if __name__=='__main__':
    import os,glob
    for f in glob.glob('slides/*.html'): os.remove(f)
    for k,v in S.items():
        if k[:2] in('01','14','15','16'): f=''
        else: f=FINE
        open(f'slides/{k}.html','w').write(H+v+f+'</body>')
    print(' '.join(S))
