from mk2 import *
from mk_base import st
k=1.5
def bx(x,y,w,h,s,inner='',z=1): return f'<div class=abs style="left:{x*k:.0f}px;top:{y*k:.0f}px;width:{w*k:.0f}px;height:{h*k:.0f}px;z-index:{z};{s}">{inner}</div>'
def im(d,s,c,w,st=''): return f'<div data-d="../{d}/" data-s="{s}" data-c="{c}" style="width:{w*k:.0f}px;{st}"></div>'
def stick(i,x0,y0,x1,rot=0,z=8): return f'<img class=abs src="{M}{i}.png" style="left:{x0*k:.0f}px;top:{y0*k:.0f}px;width:{(x1-x0)*k:.0f}px;transform:rotate({rot}deg);z-index:{z};filter:brightness(1.03) drop-shadow(0 5px 5px rgba(20,8,0,.5)) drop-shadow(0 26px 26px rgba(20,8,0,.5))">'
LIT='filter:brightness(1.1) contrast(1.03) saturate(1.08)'
SH='.001,.001,.9975,.984'; GA='0,.0062,1.0,.4628'
def mon(x,w,d,s,c,cx,cw=0):
    cw=cw or w-23.5; ml=(w-23.5-cw)/2*k
    neck=bx(cx-49,1000,98,98,'background:linear-gradient(180deg,rgba(6,6,24,.85),rgba(6,6,24,0) 55%),linear-gradient(90deg,#4a4f7c,#a9afe0 14%,#7b81b4 34%,#686ea2 62%,#b9bdea 88%,#565b8c)','',3)
    base=bx(cx-166,1090,332,17,'border-radius:14px 14px 20px 20px;background:linear-gradient(180deg,#dfe2ff,#9ca2d4 22%,#5d6293 70%,#34385f);box-shadow:0 10px 14px rgba(15,4,0,.75),0 34px 50px rgba(15,4,0,.55)','',4)
    refl=bx(x+14,1024,w-28,300,'overflow:hidden;mix-blend-mode:screen;opacity:.3;filter:blur(30px);-webkit-mask-image:linear-gradient(180deg,#000,transparent 85%)',f'<div style="transform:scaleY(-1);transform-origin:50% 0;position:absolute;left:0;top:{430*k}px;filter:brightness(1.5) saturate(1.5)">{im(d,s,c,w-28)}</div>',2)
    return refl+neck+base+bx(x,401,w,622,f'border-radius:32px;background:linear-gradient(160deg,#9aa0d8,#3a3f6c 5%,#14182f 18%,#0c0f22 80%,#4d5288);padding:3px;box-shadow:0 0 46px rgba(150,150,255,.42),0 0 200px 10px rgba(110,110,255,.3),0 46px 70px rgba(5,2,10,.7)',f'<div style="width:100%;height:100%;border-radius:29px;background:#0a0d1f;padding:15px 16px;overflow:hidden"><div style="border-radius:12px;overflow:hidden;position:relative;height:{(622-24)*k:.0f}px;background:#121a33;{LIT}">{im(d,s,c,cw,f'margin-left:{ml:.0f}px')}</div></div><div style="position:absolute;inset:18px;border-radius:12px;background:linear-gradient(118deg,rgba(255,255,255,.045),rgba(255,255,255,.012) 26%,transparent 26.2%)"></div>',5)
def badge(cx,cy,r,col,hi,a,e,b,rot): return bx(cx-r,cy-r,2*r,2*r,f'border-radius:50%;background:radial-gradient(circle at 34% 26%,{hi},{col} 62%);border:10px solid #fffaf2;box-shadow:0 5px 6px rgba(20,8,0,.45),0 28px 40px rgba(20,8,0,.55),inset 0 -14px 30px rgba(90,40,90,.16);transform:rotate({rot}deg);display:flex;flex-direction:column;align-items:center;justify-content:center;font:800 33px/1 Inter;letter-spacing:4px;color:#17133a',f'<span>{a}</span><span style="font-size:{r*.92:.0f}px;letter-spacing:0;line-height:1.12;margin:4px 0">{e}</span><span>{b}</span>',8)
def pil(x0,x1,col,hi,t): return bx(x0,1394,x1-x0,61,f'border-radius:60px;background:linear-gradient(180deg,{hi},{col} 55%);box-shadow:0 4px 5px rgba(20,8,0,.4),0 18px 30px rgba(20,8,0,.45);display:flex;align-items:center;justify-content:center;font:800 40px/1 Inter;letter-spacing:4.4px;color:#17133a',t,9)
B='<body style="background:#0a0f2a">'
B+='<img class=abs src="../own/room_hd.png" style="left:0;top:0;width:3000px;filter:brightness(1.27) contrast(1.06) saturate(1.04)">'
B+='<img class=abs src="../own/room_hd.png" style="left:0;top:0;width:3000px;filter:blur(3px) brightness(1.72) contrast(1.05) saturate(1.12);-webkit-mask-image:linear-gradient(180deg,#000 60%,transparent 68%)">'
# bloom from the practical lights
B+='<img class=abs src="../own/room_hd.png" style="left:0;top:0;width:3000px;filter:contrast(2.6) brightness(.62) blur(30px);mix-blend-mode:screen;opacity:.36">'
glow=lambda x,y,r,c:f'<div class=abs style="left:{x*k-r}px;top:{y*k-r}px;width:{2*r}px;height:{2*r}px;background:radial-gradient(circle closest-side,{c},transparent);mix-blend-mode:screen"></div>'
B+=glow(68,1030,760,'rgba(255,150,60,.26)')+glow(1990,190,620,'rgba(255,190,110,.36)')+glow(1000,330,1500,'rgba(60,90,220,.2)')+glow(1000,1330,1300,'rgba(255,150,80,.07)')
B+='<div class=abs style="inset:0;background:radial-gradient(2100px 1500px at 50% 52%,transparent 62%,rgba(10,6,30,.26))"></div>'
B+='<div class=abs style="inset:0;background:radial-gradient(1330px 330px at 50% 9.5%,rgba(7,10,44,.8),rgba(7,10,44,.6) 55%,transparent)"></div>'
B+='<div class=abs style="left:0;top:69px;width:3000px;text-align:center;z-index:9"><span style="display:inline-block;height:71px;padding:0 43px;border-radius:40px;background:linear-gradient(180deg,#ffd3e4,#ffb3d1 60%);font:800 33px/71px Inter;letter-spacing:5.6px;color:#17133a;box-shadow:0 10px 34px rgba(0,0,20,.5),0 0 60px rgba(255,150,200,.35)">DARK MODE · GOOGLE SHEETS + EXCEL</span></div>'
TS='text-shadow:0 5px 18px rgba(4,5,30,.85),0 0 90px rgba(255,205,150,.42)'
B+=f'<svg class=abs style="left:0;top:0;z-index:9;overflow:visible;filter:drop-shadow(0 5px 10px rgba(4,5,30,.85)) drop-shadow(0 0 46px rgba(255,205,160,.34))" width=3000 height=520><text x=435 y=351 textLength=1287 lengthAdjust=spacingAndGlyphs style="font:700 262px CG;fill:#FFFAF1">Book Tracker</text><text x=1792 y=351 textLength=785 lengthAdjust=spacingAndGlyphs style="font:italic 700 215px CG;fill:#FFB0D2">Spreadsheet</text></svg>'
B+='<div class=abs style="left:0;top:408px;width:3000px;text-align:center;z-index:9;font:700 45px/1.3 Inter;letter-spacing:.8px;color:#fff;text-shadow:0 3px 14px rgba(3,4,25,.95)"><span style="color:#FFA9CE">Bookshelves</span> | <span style="color:#A9D0FF">Cover Gallery</span> | Dashboard | Mood Board | Goals | TBR | Series</div>'
B+=mon(30,970,'Z','shelfO',SH,519.5,896)+mon(991,979,'R','gallery',GA,1480.5)
# phone
ph=f'<div style="width:100%;height:100%;border-radius:48px;background:#121a33;overflow:hidden;{LIT}"><div style="height:46px"></div>{im("R","dash",px("R/dash.png",36,20,1357,2560,320),191,"margin-left:5px")}</div><div style="position:absolute;left:50%;top:25px;margin-left:-42px;width:84px;height:23px;border-radius:14px;background:#02030a"></div><div style="position:absolute;inset:14px;border-radius:48px;background:linear-gradient(115deg,rgba(255,255,255,.12),transparent 30%)"></div>'
B+=bx(891,854,218,424,'border-radius:62px;background:linear-gradient(150deg,#e6e8ff,#7a80b5 12%,#23274a 40%,#1a1d3a 70%,#a4a9da);padding:14px;box-shadow:0 0 0 2px #0a0c1e,0 0 90px rgba(150,140,255,.45),0 14px 18px rgba(15,4,0,.7),0 60px 80px rgba(15,4,0,.65)',ph,7)
B+=badge(147,1160,100,'#FFDD8C','#fff3cf','MONTHLY','🎯','GOALS',-7)+badge(361,1255,95,'#FFB0D2','#ffe0ee','SPICE +','🌶️','½ STARS',6)+badge(1653,1240,100,'#A6D2FF','#e0f0ff','COVERS','🖼️','FROM ISBN',-6)+badge(1860,1153,94,'#C2A8FF','#e9deff','MOOD','🌙','BOARD',5)
B+=stick(8,533,1172,743)+stick(15,1280,1205,1413)+stick(12,1795,20,1950,0,6)+stick(14,1864,318,1952)
B+=pil(571,787,'#FFB0D2','#ffd6e7','PHYSICAL')+pil(805,973,'#FFDD8C','#fff0c4','EBOOK')+pil(992,1166,'#8CF0CF','#c9fbe9','KINDLE')+pil(1184,1429,'#A6D2FF','#d6eaff','AUDIOBOOK')
B+='<div class=abs style="right:45px;top:2200px;z-index:9;font:500 27px/1 Inter;color:#fff;opacity:.88;text-shadow:0 1px 6px #000,0 0 14px #000">Screens are the real spreadsheet · background room made with AI · example covers are illustrations, yours load from the ISBN</div>'
open('slides/tS.html','w').write(H+B+'</body>')
