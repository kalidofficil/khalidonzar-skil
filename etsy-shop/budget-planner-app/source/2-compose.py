import cv2,numpy as np
S=1.2975/2; I=cv2.imread('hd.png').astype(np.float32); P=np.load('plate.npy'); W,H=3000,2250
# remove tagline from cream front: per-row colour
r0,r1=2850,2960; x0,x1=760,3240
for y in range(r0,r1):
    a=P[y,x0-60:x0].mean(0); b=P[y,x1:x1+60].mean(0); t=np.linspace(0,1,x1-x0)[:,None]; P[y,x0:x1]=a*(1-t)+b*t+np.random.default_rng(y).normal(0,.8,(x1-x0,3))
TY=112   # scene offset in final px
sw=round(4000*S); sh=round(3000*S); sc=cv2.resize(P,(sw,sh),interpolation=cv2.INTER_AREA); X0=(W-sw)//2+4
C=np.zeros((H,W,3),np.float32)
top=TY
def blurcol(c): return cv2.GaussianBlur(c[:,None],(1,1),0)[:,0]
C[top:top+sh,X0:X0+sw]=sc[:H-top]
k=1.2975
nL=X0; nR=W-X0-sw
Lp=sc[:,1:nL+1][:,::-1].copy(); Rp=sc[:,sw-nR-1:sw-1][:,::-1].copy()
def band(Z,y0,y1):
    y0,y1=int(y0*k),int(y1*k); a=Z[y0-8:y0].mean(0); b=Z[y1:y1+5].mean(0); t=np.linspace(0,1,y1-y0)[:,None,None]
    a=cv2.GaussianBlur(a[None],(0,0),9)[0]; b=cv2.GaussianBlur(b[None],(0,0),9)[0]; Z[y0:y1]=a*(1-t)+b*t+np.random.default_rng(5).normal(0,.8,(y1-y0,Z.shape[1],3))
band(Lp,1308,1379); band(Rp,1283,1377)
C[top:top+sh,:X0]=Lp; C[top:top+sh,X0+sw:]=Rp
def coin(side,cx,half,y0,y1,s):
    cx=cx*k; y0=int(y0*k); y1=int(y1*k); hw=int((half+7)*k)
    xs=np.arange(int(cx-hw),int(cx)) if side=='l' else np.arange(int(cx)+1,int(cx+hw))
    ys=np.arange(y0,y1); X,Y=np.meshgrid(xs,ys); d=np.abs(X-cx)
    mx=(2*cx-X).astype(np.float32); my=(Y-2*s*d).astype(np.float32)
    A=cv2.remap(sc.astype(np.float32),mx,my,cv2.INTER_CUBIC)
    # coin alpha inside an analytic hull: colour key, holes closed
    key=((A[...,2]-A[...,0])>85).astype(np.uint8); key=cv2.morphologyEx(key,cv2.MORPH_CLOSE,np.ones((9,9),np.uint8))
    n,l,st,_=cv2.connectedComponentsWithStats(key); key=(l==1+st[1:,4].argmax()).astype(np.float32); al=cv2.GaussianBlur(cv2.erode(key,np.ones((2,2))),(0,0),.8)
    w=np.clip((d-20*k)/(16*k),0,1); fx=X+X0; T=C[top+ys[0]:top+ys[-1]+1,fx[0,0]:fx[0,-1]+1]
    out=(X<0)|(X>=sw)
    a=np.where(out,al,al*w)[...,None]; bg=T.copy()
    # original pixels stay outside mirrored coin only where they are not leftover coin
    left=((T[...,2]-T[...,0])>85)&(al<.5)&(w>.5); 
    if left.any():
        lm=cv2.dilate(left.astype(np.uint8),np.ones((5,5))); bg=cv2.inpaint(bg.clip(0,255).astype(np.uint8),lm*255,4,cv2.INPAINT_TELEA).astype(np.float32); bg=np.where(lm[...,None]>0,bg,T)
    C[top+ys[0]:top+ys[-1]+1,fx[0,0]:fx[0,-1]+1]=bg*(1-a)+A*a
def tidy(x0,x1,y0,y1,xc,side):
    R_=C[y0:y1,x0:x1].copy(); key=((R_[...,2]-R_[...,0])>95).astype(np.uint8); key=cv2.morphologyEx(cv2.morphologyEx(key,cv2.MORPH_CLOSE,np.ones((9,9))),cv2.MORPH_OPEN,np.ones((9,9),np.uint8))
    warm=cv2.dilate(((R_[...,2]-R_[...,0])>70).astype(np.uint8),np.ones((5,5)))
    ok=((warm==0)).astype(np.float32); B=cv2.GaussianBlur(R_*ok[...,None],(0,0),16)/np.maximum(cv2.GaussianBlur(ok,(0,0),16),1e-3)[...,None]
    coin=cv2.GaussianBlur(cv2.dilate(key,np.ones((3,3))).astype(np.float32),(0,0),1.2)
    h,w=coin.shape; ex=np.minimum(np.arange(w),np.arange(w)[::-1]); ey=np.minimum(np.arange(h),np.arange(h)[::-1]); e=np.clip(np.minimum(ex[None],ey[:,None])/26,0,1)
    m_=((1-coin)*e)[...,None]; B+=np.random.default_rng(9).normal(0,.8,B.shape); C[y0:y1,x0:x1]=R_*(1-m_)+B*m_
coin('l',52,69,1304,1384,.066); coin('r',1943,68,1278,1382,.03); tidy(2735,2900,1745,1908,0,'r')
C[:top]=C[top+1:2*top+1][::-1].copy(); b=cv2.GaussianBlur(C[top+sh-14:top+sh].mean(0)[None],(0,0),40)[0] if top+sh<H else None
if b is not None: C[top+sh:]=b
n=np.random.default_rng(3).normal(0,.8,C.shape); m=np.ones((H,W,1)); m[top:top+sh]=0; C+=n*m
# title and badge as separate layers
def layer(box,scale,px,py,letter,synth=False):
    x0,y0,x1,y1=[2*v for v in box]; w=round((x1-x0)/2*scale); h=round((y1-y0)/2*scale)
    i=I[y0:y1,x0:x1]; p=P[y0:y1,x0:x1]; rat=np.clip(i/np.maximum(p,1),0,1.6)
    d=(i.max(2)-0); a=letter(i,p); a=cv2.GaussianBlur(a,(0,0),1.0)
    ew=np.ones(a.shape,np.float32); e=36; r=np.linspace(0,1,e); ew[:e]*=r[:,None]; ew[-e:]*=r[::-1][:,None]; ew[:,:e]*=r; ew[:,-e:]*=r[::-1]
    rat=cv2.GaussianBlur(rat,(0,0),2.2) ; rat=1+(rat-1)*ew[...,None]
    if synth:
        sh_=np.zeros(a.shape,np.float32); N=22
        for q in range(N):
            t=q/(N-1); M_=np.float32([[1,0,46*t],[0,1,34*t]]); sh_=np.maximum(sh_,cv2.warpAffine(a,M_,a.shape[::-1])*(1-.35*t))
        sh_=cv2.GaussianBlur(sh_,(0,0),7); rat=1-sh_[...,None]*np.array([.27,.27,.17],np.float32)
    else: rat=np.where(rat>1,1,rat)
    f=lambda z:cv2.resize(z,(w,h),interpolation=cv2.INTER_CUBIC)
    i,rat,a=f(i),f(rat),np.clip(f(a),0,1)[...,None]; t=C[py:py+h,px:px+w]; C[py:py+h,px:px+w]=t*rat*(1-a)+i*a
def lt(i,p): g=i[...,1]; return np.clip((92-g)/34,0,1).astype(np.float32)
def lb(i,p):
    m=((i[...,2]-i[...,1]>105)|(np.hypot(*(np.mgrid[:i.shape[0],:i.shape[1]]-np.array([(328-165)*2,(1675-1505)*2])[:,None,None]))<255)).astype(np.uint8)
    n,l,s,_=cv2.connectedComponentsWithStats(m); m=(l==1+s[1:,4].argmax()).astype(np.uint8); m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((9,9),np.uint8)); return m.astype(np.float32)
ts=1.65; layer((430,60,1514,566),ts,round(398-(462-430)*ts),14,lt,True)
bs=1.4; layer((1505,155,1912,563),bs,round(2368-(1675-1505)*bs),round(390-(328-155)*bs),lb)
cv2.imwrite('base.png',C.clip(0,255).astype(np.uint8))
