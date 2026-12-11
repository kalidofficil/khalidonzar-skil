#!/usr/bin/env python3
"""
make_shots.py: sharp screenshots of every tab for the listing photos.

  python3 make_shots.py [out_dir]          (default: mockup-shots/)

Builds both themes with example data and today = 15 Jan 2027, recalculates them in
LibreOffice, prints them to PDF, then saves one cropped PNG per tab (tabs that print on
two pages are joined) plus shots.json with each image's size and every word's box, so
make_listing_photos.js can zoom in on the right place.
"""
import json, os, re, subprocess, sys, html
from PIL import Image, ImageChops

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, 'mockup-shots'))
RECALC = os.environ.get('RECALC', '/root/.claude/skills/synced/997ced56-f56c-4b04-a437-3d3ac18179e0_828882f5-ec4d-4cad-9284-e7f0fcc896cf/xlsx/scripts/recalc.py')
DPI = int(os.environ.get('DPI', '300'))
K = DPI / 72.0

# tab -> PDF pages (the order LibreOffice prints them, example data, 15 Jan 2027)
TABS = {
    'start': [1], 'setup': [2], 'today': [3, 4], 'log': [5], 'paycheck-plan': [22, 23], 'paychecks': [24],
    'bills': [26, 27], 'calendar': [28], 'daily': [29], 'month': [37], '50-30-20': [38, 39], 'jars': [40],
    'debt': [41, 42], 'networth': [43, 44], 'subs': [45], 'year': [46, 47, 48],
}
CHECK = {'start': 'Cozy Paycheck Budget', 'setup': 'Setup', 'today': 'Today', 'log': 'Money Log', 'paycheck-plan': 'Paycheck Plan',
         'paychecks': 'Paychecks', 'bills': 'Bills', 'calendar': 'Calendar', 'daily': 'Daily', 'month': 'Month', '50-30-20': 'Needs',
         'jars': 'Savings Jars', 'debt': 'Debt Payoff', 'networth': 'Net Worth', 'subs': 'Subscriptions', 'year': 'Your Year'}


def run(*a):
    subprocess.run(a, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)


def words(pdf, page):
    xml = subprocess.run(['pdftotext', '-bbox', '-f', str(page), '-l', str(page), pdf, '-'], capture_output=True, text=True).stdout
    return [(html.unescape(t), float(a), float(b), float(c), float(d)) for a, b, c, d, t in
            re.findall(r'<word xMin="([\d.]+)" yMin="([\d.]+)" xMax="([\d.]+)" yMax="([\d.]+)">([^<]*)</word>', xml)]


def main():
    os.makedirs(OUT, exist_ok=True)
    tmp = os.path.join(OUT, 'tmp')
    os.makedirs(tmp, exist_ok=True)
    meta = {}
    for theme, tag in (('blush', 'b'), ('night', 'n')):
        x = os.path.join(tmp, tag + '.xlsx')
        run('python3', os.path.join(HERE, 'build_spreadsheet.py'), '--theme', theme, '--today', '2027-01-15', '--out', x)
        r = subprocess.run(['python3', RECALC, x, '120'], capture_output=True, text=True).stdout
        if '"total_errors": 0' not in r:
            sys.exit('recalc failed: ' + r)
        run('soffice', '--headless', '--convert-to', 'pdf', '--outdir', tmp, x)
        pdf = os.path.join(tmp, tag + '.pdf')
        for name, pages in TABS.items():
            first = ' '.join(w[0] for w in words(pdf, pages[0])[:12])
            if CHECK[name] not in first:
                sys.exit(f'page map is off: {name} p{pages[0]} starts "{first}"')
            parts, offs = [], []
            for p in pages:
                base = os.path.join(tmp, f'{tag}-{p}')
                run('pdftoppm', '-f', str(p), '-l', str(p), '-r', str(DPI), '-png', '-singlefile', pdf, base)
                im = Image.open(base + '.png').convert('RGB')
                bb = ImageChops.difference(im, Image.new('RGB', im.size, 'white')).point(lambda v: 255 if v > 8 else 0).getbbox()
                parts.append(im.crop(bb))
                offs.append(bb)
            w = max(p.width for p in parts)
            h = sum(p.height for p in parts)
            bg = parts[0].getpixel((parts[0].width - 2, 2))
            out = Image.new('RGB', (w, h), bg)
            y, ws = 0, []
            for p, bb, pg in zip(parts, offs, pages):
                out.paste(p, (0, y))
                for t, a, b, c, d in words(pdf, pg):
                    ws.append([t, round(a * K - bb[0]), round(b * K - bb[1] + y), round((c - a) * K), round((d - b) * K)])
                y += p.height
            fn = f'{tag}-{name}.png'
            out.save(os.path.join(OUT, fn), optimize=True)
            meta[f'{tag}-{name}'] = {'file': fn, 'w': w, 'h': h, 'words': ws}
            print(' ', fn, w, 'x', h)
    with open(os.path.join(OUT, 'shots.json'), 'w') as f:
        json.dump(meta, f)
    for f in os.listdir(tmp):
        os.remove(os.path.join(tmp, f))
    os.rmdir(tmp)
    print('shots written to', OUT)


if __name__ == '__main__':
    main()
