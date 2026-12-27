# Parts of real app cards that are cropped tighter for the thumbnail, and the guide pages without the link.   python3 crops-app.py <assets>
import sys, json, os, subprocess; from PIL import Image
A = sys.argv[1]; J = f'{A}/cut/a.json'; m = json.load(open(J)); im = Image.open(f'{A}/cut/a-hero.png').convert('RGB'); W, H = im.size
def crop(n, x0, y0, x1, y1, r): c = im.crop([round(v) for v in (x0 * W, y0 * H, x1 * W, y1 * H)]); c.save(f'{A}/cut/{n}.png'); m[n] = [c.width / 4, c.height / 4, r]
crop('a-big', .004, .13, .318, .665, 20); crop('a-left', .004, .02, .545, .98, 24)
def part(src, n, x0, y0, x1, y1, r):
    global im, W, H; im = Image.open(f'{A}/cut/{src}.png').convert('RGB'); W, H = im.size; crop(n, x0, y0, x1, y1, r)
part('a-words', 'a-wordss', .004, .01, .72, .99, 22); part('a-day', 'a-days', .008, .006, .992, .66, 22)
json.dump(m, open(J, 'w')); D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../money-planner-app/release/')
for f, p, n in (('START-HERE.pdf', 2, 'app-start2'), ('Money-Planner-User-Guide.pdf', 1, 'app-guide1'), ('Money-Planner-User-Guide.pdf', 2, 'app-guide2')): subprocess.run(['pdftoppm', '-r', '130', '-f', str(p), '-l', str(p), '-singlefile', '-png', D + f, f'{A}/pages/{n}'], check=True)
