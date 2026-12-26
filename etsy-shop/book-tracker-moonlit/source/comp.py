import json,sys,subprocess
from PIL import Image,ImageFilter
D=json.load(open('covh.json')); C={k:Image.open(v) for k,v in D.items()}
def comp(name,dpi=220,out=None,skip=()):
    subprocess.run(['pdftoppm','-r',str(dpi),'-singlefile','-png',f'{name}.pdf',f'{name}_raw'],stderr=subprocess.DEVNULL)
    im=Image.open(f'{name}_raw.png').convert('RGB'); j=json.load(open(f'{name}.json')); k=im.width/j['w']
    miss=[]
    for t,x,y,w,h in j['covers']:
        c=C.get(t)
        if not c: miss.append(t); continue
        if t in skip: continue
        X,Y,W,H=x*k,y*k,w*k,h*k
        bg=im.getpixel((max(0,int(X-3)),int(Y+H/2)))if X>4 else im.getpixel((3,3))
        if name.endswith('shelves') or '/sh' in name: bg=(23,31,74)
        else: bg=(18,26,51)
        im.paste(bg,(round(X),round(Y),round(X+W),round(Y+H)))
        m=W*.012; s=min((W-2*m)/c.width,(H-2*m)/c.height); cw,ch=round(c.width*s),round(c.height*s)
        cc=c.resize((cw,ch),Image.LANCZOS)
        if s>1.1: cc=cc.filter(ImageFilter.UnsharpMask(1.6*s,60,2))
        im.paste(cc,(round(X+(W-cw)/2),round(Y+(H-ch)/2)))
    im.save(out or f'{name}.png'); return im.size,miss
if __name__=='__main__':
    for n in sys.argv[1:]: print(n,*comp(n))
