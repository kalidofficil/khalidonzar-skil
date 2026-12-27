"""python pack.py <out.zip>: the folder for Pinterest. The small pictures inside START-HERE.html are embedded, so the page works on its own."""
import sys, glob, io, re, base64, zipfile, os
from PIL import Image
Z = sys.argv[1]; N = os.path.splitext(os.path.basename(Z))[0]; F = sorted(glob.glob('[0-3][0-9]-*.jpg')); assert len(F) == 30 and all(Image.open(f).size == (2000, 3000) for f in F)
def small(m):
    b = io.BytesIO(); Image.open(m[1]).convert('RGB').resize((460, 690), Image.LANCZOS).save(b, 'JPEG', quality=80); return f'src="data:image/jpeg;base64,{base64.b64encode(b.getvalue()).decode()}"'
h = re.sub(r'src="([^"]+\.jpg)"', small, open('START-HERE.html').read())
with zipfile.ZipFile(Z, 'w', zipfile.ZIP_STORED) as z:
    z.writestr(f'{N}/START-HERE.html', h); [z.write(f, f'{N}/{f}') for f in ['PINS.md'] + F + sorted(glob.glob('3[0-9]-*.mp4'))]
z = zipfile.ZipFile(Z); print(z.testzip(), len(z.namelist()), round(os.path.getsize(Z) / 1e6, 1), 'MB', h.count('data:image'))
