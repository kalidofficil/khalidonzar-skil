import cv2,numpy as np,sys
V=sys.argv[1]; dark=V=='dark'; W,H=3000,2250; S=1.16; CX=1039; O=420; Y1=2085; T0=round(Y1-1000*S)
I=cv2.imread(V+'.jpg').astype(np.float32); h,w=I.shape[:2]; rng=np.random.default_rng(2); G=lambda a,s:cv2.GaussianBlur(a,(0,0),s)
nz=lambda sh,a=.8:G(rng.normal(0,1,sh).astype(np.float32),.8)*a*2
def fill(img,known,L=8):
    P=[(img*known[...,None],known)]
    for _ in range(L): a,k=P[-1]; P.append((cv2.pyrDown(a),cv2.pyrDown(k)))
    r=P[-1][0]/np.maximum(P[-1][1],1e-4)[...,None]
    for a,k in P[-2::-1]:
        u=cv2.pyrUp(r,dstsize=(a.shape[1],a.shape[0])); kk=np.clip(k*1.5,0,1)[...,None]; r=u*(1-kk)+a/np.maximum(k,1e-4)[...,None]*kk
    m=known[...,None]; return img*m+r*(1-m)
yy,xx=np.mgrid[:h,:w].astype(np.float32)
def box(x0,x1,y0,rx,ry,g=0):   # rounded-top object outline
    x0-=g;x1+=g;y0-=g;rx+=g;ry+=g; dx=np.maximum(np.maximum(x0+rx-xx,xx-(x1-rx)),0)/rx; dy=np.maximum(y0+ry-yy,0)/ry
    return np.clip((1-np.sqrt(dx*dx+dy*dy))*rx+.5,0,1)*(yy>=y0-1)*(xx>=x0-1)*(xx<=x1+1)
phone=box(1218.5,1655,394.5,94,102); card=box(114,1128,519,84,94); obj=np.maximum(phone,card)
objk=np.maximum(box(1218.5,1655,394.5,94,102,2.5),box(114,1128,519,84,94,1.5))
bd=((I[...,2]-I[...,1]>105)|(np.hypot(xx-1813,yy-599)<148)).astype(np.uint8); bd[:440]=0; bd[770:]=0; bd[:,:1640]=0; bd=cv2.dilate(bd,np.ones((11,11),np.uint8)).astype(np.float32)
# rebuild the wall where the old title and its shadow were
reg=np.zeros((h,w),np.float32); reg[78:396,170:2000]=1; reg[390:560,175:1230]=1; reg[500:625,1100:1230]=1; reg[390:450,1590:2000]=1
kn=1-np.maximum(reg,(objk>0).astype(np.float32)); kn[:, :]=np.minimum(kn,1-cv2.dilate((objk>0).astype(np.uint8),np.ones((7,7)))); kn*=1-bd; kn[446:,1650:1665]=0
wl=fill(I[:760],kn[:760]); fe=np.maximum(G(reg,3),reg)
soft=np.clip((620-yy)/170,0,1); soft=soft*soft*(3-2*soft); fe=np.where((xx>1658)&(yy>=440),np.maximum(fe*0,soft),fe)*(1-G(bd,1.5)*(yy>436))
m=(fe*(1-objk))[:760,:,None]; P=I.copy(); P[:760]=I[:760]*(1-m)+(wl+nz(wl.shape))*m
# clean front board
k2=np.ones((112,w),np.float32); k2[34:92,395:1612]=0; P[1388:]=fill(I[1388:],k2,5)+nz((112,w,3),.4)*(1-k2[...,None])
# widen
def side(left):
    c=(P[:,1:9] if left else P[:,1991:1999]).mean(1)
    if not left: t=np.linspace(0,1,1376-1296)[:,None]; c[1296:1376]=c[1290:1296].mean(0)*(1-t)+c[1376:1382].mean(0)*t
    for a,b in((0,1186),(1190,1386),(1391,1500)):
        q=np.pad(c[a:b],((90,90),(0,0)),mode='edge'); c[a:b]=cv2.GaussianBlur(q[:,None],(1,151),0,sigmaY=25)[90:-90,0]
    return np.repeat(c[:,None],O,1)+nz((h,O,3))
L_,R_=side(True),side(False)
for A,edge in((L_[:,::-1],P[:,0:2].mean(1)),(R_,P[:,1998:2000].mean(1))):
    d=edge-A[:,:4].mean(1); d[1296:1376]*=0; A+=G(d[:,None],3)*np.exp(-np.arange(O)/90.)[None,:,None]
E=np.concatenate([L_,P,R_],1)
yf=np.arange(H,dtype=np.float32); ys=np.where(yf<T0,yf/T0*388,np.where(yf<Y1,388+(yf-T0)/S,1388+(yf-Y1)/(H-Y1)*111)); xs=(np.arange(W)-1500)/S+CX+O
mx=np.repeat(xs[None],H,0).astype(np.float32); my=np.repeat(ys[:,None],W,1).astype(np.float32)
F=cv2.remap(E,mx,my,cv2.INTER_LANCZOS4,borderMode=cv2.BORDER_REPLICATE)
top=G(F[:T0+60],7)+nz((T0+60,W,3)); F[:T0-6]=top[:T0-6]
oa=cv2.remap(np.pad(np.maximum(obj,(yy>640)*1.),((0,0),(O,O))),mx,my,cv2.INTER_LINEAR)
# title: same letters
sr=cv2.imread(f'sr_{V}.png').astype(np.float32); b,g,r=sr[...,0],sr[...,1],sr[...,2]
if dark: al=np.clip((r-90)/60,0,1)
else:
    al=np.clip((112-r)/45,0,1); al[540:]=0; q=np.clip((r-g-105)/25,0,1); q[:540]=0; al=np.maximum(al,q)
al[874:]=0; al[540:,2250:]=0; al[540:,:340]=0; al[:,3640:]=0; al[:20]=0
n,l,st,_=cv2.connectedComponentsWithStats((al>.5).astype(np.uint8)); keep=np.isin(l,[i for i in range(1,n) if st[i,4]>2500]); al*=cv2.dilate(keep.astype(np.uint8),np.ones((5,5)))
al=np.clip((G(al.astype(np.float32),1.6)-.5)*2+.5,0,1); core=cv2.erode((al>.97).astype(np.uint8),np.ones((3,3))).astype(np.float32); cl=fill(sr,core,5)
def word(x0,x1,srcy,cx,base,Z,line):
    global F
    s=Z/2; M=np.float32([[s,0,cx-(x0+x1)/2*Z],[0,s,base-(srcy-80)*Z]]); a=al.copy(); a[:,:int(2*x0-16)]=0; a[:,int(2*x1+16):]=0
    if line==1: a[540:, :2800]=0
    else: a[:540]=0
    a=cv2.warpAffine(a,M,(W,H),flags=cv2.INTER_CUBIC).clip(0,1); c=cv2.warpAffine(cl,M,(W,H),flags=cv2.INTER_CUBIC); q=np.zeros_like(a)
    for i in range(26): t=i/25; q=np.maximum(q,cv2.warpAffine(a,np.float32([[1,0,58*t],[0,1,46*t]]),(W,H))*(1-.4*t))
    q=G(q,10)*(1-oa); F=F*(1-q[...,None]*np.array([.42,.40,.42] if dark else [.38,.29,.20],np.float32)); a=a[...,None]; F=F*(1-a)+c*a
word(200,945,280,1500,378,1.68,1); word(1001,1803,280,1500,752,1.68,1); word(183,1120,477,1015,1012,1.29,2)
F+=(F-G(F,1.4))*.22
cv2.imwrite(V+'_base.png',F.clip(0,255).astype(np.uint8))
