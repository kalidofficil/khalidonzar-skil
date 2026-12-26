import cv2,numpy as np,glob,sys
def line(p): 
    vx,vy,x,y=cv2.fitLine(p.astype(np.float32),cv2.DIST_HUBER,0,.01,.01).ravel(); return np.array([vx,vy]),np.array([x,y])
def inter(a,b):
    d1,p1=a;d2,p2=b; t=np.linalg.solve(np.array([d1,-d2]).T,p2-p1); return p1+d1*t[0]
def scene(src,screen,crop,out,W=3000,pan=None,bright=.96,asp=None,full=True):
    im=cv2.imread(glob.glob(f'hf/{src}*')[0]); H=round(im.shape[0]*W/im.shape[1]); im=cv2.resize(im,(W,H),interpolation=cv2.INTER_LANCZOS4)
    f=im.astype(np.float32); b,g,r=f[...,0],f[...,1],f[...,2]
    key=np.clip((g-np.maximum(b,r)-25)/70,0,1)
    m=(key>.5).astype(np.uint8); n,l,s,_=cv2.connectedComponentsWithStats(m); k=1+s[1:,4].argmax(); m=(l==k).astype(np.uint8)
    near=cv2.dilate(m,np.ones((9,9),np.uint8)); key*=near
    c=max(cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)[0],key=cv2.contourArea)[:,0,:].astype(float)
    eps=.02;hull=cv2.convexHull(c.astype(np.float32))
    while True:
        q=cv2.approxPolyDP(hull,eps*cv2.arcLength(hull,True),True)[:,0,:]
        if len(q)<=4: break
        eps+=.005
    s_=q.sum(1); o=np.array(q[np.argsort(np.arctan2(q[:,1]-q[:,1].mean(),q[:,0]-q[:,0].mean()))]) # tl tr br bl (clockwise)
    sides=[]
    for i in range(4):
        a,b2=o[i],o[(i+1)%4]; d=b2-a; L=np.hypot(*d); d=d/L; t=(c-a)@d; dist=np.abs((c-a)@np.array([-d[1],d[0]]))
        sides.append(line(c[(t>.15*L)&(t<.85*L)&(dist<25)]))
    P=np.array([inter(sides[3],sides[0]),inter(sides[0],sides[1]),inter(sides[1],sides[2]),inter(sides[2],sides[3])],np.float32)
    ww=(np.hypot(*(P[1]-P[0]))+np.hypot(*(P[2]-P[3])))/2; hh=(np.hypot(*(P[3]-P[0]))+np.hypot(*(P[2]-P[1])))/2
    S=cv2.imread(screen) if isinstance(screen,str) else screen; x0,y0,w=[int(v) for v in crop]; h=int(w/asp) if asp else int(w*hh/ww); print(out,P.round().tolist(),'aspect',round(ww/hh,3),'crop h',h,S.shape); 
    S=S[y0:y0+h,x0:x0+w]; k=max(1,w/ww); S=cv2.resize(S,(round(ww*1.0),round(hh*1.0)),interpolation=cv2.INTER_AREA if k>1 else cv2.INTER_CUBIC)
    M=cv2.getPerspectiveTransform(np.array([[0,0],[S.shape[1],0],[S.shape[1],S.shape[0]],[0,S.shape[0]]],np.float32),P)
    w_=cv2.warpPerspective(S,M,(W,H),flags=cv2.INTER_LANCZOS4,borderMode=cv2.BORDER_REPLICATE).astype(np.float32)*bright
    # despill everywhere
    lim=np.maximum(b,r); sp=np.clip(g-lim-4,0,None)*(1-np.clip(key,0,1)); wide=cv2.dilate(m,np.ones((3,3),np.uint8))
    f[...,1]=g-sp*(1. if full else np.where((g-lim)>8,1,.0))
    al=np.maximum(key,cv2.erode(m,np.ones((3,3),np.uint8)))[...,None]; al=cv2.GaussianBlur(al,(3,3),0)[...,None]
    o_=f*(1-al)+w_*al; cv2.imwrite(out,np.clip(o_,0,255).astype(np.uint8),[cv2.IMWRITE_JPEG_QUALITY,96]); return P.tolist()
if __name__=='__main__':
    import json
    G={}
    G['moon']=scene('20261222_141752','R/gallery.png',(110,40,4640),'own/s_moon.jpg',asp=.72)
    G['flat']=scene('20261221_084831','R/shelves.png',(20,300,5190),'own/s_flat.jpg',full=False)
    G['desk']=scene('20261221_084708','R/shelves.png',(20,300,5190),'own/s_desk.jpg')
    G['bed']=scene('20261221_084745','R/gallery.png',(110,40,4640),'own/s_bed.jpg',asp=.72)
    json.dump(G,open('scenes.json','w'))
