#!/usr/bin/env python3
"""
make_shots.py: sharp screenshots of every tab, with covers, for the listing photos and videos.

  python3 make_shots.py [out_dir]          (default: mockup-shots/)

Builds both themes with example data and today = 20 Oct 2027 (--shots: one printed page per tab,
cover cells print a marker "[[n]]" with the book's Library position), recalculates them in
LibreOffice, prints them to PDF and renders each page. Then, for every marker, it finds the
cover cell (the pastel area around the marker), paints it in the page colour and pastes the
drawn cover of that book (covers/NN.png from make_covers.js), fitted like Sheets' IMAGE does.
Writes one PNG per tab plus shots.json (size and word boxes, for zooming in the photos).
"""
import glob
import html
import json
import os
import re
import subprocess
import sys

from PIL import Image, ImageChops, ImageDraw, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, 'mockup-shots'))
RECALC = os.environ.get('RECALC') or glob.glob('/root/.claude/skills/synced/*/xlsx/scripts/recalc.py')[0]
DPI = int(os.environ.get('DPI', '250'))
K = DPI / 72.0
TABS = [('start', 'My'), ('dashboard', 'My'), ('library', 'Library'), ('shelves', 'Bookshelves'), ('gallery', 'Cover'),
        ('bookpage', 'Book'), ('series', 'Series'), ('tbr', 'TBR'), ('habit', 'Reading'), ('challenge', 'Reading'),
        ('calendar', 'Reading'), ('wrapped', 'Your'), ('setup', 'Setup')]
THEMES = {'blush': dict(bg=(0xFB, 0xF4, 0xF2), cover=(0xE2, 0xD2, 0xF4)), 'night': dict(bg=(0x1E, 0x19, 0x28), cover=(0x43, 0x34, 0x5A)),
          'moonlit': dict(bg=(0x13, 0x1A, 0x33), cover=(0x3B, 0x34, 0x66))}
RUN = [t.split(':') for t in os.environ.get('THEMES', 'blush:b,night:n').split(',')]   # e.g. THEMES=moonlit:m


def run(*a):
    subprocess.run(a, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)


def words(pdf, page):
    xml = subprocess.run(['pdftotext', '-bbox', '-f', str(page), '-l', str(page), pdf, '-'], capture_output=True, text=True).stdout
    return [(html.unescape(t), float(a), float(b), float(c), float(d)) for a, b, c, d, t in
            re.findall(r'<word xMin="([\d.]+)" yMin="([\d.]+)" xMax="([\d.]+)" yMax="([\d.]+)">([^<]*)</word>', xml)]


def near(c, ref, tol=10):
    return all(abs(a - b) <= tol for a, b in zip(c, ref))


def cover_box(im, x0, y0, x1, y1, col):
    """The pastel cell around a marker: flood-fill from a pastel pixel next to the marker."""
    seeds = [(int(x0) - 3, int((y0 + y1) / 2)), (int(x1) + 3, int((y0 + y1) / 2)), (int((x0 + x1) / 2), int(y0) - 3),
             (int((x0 + x1) / 2), int(y1) + 3), (int(x0) - 8, int(y0) - 8)]
    for sx, sy in seeds:
        if 0 <= sx < im.width and 0 <= sy < im.height and near(im.getpixel((sx, sy)), col):
            tmp = im.copy()
            ImageDraw.floodfill(tmp, (sx, sy), (1, 2, 3), thresh=12)
            diff = ImageChops.difference(tmp, Image.new('RGB', tmp.size, (1, 2, 3))).convert('L').point(lambda v: 255 if v == 0 else 0)
            return diff.getbbox()
    return None


def paste_cover(im, box, cov, bg):
    x0, y0, x1, y1 = box
    bg = im.getpixel((max(0, x0 - 3), (y0 + y1) // 2))      # the colour around the cell (page or shelf wall)
    ImageDraw.Draw(im).rectangle([x0, y0, x1 - 1, y1 - 1], fill=bg)
    w, h = x1 - x0, y1 - y0
    s = min(w / cov.width, h / cov.height)
    cw, ch = max(1, int(cov.width * s)), max(1, int(cov.height * s))
    c = cov.resize((cw, ch), Image.LANCZOS)
    px, py = x0 + (w - cw) // 2, y0 + (h - ch) // 2
    # soft shadow, so the covers sit on the page
    sh = Image.new('L', (cw + 16, ch + 16), 0)
    ImageDraw.Draw(sh).rectangle([8, 10, cw + 8, ch + 8], fill=70)
    sh = sh.filter(ImageFilter.GaussianBlur(5))
    im.paste(Image.new('RGB', sh.size, (40, 20, 30)), (px - 8, py - 6), sh)
    im.paste(c, (px, py))


def main():
    os.makedirs(OUT, exist_ok=True)
    tmp = os.path.join(OUT, 'tmp')
    os.makedirs(tmp, exist_ok=True)
    covers = {}
    for f in glob.glob(os.path.join(os.environ.get('COVERS', os.path.join(HERE, 'covers')), '*.[pj][np]g')):
        covers[int(os.path.basename(f)[:2]) + 1] = Image.open(f).convert('RGB')
    meta = {}
    for theme, tag in RUN:
        T = THEMES[theme]
        tabs = TABS[:9] + [('goals', 'Monthly'), ('mood', 'Monthly')] + TABS[9:] if theme == 'moonlit' else TABS
        x = os.path.join(tmp, tag + '.xlsx')
        run('python3', os.path.join(HERE, 'build_tracker.py'), '--theme', theme, '--today', '2027-10-20', '--shots', '--out', x)
        r = subprocess.run(['python3', RECALC, x, '300'], capture_output=True, text=True).stdout
        if '"total_errors": 0' not in r:
            sys.exit('recalc failed: ' + r)
        run('soffice', '--headless', '--convert-to', 'pdf', '--outdir', tmp, x)
        pdf = os.path.join(tmp, tag + '.pdf')
        n = int(re.search(r'Pages:\s+(\d+)', subprocess.run(['pdfinfo', pdf], capture_output=True, text=True).stdout).group(1))
        if n != len(tabs):
            sys.exit(f'expected {len(tabs)} pages, got {n}')
        for p, (name, first) in enumerate(tabs, start=1):
            ws_ = words(pdf, p)
            if not any(w[0].startswith(first) for w in (ws_[:40] if name != "shelves" else ws_)):
                sys.exit(f'page map is off: {name} p{p} starts "{ws_[0][0] if ws_ else ""}"')
            base = os.path.join(tmp, f'{tag}-{p}')
            run('pdftoppm', '-f', str(p), '-l', str(p), '-r', str(DPI), '-png', '-singlefile', pdf, base)
            im = Image.open(base + '.png').convert('RGB')
            done = 0
            marks = []   # pdftotext may split "⟦12⟧" into 3 words
            for i, (t, a, b, c, d) in enumerate(ws_):
                m = re.search(r'⟦(\d+)⟧', t)
                if m:
                    marks.append((int(m.group(1)), a, b, c, d))
                elif t == '⟦' and i + 2 < len(ws_) and ws_[i + 1][0].isdigit() and ws_[i + 2][0] == '⟧':
                    marks.append((int(ws_[i + 1][0]), a, min(b, ws_[i + 2][2]), ws_[i + 2][3], max(d, ws_[i + 2][4])))
            clean = im.copy()   # find every box on the untouched page first, then paste
            boxes = [(pos, cover_box(clean, a * K, b * K, c * K, d * K, T['cover'])) for pos, a, b, c, d in marks]
            for pos, box in boxes:
                if box and pos in covers:
                    paste_cover(im, box, covers[pos], T['bg'])
                    done += 1
                elif os.environ.get('DEBUG'):
                    print('    miss', name, pos, box, pos in covers)
            bb = ImageChops.difference(im, Image.new('RGB', im.size, 'white')).point(lambda v: 255 if v > 8 else 0).getbbox()
            im = im.crop(bb)
            fn = f'{tag}-{name}.png'
            im.save(os.path.join(OUT, fn), optimize=True)
            wl = [[t, round(a * K - bb[0]), round(b * K - bb[1]), round((c - a) * K), round((d - b) * K)] for t, a, b, c, d in ws_ if '⟦' not in t and '⟧' not in t]
            meta[f'{tag}-{name}'] = {'file': fn, 'w': im.width, 'h': im.height, 'words': wl}
            print(' ', fn, im.width, 'x', im.height, f'{done} covers')
    old = os.path.join(OUT, 'shots.json')
    if os.path.exists(old):
        meta = {**json.load(open(old)), **meta}
    with open(os.path.join(OUT, 'shots.json'), 'w') as f:
        json.dump(meta, f)
    for f in os.listdir(tmp):
        os.remove(os.path.join(tmp, f))
    os.rmdir(tmp)
    print('shots written to', OUT)


if __name__ == '__main__':
    main()
