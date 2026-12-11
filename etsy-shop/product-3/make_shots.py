#!/usr/bin/env python3
"""
make_shots.py: sharp screenshots of every tab, for the listing photos and videos.

  python3 make_shots.py [out_dir]          (default: mockup-shots/)

Builds both themes with example data and today = 15 Jan 2027 (--shots: one printed page per
tab), recalculates them in LibreOffice, prints them to PDF, then saves one cropped PNG per tab
plus shots.json with each image's size and every word's box, so make_listing_photos.js can
zoom in on the right place. Charts are real: they are the spreadsheet's own charts.
"""
import glob
import html
import json
import os
import re
import subprocess
import sys

from PIL import Image, ImageChops

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, 'mockup-shots'))
RECALC = os.environ.get('RECALC') or glob.glob('/root/.claude/skills/synced/*/xlsx/scripts/recalc.py')[0]
DPI = int(os.environ.get('DPI', '300'))
K = DPI / 72.0
AFTER = {'dashboard', 'log', 'jan', 'calendar'}   # tabs shot again after the extra Money Log line
MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec']
# visible tabs in print order -> short name, and a word the page must start with
TABS = ([('start', 'Set-It-Once'), ('dashboard', 'Dashboard'), ('setup', 'Setup'), ('recurring', 'Recurring'),
         ('schedule', 'Schedule'), ('log', 'Money'), ('accounts', 'Accounts'), ('calendar', 'January'), ('week', 'This')]
        + [(m, m.capitalize()) for m in MONTHS]
        + [('quarter', 'Quarter'), ('year', 'Year'), ('yearcat', 'Year'), ('503020', '50-30-20'), ('goals', 'Savings'),
           ('debt', 'Debt'), ('subs', 'Subscriptions'), ('networth', 'Net')])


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
    boxes = {}
    # s = Sage, n = Night, a = Sage after typing one more Money Log line (videos: before -> after)
    for theme, tag, extra in (('sage', 's', []), ('night', 'n', []), ('sage', 'a', ['--extra-log'])):
        x = os.path.join(tmp, tag + '.xlsx')
        run('python3', os.path.join(HERE, 'build_spreadsheet.py'), '--theme', theme, '--today', '2027-01-15', '--shots', '--out', x, *extra)
        r = subprocess.run(['python3', RECALC, x, '120'], capture_output=True, text=True).stdout
        if '"total_errors": 0' not in r:
            sys.exit('recalc failed: ' + r)
        run('soffice', '--headless', '--convert-to', 'pdf', '--outdir', tmp, x)
        pdf = os.path.join(tmp, tag + '.pdf')
        n = int(re.search(r'Pages:\s+(\d+)', subprocess.run(['pdfinfo', pdf], capture_output=True, text=True).stdout).group(1))
        if n != len(TABS):
            sys.exit(f'expected {len(TABS)} pages, got {n}')
        for p, (name, first) in enumerate(TABS, start=1):
            if tag == 'a' and name not in AFTER:
                continue
            ws_ = words(pdf, p)
            if not ws_ or not ws_[0][0].startswith(first):
                sys.exit(f'page map is off: {name} p{p} starts "{ws_[0][0] if ws_ else ""}"')
            base = os.path.join(tmp, f'{tag}-{p}')
            run('pdftoppm', '-f', str(p), '-l', str(p), '-r', str(DPI), '-png', '-singlefile', pdf, base)
            im = Image.open(base + '.png').convert('RGB')
            bb = boxes.get(name) if tag == 'a' else None   # same crop as Sage, so before and after line up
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
    print('shots written to', OUT)


if __name__ == '__main__':
    main()
