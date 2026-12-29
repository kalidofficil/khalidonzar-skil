# Two ZIPs for the shop owner: everything for the listing page, and the 2 files the buyer gets.   python3 pack_listing.py <out folder>   (after pack.mjs, finish.py moon and the films)
import os, re, sys, zipfile
OUT = sys.argv[1]; D = os.path.dirname(os.path.abspath(__file__)); BUY = D + '/release'; md = open(D + '/LISTING.md').read(); desc = open(D + '/description.txt').read(); os.makedirs(OUT, exist_ok=True)
alts = re.findall(r'^\d+\. `([^`]+\.jpg)`: (.+)$', md, re.M); spare = re.findall(r'^- `(01[b-z][^`]+)`: (.+)$', md, re.M); title = md.split('## Title')[1].split('\n')[2]; tags = md.split('Copy and paste:\n\n')[1].split('\n')[0]; T = tags.split(', ')
assert len(alts) == 20 and len(T) == 13 == len(set(T)) and max(map(len, T)) <= 20 and len(title) <= 140 and max(len(a) for _, a in alts + spare) <= 250 and 'quietwins-moonlit-library.netlify' not in md + desc
V = ['1-look-inside-the-app.mp4', '2-add-read-and-rate.mp4', '3-shelves-fill-up.mp4', '4-phone-add-read-rate.mp4']; B = ['0-START-HERE-Moonlit-Library.pdf', 'Moonlit-Library-Offline.zip']
files = [(f'{D}/listing-photos-3d/{f}', f'1-PHOTOS/{f}') for f, _ in alts] + [(f'{D}/listing-video/{V[0]}', f'2-VIDEO/{V[0]}'), *[(f'{D}/listing-video/{v}', f'5-OTHER-VIDEOS/{v}') for v in V[1:]]] + [(f'{D}/listing-photos-3d/{f}', f'4-OTHER-THUMBNAILS-FOR-LATER/{f}') for f, _ in spare]; miss = [a for a, _ in files if not os.path.exists(a)]
if miss: sys.exit('NOT READY, missing:\n' + '\n'.join(miss))
start = f'''MOONLIT LIBRARY APP: kifach t-lister l'produit f Etsy (listing JDIDA)

Khassek 2 ZIP: had wa7ed (LISTING) w l'akhor (BUYER-FILES).

1. Etsy > Shop Manager > Listings. Ashel tari9a: 3la l'listing dyal "Book Tracker" dir Copy (category w l'ba9i kay-b9aw s7a7).
   Mn b3d Copy, mse7 mn l'listing l'jdida: ga3 t'tsawr, l'video, w l'digital files l'9dam.
2. PHOTOS: uploadi "1-PHOTOS" b tartib 01 -> 20. 01 hiya l'thumbnail.
3. VIDEO: uploadi "2-VIDEO/{V[0]}" (Etsy kat-9bel video wa7da f kol listing).
4. TITLE: copy men "3-WORDS/title.txt".
5. DESCRIPTION: copy kolha men "3-WORDS/description.txt". Khelli l'jomla dyal AI.
6. PRICE: 14.99 USD. Quantity: 999.
7. DIGITAL FILES: 7ell ZIP "BUYER-FILES" 3ndek, w uploadi l'2 files li fih:
   {B[0]}
   {B[1]}   (MOHIM: uploadih ZIP kima howa, ma-t7ellouch)
8. TAGS: copy men "3-WORDS/tags.txt" (13).
9. ALT TEXT: kol tswira 3ndha jomla f "3-WORDS/alt-text.txt".
10. "How it's made": I did / With the help of AI tools, b7al l'listings l'khrin.
11. Preview, w men be3d Publish.

MOHIM: l'link dyal l'buyer kayn f page 1 dyal START-HERE. 3emrek ma t-7et had l'page f tswira wla f video.
L'link dyal l'demo (quietwins-moonlit-demo.netlify.app) momkin i-ban, rah f l'description.

"4-OTHER-THUMBNAILS-FOR-LATER": khellihom l test mn b3d. Bda b 01 (navy). Ila kan views w clicks qlal mn b3d 2 semaines, beddel ghir tswira 01 b "01b" (plum).
"5-OTHER-VIDEOS": video 2 momkin t-jerrebha f blast video 1 mn b3d. 3 w 4 l Pinterest.
'''
R1, R2 = 'Moonlit-Library-App-1-LISTING', 'Moonlit-Library-App-2-BUYER-FILES'; z, y = f'{OUT}/{R1}.zip', f'{OUT}/{R2}.zip'
with zipfile.ZipFile(z, 'w', zipfile.ZIP_STORED) as Z:
    w = lambda n, s: Z.writestr(f'{R1}/{n}', s); w('0-START-HERE.txt', start); [Z.write(a, f'{R1}/{b}') for a, b in files]
    w('3-WORDS/title.txt', title + '\n'); w('3-WORDS/tags.txt', tags + '\n'); w('3-WORDS/description.txt', desc); w('3-WORDS/alt-text.txt', '\n\n'.join(f'{f}\n{a}' for f, a in alts + spare) + '\n')
assert all(os.path.getsize(f'{BUY}/{f}') < 20 * 2 ** 20 for f in B)
with zipfile.ZipFile(y, 'w', zipfile.ZIP_STORED) as Z: [Z.write(f'{BUY}/{f}', f'{R2}/{f}') for f in B]
for f in (z, y): assert zipfile.ZipFile(f).testzip() is None; print(f, f'{os.path.getsize(f) / 1e6:.1f} MB', len(zipfile.ZipFile(f).namelist()), 'files')
