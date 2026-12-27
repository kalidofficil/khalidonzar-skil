import cv2,numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.linalg import spsolve
I=cv2.imread('hd.png').astype(np.float32); H,W=I.shape[:2]  # 2x coords
# fit arch circle from edge samples
L=cv2.cvtColor(cv2.GaussianBlur(I,(0,0),3).astype(np.uint8),cv2.COLOR_BGR2LAB).astype(np.float32)[...,1]
P=[]
for y in range(1130,1700,20):
    if y<1260:
        r=L[y,820:1100]; g=np.gradient(r); i=np.argmin(g); P.append((820+i,y,g[i]))
    r=L[y,2950:3300]; g=np.gradient(r); i=np.argmax(g); P.append((2950+i,y,g[i]))
P=np.array(P); A=np.c_[P[:,0],P[:,1],np.ones(len(P))]; b=-(P[:,0]**2+P[:,1]**2)
for _ in range(5):
    s=np.linalg.lstsq(A,b,rcond=None)[0]; cx,cy=-s[0]/2,-s[1]/2; R=np.sqrt(cx*cx+cy*cy-s[2]); d=np.abs(np.hypot(P[:,0]-cx,P[:,1]-cy)-R); k=d<max(3,2*np.median(d)); P2=P[k]; A=np.c_[P2[:,0],P2[:,1],np.ones(len(P2))]; b=-(P2[:,0]**2+P2[:,1]**2)
print('arch',cx,cy,R,np.median(d),len(P2))
M=np.zeros((H,W),np.uint8)
T=((I[...,2]<150)).astype(np.uint8); T[:,:860]=0; T[:,3010:]=0; T[1110:]=0; T[:130]=0
for dx,dy in((0,0),(30,30),(60,60),(90,90),(110,70),(60,110),(30,80),(80,30)): M|=cv2.dilate(np.roll(T,(dy,dx),(0,1)),np.ones((55,55),np.uint8))
M[1235:]=0
for x0,y0,x1,y1 in((3010,310,3830,1130),): M[y0:y1,x0:x1]=1
yy,xx=np.mgrid[:H,:W]; dist=np.hypot(xx-cx,yy-cy); arch=(dist<R)|(yy>cy)&(np.abs(xx-cx)<R)
f=8; h,w=H//f,W//f; Y1=1240//f
def fill(reg):
    ok=((reg)&(M==0)).astype(np.float32); 
    num=cv2.resize(I*ok[...,None],(w,h),interpolation=cv2.INTER_AREA); den=cv2.resize(ok,(w,h),interpolation=cv2.INTER_AREA)
    known=den>.95; val=num/np.maximum(den,1e-3)[...,None]
    n=h*w; idx=np.arange(n).reshape(h,w); r,c,v=[],[],[]; B=np.zeros((n,3)); kn=known.copy(); kn[Y1:]=known[Y1:]
    u=~kn; 
    r.append(idx[kn]);c.append(idx[kn]);v.append(np.ones(kn.sum())); B[idx[kn]]=val[kn]
    deg=np.zeros((h,w))
    for dy,dx in((0,1),(1,0),(0,-1),(-1,0)):
        a=np.zeros((h,w),bool); ys=slice(max(0,-dy),h-max(0,dy)); xs=slice(max(0,-dx),w-max(0,dx)); a[ys,xs]=True; a&=u; deg+=a
        y,x=np.nonzero(a); r.append(idx[y,x]); c.append(idx[y+dy,x+dx]); v.append(-np.ones(len(y)))
    r.append(idx[u]);c.append(idx[u]);v.append(deg[u])
    S=coo_matrix((np.concatenate(v),(np.concatenate(r),np.concatenate(c))),shape=(n,n)).tocsc()
    o=spsolve(S,B).reshape(h,w,3).astype(np.float32); return cv2.resize(o,(W,H),interpolation=cv2.INTER_CUBIC)
wall=fill((~arch)&(np.abs(dist-R)>14)&(yy<1240)); ar=fill(arch&(np.abs(dist-R)>14)&(yy<1240))
a=np.clip((R-dist)/2.5+.5,0,1)[...,None]; pl=wall*(1-a)+ar*a
sm=cv2.GaussianBlur(M.astype(np.float32),(0,0),6); m=np.where(M>0,np.clip((sm-.5)*2,0,1),0)[...,None]
rp=np.zeros((H,W),np.float32); t_=np.clip((1440-yy)/205.,0,1); t_=t_*t_*(3-2*t_); rp=np.where((yy>=1225)&(xx>=3056)&(xx<3500),t_,0); m=np.maximum(m,rp[...,None].astype(np.float32))
rng=np.random.default_rng(1); pl+=rng.normal(0,1.0,pl.shape)
plate=I*(1-m)+pl*m; np.save('plate.npy',plate.astype(np.float32)); np.save('pl.npy',pl.astype(np.float32)); cv2.imwrite('plate.png',plate.clip(0,255))
