# Small sharp pictures of all 29 tabs, for the photos that show them together.   python3 tabs-budget.py <assets>
import sys, json, os; from PIL import Image
from concurrent.futures import ThreadPoolExecutor
A = sys.argv[1]; M = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../product-3/mockup-shots/'); os.makedirs(A + '/tabs', exist_ok=True)
W = {'start': 1920, 'dashboard': 2255, 'setup': 1900, 'recurring': 3169, 'schedule': 2020, 'log': 2560, 'accounts': 2900, 'calendar': 1960, 'week': 2020, 'quarter': 2150, 'year': 2030, 'yearcat': 2860, '503020': 3100, 'goals': 2620, 'debt': 2900, 'subs': 2380, 'networth': 2760}
def one(f):
    k = f[2:-4]; im = Image.open(M + f).convert('RGB'); w = min(W.get(k, im.width), im.width); h = round(w * .72)
    if h > im.height: c = Image.new('RGB', (w, h), im.getpixel((im.width - 5, im.height - 5))); c.paste(im.crop((0, 0, w, im.height)), (0, 0)); im = c
    else: im = im.crop((0, 0, w, h))
    im.resize((1000, 720), Image.LANCZOS).save(f'{A}/tabs/{f[:-4]}.png')
list(ThreadPoolExecutor(4).map(one, [f for f in os.listdir(M) if f[:2] in ('s-', 'n-') and f.endswith('.png')])); Image.open(M + 'start-here-1.png').convert('RGB').save(A + '/pages/start-here.png'); print(len(os.listdir(A + '/tabs')))
