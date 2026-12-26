import json
from mk_base import H,N,M,st,scr,head,sub,pill
D=json.load(open('covh.json'))
S={}
def cov(t,x,y,w,rot=0,sh='0 30px 60px rgba(4,4,25,.6)',z=1): return f'<img class=abs src="../{D[t]}" style="left:{x}px;top:{y}px;width:{w}px;border-radius:{w*.025:.0f}px;transform:rotate({rot}deg);box-shadow:{sh};z-index:{z}">'
LIGHT='<body style="background:radial-gradient(1500px 1200px at 85% 0%,#fff 0,rgba(255,255,255,0) 60%),linear-gradient(165deg,#FFE3EE,#EBDDFD 55%,#CFDBFD)">'
def moon(x,y,d,o=1):
    c=x+d/2;e=y+d/2;R=d*1.25
    return f'<div class=abs style="left:{c-R:.0f}px;top:{e-R:.0f}px;width:{2*R:.0f}px;height:{2*R:.0f}px;background:radial-gradient(circle closest-side,rgba(255,226,155,.75) 38%,rgba(255,220,150,.42) 50%,rgba(255,214,145,.16) 70%,rgba(255,214,145,0) 100%)"></div><div class=abs style="left:{x}px;top:{y}px;width:{d}px;height:{d}px;border-radius:50%;background:radial-gradient(circle at 38% 34%,#fffdf2 0,#ffeeb8 45%,#f7d38a 78%,#eebf74)"></div>'
def T1(bg,tc,pb,pf,m=''):
    return bg+m+f'''<h1 class=abs style="left:0;width:3000px;text-align:center;top:58px;font-size:438px;white-space:nowrap;color:{tc};-webkit-text-stroke:9px {tc};paint-order:stroke fill">Book Tracker</h1>
<div class=abs style="left:0;width:3000px;text-align:center;top:500px"><span class=pill style="background:{pb};color:{pf};font-size:128px;padding:14px 84px 24px">Google Sheets + Excel</span></div>'''+scr('shelves','.0085,.071,.7085,.60',-16,722,3032,'border-radius:0;border-width:16px')+'''
<div class="abs pill" style="left:1500px;top:1935px;background:#FFE08A;color:#1a1440;box-shadow:0 16px 50px rgba(0,0,0,.55);border:14px solid #fff;transform:rotate(-4deg);font:700 italic 178px/1 CG;padding:20px 66px 50px;z-index:5">fills itself in</div>'''
S['T1']=T1(N,'#FFF6EC','#FFB3D1','#1a1440')
S['T1L']=T1(LIGHT,'#1d1950','#1d1950','#FFE3EF')
fan=['Anne of Green Gables','The Secret Garden','Jane Eyre','Dracula',"Alice's Adventures in Wonderland",'Pride and Prejudice','The Wonderful Wizard of Oz']
import math
def arc(ts,cx,cy,R,w,step,z0=1):
    o=''
    for i,t in enumerate(ts):
        a=(i-(len(ts)-1)/2)*step; x=cx+R*math.sin(math.radians(a))-w/2; y=cy-R*math.cos(math.radians(a))
        o+=cov(t,x,y,w,a,z=z0+len(ts)-abs(i-len(ts)//2))
    return o

# crop helper: px box in v-units (150dpi) of an image dpi -> data-c fractions
from PIL import Image
Image.MAX_IMAGE_PIXELS=None
SZ={}
def px(f,x0,y0,x1,y1,dpi,base=150):
    if f not in SZ: SZ[f]=Image.open(f).size
    w,h=SZ[f]; k=dpi/base; return f'{x0*k/w:.5f},{y0*k/h:.5f},{x1*k/w:.5f},{y1*k/h:.5f}'
def tile(d,s,c,x,y,w,extra='border-width:10px;border-radius:34px'): return f'<div class=scr data-d="../{d}/" data-s="{s}" data-c="{c}" style="left:{x}px;top:{y}px;width:{w}px;{extra}"></div>'
PLUM='<body style="background:radial-gradient(1500px 1100px at 80% -5%,#8a3f86 0,rgba(138,63,134,0) 70%),linear-gradient(170deg,#4a1f57,#2a1444)"><div class=stars></div>'
PERI='<body style="background:radial-gradient(1500px 1100px at 15% 0%,#fff 0,rgba(255,255,255,0) 60%),linear-gradient(165deg,#DCE3FF,#D9CCFB 60%,#F6D6EA)">'
DK='<style>h1{color:#1d1950!important}h1 em{color:#B52E78!important}.fine{color:#4b4680!important;opacity:.85!important}.scr{box-shadow:0 0 0 3px #7f7ac2,0 50px 90px rgba(60,40,120,.35)!important}</style>'
LT=LIGHT+DK; PR=PERI+DK
def hero(bg,tc,pb,pf,glow=1):
    f=['The Time Machine','The Secret Garden','Wuthering Heights','Dracula','Pride and Prejudice','The Wonderful Wizard of Oz','Mansfield Park']
    return bg+moon(890,250,1220)+f'''<h1 class=abs style="left:0;width:3000px;text-align:center;top:40px;font-size:438px;white-space:nowrap;color:{tc}!important;-webkit-text-stroke:9px {tc};z-index:20;text-shadow:{'0 6px 50px rgba(12,10,50,.8)' if glow else '0 0 50px rgba(255,255,255,.9)'}">Book Tracker</h1>'''+arc(f,1500,3590,3025,575,9.6)+scr('shelves','.0085,.2563,.5805,.4',-16,1392,3032,'border-radius:0;border-width:16px;z-index:12')+f'''<div class=abs style="left:0;width:3000px;text-align:center;top:1275px;z-index:22"><span class=pill style="background:{pb};color:{pf};font-size:136px;padding:16px 86px 26px;box-shadow:0 18px 60px rgba(0,0,20,.6)">Google Sheets + Excel</span></div>'''
S['01-thumbnail']=hero(N,'#FFF6EC','#FFB3D1','#1a1440')
S['01-thumbnail-light']=hero(LIGHT,'#1d1950','#1d1950','#FFE3EF',0)
def ph(img,x,y,w,t,g='180deg',size=236,ty=70,al='center',tx=0,tw=3000): return f'''<body style="background:#0d1430"><img class=abs src="../own/{img}.jpg" style="left:{x}px;top:{y}px;width:{w}px"><div class=abs style="inset:0;background:linear-gradient({g},rgba(10,12,40,.93),rgba(10,12,40,.62) 17%,rgba(10,12,40,0) 34%)"></div><h1 class=abs style="left:{tx}px;width:{tw}px;text-align:{al};top:{ty}px;font-size:{size}px;text-shadow:0 6px 40px rgba(0,0,0,.6)">{t}</h1>'''
S['02-moon']=ph('s_moon',-330,-170,3400,'Your whole library, <em>in your lap</em>',size=232)
lab2=lambda t,x,w,y:f'<div class=abs style="left:{x}px;width:{w}px;top:{y}px;text-align:center;font-weight:700;font-size:74px;color:#1d1950">{t}</div>'
RW='<div class=abs style="left:300px;top:372px;width:2400px;border:14px solid #E0579B;border-radius:40px;overflow:hidden;box-shadow:0 50px 90px rgba(60,40,120,.35);background:#121a33"><div data-d="../Z/" data-s="libhead" data-c="'+px('Z/libhead.png',97,285,869,346,500)+'" style="width:2372px"></div><div data-d="../Z/" data-s="lib14" data-c="'+px('Z/lib14.png',97,1078,869,1222,500)+'" style="width:2372px"></div></div>'
def cd(i,x,y): return tile('R','dash',px('R/dash.png',42+i*328.5,234,42+i*328.5+326,458,320),x,y,690)
S['03-type-once']=LT+head('Type a book <em>once</em>',290,46)+RW+f'<div class=abs style="left:0;width:3000px;text-align:center;top:1046px;font:700 italic 160px/1 CG;color:#1d1950">…and everything <span style="color:#B52E78">fills itself in</span></div>'+\
 cd(0,90,1225)+cd(1,90,1712)+cd(4,800,1225)+tile('R','dash',px('R/dash.png',640,1163,1340,1643,320),800,1712,690)+tile('Z','shelfA1',px('Z/shelfA1.png',1396,650,1727,1111,450),1510,1225,690)+tile('Z','gal1',px('Z/gal1.png',34,446,306,825,450),2220,1225,690)
cards=''.join(tile('R','dash',px('R/dash.png',42+i*328.5,234,42+i*328.5+326,458,320),100+(i%4)*705,350+(i//4)*500,685) for i in range(8))
S['04-dashboard']=N+head('Every stat, <em>counted for you</em>',262,66)+cards+tile('R','dash',px('R/dash.png',42,1032,2690,1650,320),100,1372,2800)
def sh(n,y0,x,y,w,x1,l,c): return  tile('V',n,px(f'V/{n}.png',35,y0,x1,y0+(478 if w>2000 else 475),225),x,y,w,'border-width:10px;border-radius:28px')+(f'<div class="abs pill" style="right:{3000-x-w+36}px;top:{y+30}px;background:{c};color:#1a1440;font-size:{82 if w<2000 else 58}px;padding:12px 48px 18px;z-index:5">{l}</div>')
S['05-shelves']=PR+head('One shelf, <em>any books you want</em>',244,60)+sh('shelfB0',642,100,330,2800,2419,'Everything','#FFB3D1')+\
 sh('shelfB1',645,100,910,1385,1085,'Just romance','#FFB3D1')+sh('shelfB2',645,1515,910,1385,1085,'Just mystery','#FFE08A')+sh('shelfB3',645,100,1532,1385,1085,'5-star reads','#C9B4FF')+sh('shelfB4',645,1515,1532,1385,1085,'To be read','#A9D4FF')
S['06-covers']=N+head('Your books, <em>cover first</em>',280,56)+tile('R','gallery','.012,.143,.7375,.4625',100,356,2800)
S['07-laptop']=f'''<body><img class=abs src="../own/s_flat.jpg" style="left:0;top:0;width:3000px"><div class=abs style="left:560px;top:1300px;width:1880px;background:#141b42;border:6px solid #59609f;border-radius:60px;padding:60px 40px 74px;text-align:center;box-shadow:0 40px 110px rgba(0,0,0,.6)"><h1 style="font-size:226px">Opens in the apps <em>you already have</em></h1><div style="margin-top:44px"><span class=pill style="background:#FFB3D1;color:#1a1440;font-size:88px;padding:16px 60px 22px">Google Sheets + Excel</span></div></div>'''
leg=''.join(f'<div class=abs style="left:150px;top:{470+i*325}px;font-size:200px;line-height:1">{e}</div><div class=abs style="left:410px;top:{500+i*325}px;font:700 130px/1.1 CG;color:#FFF6EC">{t}</div>' for i,(e,t) in enumerate([('🌑','0%'),('🌒','25%'),('🌓','50%'),('🌔','75%'),('🌕','Goal!')]))
S['08-goals']=PLUM+head('Watch the <em>moon</em> fill as you read',222,86)+leg+tile('Z','goals',px('Z/goals.png',58,648,1768,2000,360,220),760,370,2140)
S['09-year']=LT+head('Your reading year, <em>wrapped</em>',262,56)+tile('R','year',px('R/year.png',48,300,3950,1832,320,220),100,346,2800)+tile('R','year',px('R/year.png',48,2955,3950,3790,320,220),100,1500,2800)
S['10-tbr']=N+head('Can’t choose? <em>Let it pick for you</em>',240,70)+tile('R','tbr',px('R/tbr.png',50,300,2770,1130,320,220),100,350,2800)+tile('R','tbr',px('R/tbr.png',50,1168,2560,1700,320,220),100,1290,2800)+f'<div class=abs style="left:0;width:3000px;text-align:center;top:1965px"><span class=pill style="background:#FFE08A;color:#1a1440;font-size:88px;padding:16px 60px 22px">Plus a wishlist with release countdowns</span></div>'
S['11-bed']=ph('s_bed',0,0,3000,'Pick your next read <em>from bed</em>',size=246,ty=70)
S['12-book-page']=PR+head('A page for <em>every book you love</em>',240,66)+tile('R','bookpage','.012,.155,.925,.725',190,340,2620)+pill('Half-star ratings',150,1885,80)+pill('Spice 0–5 🌶️',955,1885,80,'#FFE08A')+pill('Tropes',1640,1885,80,'#C9B4FF')+pill('Favorite quotes',2085,1885,80,'#A9D4FF')
S['13-series']=PLUM+head('Never lose <em>your place</em> in a series',216,90)+tile('R','series','.012,.135,.99,.985',100,390,2800)+pill('Books read',250,1910,82)+pill('Average rating',860,1910,82,'#C9B4FF')+pill('Next up',1650,1910,82,'#FFE08A')+pill('Up to 20 series',2120,1910,82,'#A9D4FF')
hc=[(1262,1782),(1855,2378)]
S['14-habit']=LT+head('Build a <em>reading streak</em>',280,50)+tile('Z','habit',px('Z/habit.png',1268,328,1777,548,500,220),100,350,1385)+tile('Z','habit',px('Z/habit.png',1864,328,2372,548,500,220),1515,350,1385)+tile('R','habit','.012,.30,.985,.888',100,990,2800)
S['15-challenge']=N+head('24 prompts that <em>tick themselves</em>',246,76)+tile('R','challenge','.012,.045,.99,.366',100,370,2800)
S['16-month']=PR+head('Every month gets <em>its own page</em>',244,60)+tile('R','mood','.0,.0,.9,.71',90,350,1480)+tile('R','cal','.0,.0,.985,.655',1610,350,1300)+pill('Mood board',560,2040,80)+pill('Finished-book calendar',1770,1430,80,'#FFE08A')+st(8,2010,1640,470)
S['17-desk']=f'<body><img class=abs src="../own/s_desk.jpg" style="left:0;top:0;width:3000px"><div class=abs style="left:1420px;top:70px;width:1510px;background:#141b42;border:6px solid #59609f;border-radius:56px;padding:60px 80px 78px;box-shadow:0 30px 90px rgba(0,0,0,.5)"><h1 style="font-size:226px">Your nightly <em>reading ritual</em></h1></div>'

from mk_base import S as O
S['18-tabs']=O['13-15-tabs']; S['19-start']=O['14-start'].replace(N,PLUM)
FT='<div class=fine>Screens are the real spreadsheet · example covers are AI illustrations, yours load from the ISBN</div>'
FP='<div class=fine style="color:#fff;opacity:.95;text-shadow:0 2px 10px #000">Background scene made with AI · real spreadsheet on screen · example covers are AI illustrations</div>'
if __name__=='__main__':
    for k,v in S.items():
        f='' if k[:2] in('01','19') or k[0]=='T' else FP if k[:2] in('02','07','11','17') else FT
        if k[0]!='T': open(f'slides/{k}.html','w').write(H+v+f+'</body>')
    print(' '.join(k for k in S if k[0]!='T'))
