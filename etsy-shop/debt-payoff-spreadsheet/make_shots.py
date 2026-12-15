#!/usr/bin/env python3
"""
make_shots.py: sharp screenshots of every tab of Debt-Free Payoff Planner 2.0, for the listing
photos and videos.

    python3 make_shots.py            -> mockup-shots/

Uses the built files (run build_planner.py first). Variants:
  s  Blush, example debts, Snowball
  n  Night, example debts, Snowball
  a  Blush after ticking: Payment Tracker months 1-5 and this month's list marked ✓
  v  Blush, Avalanche picked (for the "switch method" video)
  b  Blush with the Phone plan row empty (the video types it in)
  x  Blush with extra money 400 instead of 250 (the video types it, numbers move)
One printed page per tab (LibreOffice), cropped, plus shots.json with each image's size and
every word's box so the photo script can zoom on the right place. Charts are the
spreadsheet's own charts. No AI images.
"""
import glob
import html
import json
import os
import re
import subprocess
import sys

from openpyxl import load_workbook
from PIL import Image, ImageChops

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, 'mockup-shots')
RECALC = os.environ.get('RECALC') or glob.glob('/root/.claude/skills/synced/*/xlsx/scripts/recalc.py')[0]
DPI = 300
K = DPI / 72.0
TABS = [('start', 'Start Here', None), ('debts', 'My Debts', None), ('dashboard', 'Dashboard', None),
        ('compare', 'Compare', None), ('tracker', 'Payment Tracker', 'A1:J34'), ('snowball', 'Snowball', 'A1:AH32')]
VARIANTS = [('s', 'Blush', None, None), ('n', 'Night', None, None), ('a', 'Blush', None, 'ticks'), ('v', 'Blush', 'Avalanche', None),
            ('b', 'Blush', None, 'blank-row'), ('x', 'Blush', None, 'extra-400')]
ONLY = {'a': {'dashboard', 'tracker'}, 'v': {'dashboard', 'compare'}, 'b': {'debts', 'dashboard'}, 'x': {'debts', 'dashboard'}}


def run(*a):
    subprocess.run(a, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)


def words(pdf, page):
    xml = subprocess.run(['pdftotext', '-bbox', '-f', str(page), '-l', str(page), pdf, '-'],
                         capture_output=True, text=True).stdout
    return [(html.unescape(t), float(a), float(b), float(c), float(d)) for a, b, c, d, t in
            re.findall(r'<word xMin="([\d.]+)" yMin="([\d.]+)" xMax="([\d.]+)" yMax="([\d.]+)">([^<]*)</word>', xml)]


def prepare(theme, method, extra, path):
    wb = load_workbook(os.path.join(HERE, f'Debt-Free-Payoff-Planner-{theme}.xlsx'))
    keep = {t for _, t, _ in TABS}
    for ws in wb.worksheets:
        if ws.title not in keep:
            ws.sheet_state = 'hidden'
            continue
        ws.page_setup.orientation = 'portrait'
        ws.page_setup.fitToWidth = 1
        ws.page_setup.fitToHeight = 1
        ws.sheet_properties.pageSetUpPr.fitToPage = True
        ws.page_margins.left = ws.page_margins.right = ws.page_margins.top = ws.page_margins.bottom = 0.2
    for _, t, area in TABS:
        if area:
            wb[t].print_area = area
    if method:
        wb['My Debts']['E23'] = method
    if extra == 'blank-row':      # the video types this row in (Phone plan, row 12)
        for c in 'CDEFGHIJ':
            wb['My Debts'][f'{c}12'] = None
    if extra == 'extra-400':      # the video types 400 as extra money
        wb['My Debts']['E22'] = 400
    if extra == 'ticks':
        for r in range(5, 10):
            wb['Payment Tracker'][f'H{r}'] = '✓'
        for r in range(58, 65):
            wb['Dashboard'][f'L{r}'] = '✓'
    wb.save(path)


def main():
    os.makedirs(OUT, exist_ok=True)
    tmp = os.path.join(OUT, 'tmp')
    os.makedirs(tmp, exist_ok=True)
    meta, boxes = {}, {}
    for tag, theme, method, extra in VARIANTS:
        x = os.path.join(tmp, tag + '.xlsx')
        prepare(theme, method, extra, x)
        r = subprocess.run([sys.executable, RECALC, x, '300'], capture_output=True, text=True).stdout
        if '"total_errors": 0' not in r:
            sys.exit('recalc failed: ' + r)
        run('soffice', '--headless', '--convert-to', 'pdf', '--outdir', tmp, x)
        pdf = os.path.join(tmp, tag + '.pdf')
        n = int(re.search(r'Pages:\s+(\d+)', subprocess.run(['pdfinfo', pdf], capture_output=True, text=True).stdout).group(1))
        if n != len(TABS):
            sys.exit(f'{tag}: expected {len(TABS)} pages, got {n}')
        for p, (name, _, _) in enumerate(TABS, start=1):
            if tag in ONLY and name not in ONLY[tag]:
                continue
            ws_ = words(pdf, p)
            base = os.path.join(tmp, f'{tag}-{p}')
            run('pdftoppm', '-f', str(p), '-l', str(p), '-r', str(DPI), '-png', '-singlefile', pdf, base)
            im = Image.open(base + '.png').convert('RGB')
            bb = boxes.get(name) if tag != 's' and tag != 'n' else None   # same crop as s, so frames line up
            bb = bb or ImageChops.difference(im, Image.new('RGB', im.size, 'white')).point(lambda v: 255 if v > 8 else 0).getbbox()
            if tag == 's':
                boxes[name] = bb
            im = im.crop(bb)
            fn = f'{tag}-{name}.png'
            im.save(os.path.join(OUT, fn), optimize=True)
            wl = [[t, round(a * K - bb[0]), round(b * K - bb[1]), round((c - a) * K), round((d - b) * K)] for t, a, b, c, d in ws_]
            meta[f'{tag}-{name}'] = {'file': fn, 'w': im.width, 'h': im.height, 'words': wl}
            print(' ', fn, im.width, 'x', im.height)
    with open(os.path.join(OUT, 'shots.json'), 'w') as f:
        json.dump(meta, f)
    for f in os.listdir(tmp):
        os.remove(os.path.join(tmp, f))
    os.rmdir(tmp)


if __name__ == '__main__':
    main()
