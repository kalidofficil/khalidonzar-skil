# The 5 files the buyer gets (Etsy: at most 5 files, 20 MB each).   python3 make_bundle.py <build folder> <out folder>
# Before this, build the PDFs into the build folder (they carry the bundle's last page):
#   cd ../digital-reading-journal && BUNDLE=<build>/journal node build.mjs      (8 colors)
#   cd ../book-review-journal     && BUNDLE=<build>/pr      node build.mjs      (10 PDFs)
#   node make_guide.mjs <build>/0-START-HERE-Reading-Bundle-Guide.pdf
import glob, os, shutil, sys, zipfile
B, OUT = sys.argv[1:3]; R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); os.makedirs(OUT, exist_ok=True)
J = lambda *n: [f'{B}/journal/QuietWins-Reading-Journal-{x}.pdf' for x in n]
Z = {'1-TYPE-IT-Book-Trackers-Excel': sorted(glob.glob(R + '/book-tracker/buyer/*.xlsx')) + sorted(glob.glob(R + '/book-tracker-dark-premium/buyer/*.xlsx')),
     '2-WRITE-IT-Digital-Journal-Light': J('Blush', 'Rose', 'Berry', 'Plum'), '3-WRITE-IT-Digital-Journal-Dark': J('Plum-Night', 'Midnight-Ink', 'Forest-Night', 'Espresso'),
     '4-PRINT-IT-Book-Review-Journal': sorted(glob.glob(B + '/pr/*.pdf'))}
WANT = [6, 4, 4, 10]
for (n, fs), w in zip(Z.items(), WANT):
    assert len(fs) == w, (n, len(fs))
    with zipfile.ZipFile(f'{OUT}/{n}.zip', 'w', zipfile.ZIP_DEFLATED, compresslevel=9) as z:
        for f in fs: z.write(f, f'{n[2:]}/' + ('Luxury-Edition/' if 'Luxury' in f else '') + os.path.basename(f))
    assert zipfile.ZipFile(f'{OUT}/{n}.zip').testzip() is None
shutil.copy(B + '/0-START-HERE-Reading-Bundle-Guide.pdf', OUT + '/0-START-HERE-Reading-Bundle-Guide.pdf')
for f in sorted(os.listdir(OUT)):
    mb = os.path.getsize(f'{OUT}/{f}') / 1048576; print(f'{f:46s}{mb:6.1f} MB', '' if mb < 20 else '  !! over 20 MB'); assert mb < 20
assert len(os.listdir(OUT)) == 5
