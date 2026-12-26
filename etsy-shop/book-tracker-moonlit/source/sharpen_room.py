import torch,cv2,glob,numpy as np,time
from torch import nn; import torch.nn.functional as F
class N(nn.Module):
    def __init__(s,nf=64,nc=32,up=4):
        super().__init__(); s.body=nn.ModuleList([nn.Conv2d(3,nf,3,1,1),nn.PReLU(nf)])
        for _ in range(nc): s.body+= [nn.Conv2d(nf,nf,3,1,1),nn.PReLU(nf)]
        s.body.append(nn.Conv2d(nf,3*up*up,3,1,1)); s.up=nn.PixelShuffle(up)
    def forward(s,x):
        o=x
        for l in s.body:o=l(o)
        return s.up(o)+F.interpolate(x,scale_factor=4,mode='nearest')
n=N(); n.load_state_dict(torch.load('sr/gen.pth',weights_only=True,map_location='cpu')['params']); n.eval(); torch.set_num_threads(4)
im=cv2.imread(glob.glob('hf/20261221_101415*')[0])[887:887+1248]; h,w=im.shape[:2]
out=np.zeros((h*2,w*2,3),np.uint8); T=208;P=12; t=time.time(); x=torch.from_numpy(im[...,::-1].copy()).permute(2,0,1)[None].float()/255; x=F.pad(x,(P,P,P,P),mode='reflect')
with torch.inference_mode():
    for y in range(0,h,T):
        for z in range(0,w,T):
            r=n(x[:,:,y:y+T+2*P,z:z+T+2*P])[:,:,4*P:-4*P,4*P:-4*P]; r=F.avg_pool2d(r,2)
            a=(r[0].permute(1,2,0).clamp(0,1).numpy()[...,::-1]*255).round().astype(np.uint8); out[y*2:y*2+a.shape[0],z*2:z*2+a.shape[1]]=a
print(out.shape,time.time()-t); out=cv2.resize(out,(3000,2250),interpolation=cv2.INTER_AREA); cv2.imwrite('own/room_hd.png',out)
