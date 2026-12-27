import cv2,numpy as np,sys
V=sys.argv[1]; S=1.155; W,H=3000,2250; CX=1005; OFF=300
I=cv2.imread(V+'.jpg').astype(np.float32); D=cv2.imread('day.jpg').astype(np.float32); h,w=I.shape[:2]
rng=np.random.default_rng(1); G=lambda a,s:cv2.GaussianBlur(a,(0,0),s)
def poly(ps,shape=(h,w)): m=np.zeros(shape,np.uint8); cv2.fillPoly(m,[np.round(np.array(ps)*16).astype(np.int32)],255,cv2.LINE_AA,4); return m.astype(np.float32)/255
def fill(img,known,levels=8):   # push-pull hole fill
    P=[(img*known[...,None],known)]
    for _ in range(levels): a,k=P[-1]; P.append((cv2.pyrDown(a),cv2.pyrDown(k)))
    r=P[-1][0]/np.maximum(P[-1][1],1e-4)[...,None]
    for a,k in P[-2::-1]:
        up=cv2.pyrUp(r,dstsize=(a.shape[1],a.shape[0])); kk=np.clip(k*1.5,0,1)[...,None]; r=up*(1-kk)+a/np.maximum(k,1e-4)[...,None]*kk
    m=known[...,None]; return img*m+r*(1-m)
b,g,r=D[...,0],D[...,1],D[...,2]
fm=((r-b>45)&(g>90)); fy,fx=np.nonzero(fm[455:486,1600:1645]); FX=(fx.min()+fx.max())/2+1600; FY=(fy.min()+fy.max())/2+455; print('tip',FX,FY,np.ptp(fx),np.ptp(fy))
# --- masks, taken from the daylight version (both share one layout)
bal=((b<178)|(g<125)).astype(np.uint8); bal[336:]=0; bal[:38]=0
bal=cv2.morphologyEx(bal,cv2.MORPH_CLOSE,np.ones((5,5),np.uint8))
n,l,st,_=cv2.connectedComponentsWithStats(1-bal); 
for i in range(1,n):
    if st[i,4]<260: bal[l==i]=1
n,l,st,_=cv2.connectedComponentsWithStats(bal)
for i in range(1,n):
    if st[i,4]<4000: bal[l==i]=0
A_bal=G(bal.astype(np.float32),.8)
A_sub=np.clip((165-r)/55,0,1)*np.clip((165-g)/55,0,1); A_sub[:334]=0; A_sub[502:]=0; A_sub[:,:250]=0; A_sub[:,1755:]=0; A_sub[450:,1604:1642]=np.where(np.arange(450,h)[:,None]<461,A_sub[450:,1604:1642],0); A_sub*= (1-A_bal)
A_sub[:]=A_sub
hid=cv2.dilate(((A_bal>.02)|(A_sub>.02)).astype(np.uint8),np.ones((7,7),np.uint8)).astype(np.float32)
hid[418:478,515:775]=1; hid[446:478,1175:1375]=1
# --- sky colour per row
clL=[(-5,205),(20,184),(45,170),(67,165),(95,167),(125,178),(150,197),(170,190),(193,188),(215,194),(233,210),(250,230),(275,240),(300,252),(327,267),(350,284),(372,308),(388,328),(375,338),(360,340),(300,333),(220,335),(133,329),(53,337),(-5,340)]
clR=[(2005,155),(1985,146),(1967,133),(1945,122),(1920,119),(1898,121),(1880,130),(1865,142),(1847,167),(1825,195),(1795,220),(1782,238),(1777,257),(1793,267),(1840,268),(1893,267),(1947,265),(2005,273)]
cC=[(555,500),(560,470),(572,455),(595,440),(620,431),(645,428),(675,431),(700,440),(718,453),(730,470),(740,500)]
cD=[(1210,500),(1215,472),(1235,460),(1270,455),(1310,458),(1335,470),(1345,500)]
from scipy.interpolate import splprep,splev
def spl(p,n=300):
    p=np.array(p,float); tck,_=splprep(p.T,s=len(p)*1.5,k=3); return np.array(splev(np.linspace(0,1,n),tck)).T
cl=np.maximum.reduce([poly(spl(p)) for p in(clL,clR)]+[poly(np.vstack([spl(p[1:-1]),p[-1:],p[:1]])) for p in(cC,cD)])
for x0,x1,yt in((500,790,428),(1160,1390,455)):   # rebuild the two cloud tops hidden by the subtitle
    row=np.median(D[476:480,x0:x1,2],0)>np.median(D[476:480,x0:x1,2].max(1))-62; xs_=np.nonzero(row)[0]+x0; a,b_=xs_.min(),xs_.max(); print(a,b_)
    cl[405:476,x0:x1]=0; X_=np.arange(x0,x1); tt_=np.abs((X_-(a+b_)/2)/((b_-a)/2)); yy_=477-(477-yt)*(1-np.minimum(tt_,1)**2.3); cl[405:478,x0:x1]=np.where(tt_[None]<1,np.clip(np.arange(405,478)[:,None]-yy_[None]+.5,0,1),0)
cl=G(cl,.7)
sk=(cl<.01)&(hid==0); sk[:,1590:1900]&=(np.arange(h)[:,None]<440); 
rc=np.zeros((h,3),np.float32)
for y in range(520): rc[y]=np.median(I[y,sk[y]&((np.arange(w)<440)|(np.arange(w)>1400)|(y<430))],0)
rc[:520]=cv2.GaussianBlur(rc[:520][:,None],(1,0) if 0 else (1,31),0,sigmaY=5)[:,0]
top=I[:520]; res=top-rc[:520][:,None]
kS=((cl[:520]<.02)&(hid[:520]==0)).astype(np.float32); kS[432:,1585:1900]=0; kC=((cl[:520]>.98)&(hid[:520]==0)).astype(np.float32)
rf=fill(res,kS)
for x0,x1 in((515,775),(1175,1375)):
    f0,f1=x0-150,x1+90; X_=np.arange(f0,f1); w_=np.clip(np.minimum(X_-f0,f1-X_)/60.,0,1)[None,:,None]
    v=np.clip((np.arange(520)-400)/18,0,1)[:,None,None]; rf[:,f0:f1]*=1-v*w_
fs=rf+rc[:520][:,None]; fc=fill(top,kC); c=cl[:520,:,None]; full=fs*(1-c)+fc*c
hh=G(hid[:520],1.5)[...,None]; hh=np.maximum(hh,hid[:520,:,None]); P=I.copy(); P[:520]=top*(1-hh)+full*hh
# --- tagline removal
r2=G(D[...,2],1.2); lip=np.array([1375+int(np.argmax(r2[1375:1445,x]<205)) for x in range(w)],float)
from scipy.signal import medfilt
lip=G(medfilt(lip,41)[None].astype(np.float32),5)[0]
cols=np.r_[20:300,1715:1980]; zz=np.arange(-4,110); prof=np.stack([[np.interp(lip[x]+zz,np.arange(h),P[:,x,k]) for k in range(3)] for x in cols]); prof=np.median(prof,0).T
yy,xx=np.mgrid[1380:h,:w]; z=yy-lip[None]; nb=np.stack([np.interp(z,zz,prof[:,k]) for k in range(3)],-1)+rng.normal(0,.7,yy.shape+(3,))
wx=np.clip(np.minimum(np.arange(w)-300,1715-np.arange(w))/24.,0,1); mm=(np.clip((z-3)/5,0,1)*wx[None])[...,None]; P[1380:]=P[1380:]*(1-mm)+nb*mm
# --- extend scene sideways (source px)
E=np.zeros((h,w+2*OFF,3),np.float32); E[:,OFF:OFF+w]=P
R0=P[:,1:OFF+1][:,::-1]; R1=P[:,w-OFF-1:w-1][:,::-1]
def side(left):
    Z=(R0 if left else R1).copy(); base=np.zeros((h,3),np.float32)
    base[:520]=rc[:520]; base[430:985]=P[430:985,150:176].mean(1)
    ed=P[:,2:26] if left else P[:,w-26:w-2]; ed=np.median(ed,1); base[1125:1400]=G(ed[1100:1420][:,None],10)[25:300,0]
    y0,y1=985,1125; a,b_=P[975:985,150:176].mean((0,1)),base[1125:1131].mean(0); tt=np.linspace(0,1,y1-y0)[:,None]; base[y0:y1]=a*(1-tt)+b_*tt
    base=G(base,(3)) if 0 else base
    bb=np.repeat(base[:,None],OFF,1); bb+=G(rng.normal(0,1,bb.shape).astype(np.float32),2.2)*5
    wy=np.ones(h,np.float32); wy[:]=0; wy[:430]=1; wy[1398:]=1; wy[1355:1398]=np.linspace(0,1,43)
    wy=wy[:,None,None]; return Z*wy+bb*(1-wy)
L_,R_=side(True),side(False); E[:,:OFF]=L_; E[:,OFF+w:]=R_
# soften ground join
def ease(xj,sgn):
    n=60; e=E[1100:1345,xj-6:xj+6].mean(1)
DL={}
for y in range(1088,1398):   # match level at the join, fading outward
    for left in(True,False):
        j=OFF if left else OFF+w-1; inn=E[y,j:j+8].mean(0) if left else E[y,j-7:j+1].mean(0); o=E[y,j-9:j-1].mean(0) if left else E[y,j+2:j+10].mean(0); DL[(y,left)]=inn-o
for left in(True,False):
    a=G(np.stack([DL[(y,left)] for y in range(1088,1398)])[:,None].astype(np.float32),7)*np.clip(np.minimum(np.arange(310)/15,(309-np.arange(310))/40),0,1)[:,None,None]
    rp=np.exp(-np.arange(OFF)/70.)[None,:,None].astype(np.float32)
    if left: E[1088:1398,:OFF]+=(a*rp)[:,::-1]
    else: E[1088:1398,OFF+w:]+=a*rp
# --- whole tree, rebuilt from the clean right half of the edge tree
RY=[(789,9),(792,12),(857,42),(859.5,38),(860.5,29),(879,36),(880,38),(916,62),(919,59),(920.5,47),(943,55),(945,54),(979,86),(981.5,84),(983,72),(1007,85),(1010,83),(1016,80),(1047,99),(1050,96),(1052,86),(1077,96),(1081,88)]
ys=np.arange(785,1086,.25); Rr=np.interp(ys,[a for a,_ in RY],[b for _,b in RY],left=0,right=0)
def tree(cx,cy,sc,flip=1):   # base centre in E coords
    yy,xx=np.mgrid[:h,:w+2*OFF].astype(np.float32); d=np.abs(xx-cx)/sc; sy=1081+(yy-cy)/sc
    y0,y1,x0,x1=int(cy-300*sc),int(cy+70*sc),int(cx-190*sc),int(cx+190*sc); x0=max(x0,0); sl=(slice(max(y0,0),y1),slice(x0,x1)); d,sy,xs,yb=d[sl],sy[sl],xx[sl],yy[sl]
    sh=np.exp(-(((xs-cx-18*sc)/(105*sc))**2+((yb-cy-6*sc)/(17*sc))**2)); T=E[sl]; T*=1-.42*sh[...,None]*((xs<OFF+62)|(xs>OFF+1950))[...,None]
    R=np.interp(sy,ys,Rr).astype(np.float32); lo=np.clip((sy-930)/40,0,1)*17; mxr=np.minimum(R,67); dd=np.where(R>67,lo+d/np.maximum(R,1)*(67-lo),np.maximum(d,0)); dd=np.maximum(dd,lo*np.clip(1-d/30,0,1)); 
    s=cv2.remap(I,1932+dd.astype(np.float32),sy.astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
    shade=1-.10*np.clip((xs-cx)/(90*sc),-1,1)[...,None]*1
    a=np.clip((R-d)*sc+.5,0,1)*((sy>789)&(sy<1082-13*np.clip(d/98,0,1)**3)); a=G(a.astype(np.float32),.6)[...,None]; E[sl]=T*(1-a)+(s*np.where(shade>1,1+(shade-1)*.4,shade)).clip(0,255)*a
tree(OFF-205,1062,.78); tree(OFF-58,1108,1.10)
tree(OFF+w+185,1058,.74); tree(OFF+w+62,1106,1.10)
# --- final frame
Y0=846-533*S; M=np.float32([[S,0,1500-(CX+OFF)*S],[0,S,Y0]])
yf=np.arange(H); ysrc=(yf-Y0)/S; y430=430*S+Y0
F=cv2.warpAffine(E,M,(W,H),flags=cv2.INTER_LANCZOS4,borderMode=cv2.BORDER_REPLICATE)
last=G(cv2.warpAffine(E,M,(W,H),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)[int(1488*S+Y0)][None],30)[0]; yb=int(1490*S+Y0); F[yb:]=last+G(rng.normal(0,1,F[yb:].shape).astype(np.float32),1)*2
# sky above, stretched; dots/clouds added back
def rowc(y): return np.stack([np.interp(y,np.arange(520),rc[:520,k]) for k in range(3)],1).astype(np.float32)
N=int(y430)+40; ns=rowc(np.where(yf[:N]<y430,yf[:N]/y430*430,ysrc[:N]))
B0=88-45*S; Mb=np.float32([[S,0,1500-(CX+OFF)*S],[0,S,B0]])
delta=E[:520]-rc[:520][:,None]; env=np.clip((372-np.arange(520))/20,0,1)*np.clip((np.arange(520))/12,0,1); delta=delta*env[:,None,None]
dl=cv2.warpAffine(delta,Mb,(W,N),flags=cv2.INTER_CUBIC)
sky=ns[:,None]+dl+rng.normal(0,.7,(N,W,3))
bl=np.clip((yf[:N]-(y430-34))/34,0,1); bl=(bl*bl*(3-2*bl))[:,None,None]
# keep lower clouds intact inside the blend zone
F[:N]=sky*(1-bl)+F[:N]*bl
pf=lambda a:cv2.copyMakeBorder(a,0,0,OFF,OFF,cv2.BORDER_CONSTANT)
def over(src,al,M_,sharp=0):
    global F
    a=cv2.warpAffine(pf(al.astype(np.float32)),M_,(W,H),flags=cv2.INTER_CUBIC).clip(0,1)[...,None]; s=cv2.warpAffine(pf(src),M_,(W,H),flags=cv2.INTER_LANCZOS4)
    if sharp: s=s+(s-G(s,2))*sharp
    F=F*(1-a)+s*a
u=1.42; Ms=np.float32([[u,0,1500-(1003+OFF)*u],[0,u,450-337*u]])
over(I,A_bal,Mb,.35)
big=(W,H); k=4
raw=I[325:505].copy(); Dl=D[325:505]; ref=fs[325:505]
m0=np.clip((150-Dl[...,1])/(150-45),0,1); m0*=(A_sub[325:505]>0)|(cv2.dilate(A_sub[325:505],np.ones((3,3)))>0)
M4=cv2.resize(m0.astype(np.float32),None,fx=k,fy=k,interpolation=cv2.INTER_CUBIC); M4=np.clip((G(M4,3.2)-.5)*2.6+.5,0,1)
core=(m0>.97).astype(np.uint8); core=cv2.erode(core,np.ones((2,2),np.uint8)).astype(np.float32); C4=cv2.resize(fill(raw,core,5),None,fx=k,fy=k,interpolation=cv2.INTER_CUBIC)
Mq=np.float32([[u/k,0,1500-1003*u+u*(.5/k-.5)],[0,u/k,450+(325-337)*u+u*(.5/k-.5)]])
aa=cv2.warpAffine(M4,Mq,big,flags=cv2.INTER_AREA).clip(0,1)[...,None]; ss=cv2.warpAffine(C4,Mq,big,flags=cv2.INTER_AREA)
if V=='day':
    sd=G(np.roll(aa[...,0],(5,3),(0,1)),5)[...,None]; F=F*(1-.16*sd)
F=F*(1-aa)+ss*aa
sub=I.copy(); col=np.median(I[A_sub>.95],0); e=cv2.erode((A_sub>.95).astype(np.uint8),np.ones((2,2)))[...,None]; sub=np.where(e>0,I,col)
yy,xx=np.mgrid[:h,:w]; over(I,np.clip(14.3-np.hypot(xx-FX,yy-FY),0,1),M)
F=F+(F-G(F,1.4))*.25
cv2.imwrite(V+'_base.png',F.clip(0,255).astype(np.uint8)); cv2.imwrite(V+'_E.jpg',E.clip(0,255))
