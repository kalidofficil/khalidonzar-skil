# blend the new title band over the last full render: soft edge between 28% and 31% of the height
import sys, shutil, numpy as np
from PIL import Image
S=sys.argv[1].rstrip('/')+'/'; v=sys.argv[2]   # python3 join.py <assets> berry|blush
a=np.asarray(Image.open(S+f'final-{v}.png').convert('RGB'),np.float32); b=np.asarray(Image.open(S+f'top-{v}.png').convert('RGB'),np.float32); H=a.shape[0]
y=np.arange(H)/H; k=np.clip((.31-y)/.03,0,1)[:,None,None]
z=slice(int(.28*H),int(.31*H)); print(v,'mean difference in the seam (0-255):',round(float(np.abs(a[z]-b[z]).mean()),2))
Image.fromarray((a*(1-k)+b*k).round().astype('uint8')).save(S+f'join-{v}.png'); shutil.copy(S+f'final-{v}.png.json',S+f'join-{v}.png.json')
