import cv2,numpy as np,sys
V=sys.argv[1]; dark=V=='dark'; W,H=3000,2250; S=1.10; CX=1027; O=410; T0=912; T1=1400
I=cv2.imread(V+'.jpg').astype(np.float32); h,w=I.shape[:2]; rng=np.random.default_rng(2); G=lambda a,s:cv2.GaussianBlur(a,(0,0),s)
nz=lambda sh,a=.9:G(rng.normal(0,1,sh).astype(np.float32),.8)*a*2
def fill(img,known,L=8):
    P=[(img*known[...,None],known)]
    for _ in range(L): a,k=P[-1]; P.append((cv2.pyrDown(a),cv2.pyrDown(k)))
    r=P[-1][0]/np.maximum(P[-1][1],1e-4)[...,None]
    for a,k in P[-2::-1]:
        u=cv2.pyrUp(r,dstsize=(a.shape[1],a.shape[0])); kk=np.clip(k*1.5,0,1)[...,None]; r=u*(1-kk)+a/np.maximum(k,1e-4)[...,None]*kk
    m=known[...,None]; return img*m+r*(1-m)
# front board: replace old tagline with board from beside it
P=I.copy(); src=np.r_[12:378]; X=np.arange(385,1625); L=len(src)
def pp(o): q=(X+o)%(2*L-2); return src[np.where(q<L,q,2*L-2-q)]
A,B=P[:,pp(0)],P[:,pp(L)]; t=(.5+.5*np.cos((X-385)/ (L-1)*np.pi))[None,:,None]; tex=A if dark else A
wy=np.clip((np.arange(h)-1408)/14,0,1)[:,None]; wx=np.clip(np.minimum(X-385,1624-X)/14,0,1)[None]; m=(wy*wx)[...,None]; P[:,X]=P[:,X]*(1-m)+tex*m
# widen the scene
E=np.zeros((h,w+2*O,3),np.float32); E[:,O:O+w]=P
E[:,:O]=P[:,1:O+1][:,::-1]; E[:,O+w:]=P[:,w-O-1:w-1][:,::-1]
def vs(c,s): return G(c[:,None],s)[:,0] if 0 else cv2.GaussianBlur(c[:,None],(1,0) if 0 else (1,2*int(3*s)+1),0,sigmaY=s)[:,0]
def outer(left):
    c=(P[:,0:3] if left else P[:,w-2:w]).mean(1); 
    if not left: c[1090:1200]=c[1060:1088].mean(0)
    c[387:1188]=vs(np.vstack([c[400:1160][0:1].repeat(13,0),c[400:1160],c[1155:1160].mean(0,keepdims=True).repeat(28,0)]),45); r=np.repeat(c[:,None],O,1)
    e=np.arange(O)[None,:,None]; r[387:1188]*=1+.05*np.clip(e/200,0,1)
    r[387:1188]+=nz((801,O,3)); return r
def desk():
    c=P[1186:1392,0:4].mean(1); a=np.repeat(c[:,None],O,1)
    q=cv2.resize(P[1186:1392,3:60],(O,206),interpolation=cv2.INTER_CUBIC); b=np.clip((np.arange(206)-52)/14,0,1)[:,None,None]
    return a*(1-b)+q*b+nz((206,O,3),.6)
Lo,Ro=outer(True),outer(False); dk=desk()
E[386:1188,:O]=Lo[386:1188][:,::-1]; E[386:1188,O+w:]=Ro[386:1188]
E[1186:1392,:O]=Lo[1180:1181][:,::-1]; E[1186:1392,O+w:]=Ro[1180:1181]; bb=np.clip((np.arange(206)-1)/3,0,1)[:,None,None]; E[1186:1392,:O]=E[1186:1392,:O]*(1-bb)+dk[:,::-1]*bb
D=dk.copy(); d=vs((P[1350:1388,w-8:w].mean(1)-D[1350-1186:1388-1186,:8].mean(1)),8).mean(0); D+=d*np.exp(-np.arange(O)/160.)[None,:,None]
rw=vs(P[1347:1392,w-6:w].mean(1)-D[161:206,:6].mean(1),1.5); D[161:206]+=rw[:,None]*np.exp(-np.arange(O)/110.)[None,:,None]
E[1186:1392,O+w:]=E[1186:1392,O+w:]*(1-bb)+D*bb
yy,xx=np.mgrid[:h,:w+2*O].astype(np.float32)
# finish the cut book stack
def poly(ps): m=np.zeros(E.shape[:2],np.uint8); cv2.fillPoly(m,[np.round((np.array(ps,float)+[O,0])*16).astype(np.int32)],255,cv2.LINE_AA,4); return G(m.astype(np.float32)/255,.5)[...,None]
sh=np.exp(-(np.maximum(xx-O-2036,0)/34)**2)*np.clip((yy-1296)/20,0,1)*np.exp(-(np.maximum(yy-1346,0)/9)**2)*np.where(yy>1343,np.clip((xx-O-1998)/38,0,1),xx>O+1999); E*=1-(.42 if dark else .30)*sh[...,None]
col=P[:,w-7:w-2].mean(1); ext=np.repeat(col[:,None],w+2*O,1); ext[1164:1206]=np.median(P[1204:1210,1986:1998],(0,1))*.96; ext*=1-.18*np.clip((xx-O-2018)/18,0,1)[...,None]
right=(xx>=O+w)[...,None]
for q in([(1990,1177),(2016,1177),(2036,1207),(2036,1272),(1990,1273)],[(1990,1271),(2034,1271),(2034,1342),(1990,1344)]):
    a=poly(q)*right; E[:]=E*(1-a)+ext*a
# fairy lights beyond the shelf
if dark:
    k=4; lay=np.zeros((120*k,(w+2*O)*k),np.uint8); bulbs=lay.copy(); f=lambda x:406+38*(1-((x+17-407*np.floor((x+17)/407.)-203.5)/203.5)**2)
    xs=np.arange(-O,w+O); pts=np.stack([(xs+O)*k,(f(xs.astype(float))-370)*k],1).round().astype(np.int32); cv2.polylines(lay,[pts],False,255,3*k,cv2.LINE_AA)
    n=np.arange(-9,42)
    for x in 15+67.85*n: cv2.circle(bulbs,(int((x+O)*k),int((f(x)+11-370)*k)),int(9.8*k),255,-1,cv2.LINE_AA)
    s=lambda z:cv2.resize(z,(w+2*O,120),interpolation=cv2.INTER_AREA).astype(np.float32)/255
    out=((xx[370:490]<O-.5)|(xx[370:490]>=O+w)).astype(np.float32); c1,c2=s(lay)*out,s(bulbs)*out; R=E[370:490]
    R+=G(c2,9)[...,None]*np.array([30,55,70],np.float32)*1.0
    R[:]=R*(1-c1[...,None])+np.array([105,160,235],np.float32)*c1[...,None]; R[:]=R*(1-c2[...,None])+np.array([205,236,255],np.float32)*c2[...,None]
# place scene
Fm=np.zeros((H,W,3),np.float32); yf=np.arange(H,dtype=np.float32); y1=T0+(T1-320)*S
ys=np.where(yf<y1,320+(yf-T0)/S,T1+(yf-y1)/(H-y1)*(1499-T1)); xs=(np.arange(W)-1500)/S+CX+O
mx=np.repeat(xs[None],H,0).astype(np.float32); my=np.repeat(ys[:,None],W,1).astype(np.float32); F=cv2.remap(E,mx,my,cv2.INTER_LANCZOS4,borderMode=cv2.BORDER_REPLICATE)
# taller wall
top=I[:318]; kn=np.ones((318,w),np.float32); kn[80:,140:1995]=0; kn[300:]=0
wall=fill(top,kn); wall=G(cv2.resize(cv2.copyMakeBorder(wall,0,0,O,O,cv2.BORDER_REFLECT_101)[:300],(w+2*O,T0),interpolation=cv2.INTER_CUBIC),9)
wall=cv2.remap(wall,mx[:T0],np.repeat(yf[:T0,None],W,1),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT_101)
wall*=1-(.30 if dark else .13)*np.clip((yf[:T0]-(T0-150))/150,0,1)[:,None,None]**2; wall+=nz(wall.shape)
b=np.clip(yf[:T0]-(T0-1),0,1)[:,None,None]; F[:T0]=wall
# title: same letters, two lines
sr=cv2.imread(f'sr_{V}.png').astype(np.float32); g=sr[...,1]; al=np.clip((g-85)/60,0,1) if dark else np.clip((92-g)/34,0,1)
al[:60]=0; al[496:]=0
n,l,st,_=cv2.connectedComponentsWithStats((al>.5).astype(np.uint8)); keep=np.isin(l,[i for i in range(1,n) if st[i,4]>3000]); al*=cv2.dilate(keep.astype(np.uint8),np.ones((5,5)))
al=np.clip((G(al.astype(np.float32),1.6)-.5)*2+.5,0,1); core=cv2.erode((al>.97).astype(np.uint8),np.ones((3,3))).astype(np.float32); cl=fill(sr,core,5)
Z=1.86
def word(x0,x1,base):
    global F
    s=Z/2; cx=(x0+x1)/2; M=np.float32([[s,0,1500-cx*Z],[0,s,base-(303-60)*Z]]); a=al.copy(); a[:,:int(2*x0-20)]=0; a[:,int(2*x1+20):]=0
    a=cv2.warpAffine(a,M,(W,H),flags=cv2.INTER_CUBIC).clip(0,1); c=cv2.warpAffine(cl,M,(W,H),flags=cv2.INTER_CUBIC)
    q=np.zeros_like(a)
    for i in range(26): t=i/25; q=np.maximum(q,cv2.warpAffine(a,np.float32([[1,0,62*t],[0,1,46*t]]),(W,H))*(1-.4*t))
    q=G(q,10); q[T0:]=0; F=F*(1-q[...,None]*np.array([.42,.45,.42] if dark else [.24,.30,.24],np.float32)); F=F*(1-a[...,None])+c*a[...,None]
word(168,806,474); word(857,1843,890)
F+=(F-G(F,1.4))*.22
cv2.imwrite(V+'_base.png',F.clip(0,255).astype(np.uint8))
