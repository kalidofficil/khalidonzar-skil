from mk2 import *
from mk_base import st
MOON=12;MUG=15
def card(i,x,y,w,rot=0): return f'<div class=abs style="left:{x}px;top:{y}px;width:{w}px;transform:rotate({rot}deg);z-index:9;filter:drop-shadow(0 26px 34px rgba(0,0,15,.65))"><div data-d="../R/" data-s="dash" data-c="{px("R/dash.png",45+i*328.5,236,45+i*328.5+320,458,320)}" style="width:{w-20}px;border:10px solid #fff;border-radius:44px;overflow:hidden"></div></div>'
def dev(x,y,w,s,c,b=26,r=44,d='R',z=3,rot=0): return f'<div class=abs style="left:{x}px;top:{y}px;width:{w}px;z-index:{z};transform:rotate({rot}deg);background:linear-gradient(160deg,#3a3f5e,#0b0d1c 12%,#05060f 88%,#2b2f4d);border-radius:{r+b}px;padding:{b}px;box-shadow:0 0 0 4px #6a70a0,0 0 190px 40px rgba(120,110,255,.42),0 60px 90px rgba(0,0,10,.75)"><div data-d="../{d}/" data-s="{s}" data-c="{c}" style="width:{w-2*b}px;border-radius:{r}px;overflow:hidden"></div></div>'
def bg(dim=.45,blur=7): return f'<body style="background:#0a0f2a"><img class=abs src="../own/lib_bg.jpg" style="left:-40px;top:-40px;width:3080px;filter:blur({blur}px) brightness(1.12) saturate(1.1)"><div class=abs style="inset:0;background:linear-gradient(180deg,rgba(9,12,48,.86) 0,rgba(12,15,58,.66) 26%,rgba(14,16,60,.2) 55%,rgba(9,10,36,.25))"></div>'
def ttl(sz=452,top=34): return f'<h1 class=abs style="left:0;width:3000px;text-align:center;top:{top}px;font-size:{sz}px;white-space:nowrap;color:#FFF6EC;-webkit-text-stroke:9px #FFF6EC;z-index:20;text-shadow:0 8px 40px rgba(5,6,30,.85),0 0 130px rgba(255,214,140,.55)">Book Tracker</h1>'
def pl(y,sz=134,t='Google Sheets + Excel',c='#FFB3D1'): return f'<div class=abs style="left:0;width:3000px;text-align:center;top:{y}px;z-index:22"><span class=pill style="background:{c};color:#1a1440;font-size:{sz}px;padding:14px 80px 24px;box-shadow:0 14px 50px rgba(0,0,20,.6)">{t}</span></div>'
T={}
cards=lambda y,w=640,g=30:''.join(card(i,1500-(4*w+3*g)/2+k*(w+g),y,w) for k,i in enumerate((0,4,3,1)))
T['A']=bg()+ttl()+pl(508)+dev(110,735,2780,'shelves','.0085,.071,.8765,.399')+cards(1770)
T['B']=bg()+ttl()+dev(250,560,2500,'gallery','.012,.143,.7375,.303')+pl(1385)+scr('shelves','.0085,.2563,.5805,.4',-16,1470,3032,'border-radius:0;border-width:16px;z-index:12')
T['C']=bg()+ttl()+pl(508)+dev(70,735,2000,'shelves','.0085,.2045,.5405,.399')+dev(1800,660,1110,'gallery','.012,.143,.372,.4625',z=5,rot=2)+cards(1790,600,40)

def dev2(x,y,w,s,c,b=30,r=40,z=3,rot=0,col='#fff,#e9dcff 30%,#c7b5f2 70%,#f3e9ff'): return f'<div class=abs style="left:{x}px;top:{y}px;width:{w}px;z-index:{z};transform:rotate({rot}deg);background:linear-gradient(150deg,{col});border-radius:{r+b}px;padding:{b}px;box-shadow:0 0 170px 30px rgba(150,130,255,.45),0 50px 80px rgba(0,0,10,.7)"><div data-d="../R/" data-s="{s}" data-c="{c}" style="width:{w-2*b}px;border-radius:{r}px;overflow:hidden"></div></div>'
def bg2(): return '<body style="background:#0a0f2a"><img class=abs src="../own/lib_bg.jpg" style="left:-60px;top:-60px;width:3120px;filter:blur(4px) brightness(1.55) saturate(1.2)"><div class=abs style="inset:0;background:radial-gradient(1500px 520px at 50% 13%,rgba(8,10,48,.72),rgba(8,10,48,.0) 100%),linear-gradient(180deg,rgba(18,18,80,.62),rgba(24,18,80,.35) 40%,rgba(24,14,60,.1))"></div>'
def final(gold=0,shelf=1):
    c='#fff6e6,#f3cf9a 30%,#cf9a62 70%,#ffe9c9' if gold else '#fff,#e9dcff 30%,#c7b5f2 70%,#f3e9ff'
    return bg2()+ttl(434,30)+pl(488,136)+dev2(50,700,2010,'shelves','.0085,.2075,.4155,.3995',col=c)+dev2(1850,560,1110,'gallery','.012,.143,.372,.4625',z=5,rot=2.5,col=c)+cards(1770,545,22)
T['D']=final()
T['E']=final(1)
T['F']=bg2()+ttl(434,30)+pl(488,136)+dev2(90,700,2820,'shelves','.0085,.071,.7085,.399')+cards(1790,545,22)

def card2(i,x,y,w): return f'<div class=abs style="left:{x:.0f}px;top:{y}px;width:{w}px;z-index:9;background:linear-gradient(150deg,#fff6e6,#f3cf9a 40%,#d9a86c);padding:11px;border-radius:50px;box-shadow:0 26px 60px rgba(0,0,10,.75)"><div data-d="../R/" data-s="dash" data-c="{px("R/dash.png",45+i*328.5,235,45+i*328.5+320,460,320)}" style="width:{w-22}px;border-radius:40px;overflow:hidden"></div></div>'
def cards2(ix,y,w,g): return ''.join(card2(i,1500-(len(ix)*w+(len(ix)-1)*g)/2+k*(w+g),y,w) for k,i in enumerate(ix))
def G(ix=(0,4,3),w=655,g=40,y=1728):
    c='#fff6e6,#f3cf9a 30%,#cf9a62 70%,#ffe9c9'
    return bg2()+ttl(434,28)+pl(484,134)+dev2(50,735,1985,'shelves','.0085,.2165,.4155,.3995',col=c)+dev2(1868,712,1066,'gallery','.012,.143,.372,.4625',z=5,rot=2,col=c)+cards2(ix,y,w,g)+st(MOON,42,44,330,-6)+st(MUG,2668,1992,205,5).replace('class=st style','class=st style').replace('style="','style="z-index:8;')+'<div class=abs style="left:0;width:3000px;text-align:center;top:2198px;font:500 31px Inter;color:#fff;opacity:.92;text-shadow:0 2px 8px #000;z-index:9">Real spreadsheet screens · room and example covers are AI illustrations</div>'
T={'G':G(),'H':G((0,4,3,1),548,26,1800)}
if __name__=='__main__':
    for k,v in T.items(): open(f'slides/t{k}.html','w').write(H+v+'</body>')
    print(*['t'+k for k in T])
