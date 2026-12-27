"""Puts the new photos, videos and words of one of the four listings into one ZIP, in the order of the Etsy page.
   python3 pack.py <debt|books|adhdapp|adhdplan> <out-dir>
Everything comes from <product>/LISTING-3D.md (alt text, AI line, videos). It stops with a list of what is missing, so a half-finished listing is never packed."""
import os, re, sys, zipfile
KEY, OUT = sys.argv[1:3]; ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
N, DIR, NAME, OLD = {'debt': (1, 'debt-payoff-spreadsheet', 'Debt Payoff Spreadsheet', 'Designed, planned and tested by us, built with the help of AI tools.'),
                     'books': (2, 'book-tracker', 'Book Tracker Spreadsheet (Cozy Library)', 'This tracker was built with the help of AI tools. I planned it, styled it and tested every tab myself.'),
                     'adhdapp': (3, 'adhd-budget-app', 'ADHD Budget Planner App', 'Made with the help of AI tools, then tested by me.'),
                     'adhdplan': (4, 'adhd-digital-planner-2027', '2027 ADHD Digital Planner', 'Designed by QuietWinsMoney. Some writing and layout help came from AI tools; every page was checked by hand.')}[KEY]
D = os.path.join(ROOT, DIR); md = open(f'{D}/LISTING-3D.md').read(); Z_ = f'{N}-' + re.sub(r'[^A-Za-z0-9]+', '-', NAME).strip('-')
def part(h): a = md.index(f'\n## {h}\n') + len(h) + 5; b = md.find('\n## ', a); return md[a:b if b > 0 else None].strip()
alts = re.findall(r'^\d+\. `([^`]+\.jpg)`: (.+)$', part('Photos'), re.M); second, second_alt = re.search(r'`([^`]+)`: (.+)', part('Second thumbnail')).groups(); vids = re.findall(r'-> `([^`]+)`', part('Videos')); ai = part('AI line')
bad = [f for f, a in alts + [(second, second_alt)] if len(a) > 250]; assert len(alts) == 20 and len(vids) == 2 and not bad, (len(alts), vids, bad)
files = [(f'{D}/listing-photos-3d/{f}', f'1-PHOTOS/{f}') for f, _ in alts] + [(f'{D}/listing-video-3d/{v}', f'2-VIDEOS/{v}') for v in vids] + [(f'{D}/listing-photos-3d/{second}', f'4-SECOND-THUMBNAIL-FOR-LATER/{second}')]
miss = [b for a, b in files if not os.path.exists(a)]
if miss: sys.exit('NOT READY, missing:\n' + '\n'.join(miss))
start = f'''{NAME}: kifach tbeddel l'listing f Etsy

1. Etsy > Shop Manager > Listings > 7ell l'listing.
2. PHOTOS: mse7 l'9dam w uploadi "1-PHOTOS" b tartib 01 -> 20. 01 hiya l'thumbnail.
3. VIDEOS: mse7 l'9dam w uploadi joj mn "2-VIDEOS". Li fiha "-1-" hiya lewla.
4. ALT TEXT: 7ell "3-WORDS/alt-text.txt". Koula photo 3ndha l'jomla dyalha. Ila Etsy 3emmer alt text b wa7do, beddlo b hado.
5. DESCRIPTION: beddel ghir l'jomla dyal AI (jat l'te7t f l'description).
   L'9dima kan fiha: "{OLD}"
   L'jdida: "{ai}"
6. Title, tags w price: khellihom kima homa.
7. Publish.

"4-SECOND-THUMBNAIL-FOR-LATER": version tanya dyal l'thumbnail. Khelliha l test mn b3d (2 semaines 3la l'a9al bin koula test).
'''
os.makedirs(OUT, exist_ok=True); z = f'{OUT}/{Z_}.zip'
with zipfile.ZipFile(z, 'w', zipfile.ZIP_STORED) as Z:
    w = lambda n, s: Z.writestr(f'{Z_}/{n}', s); w('0-START-HERE.txt', start)
    for a, b in files: Z.write(a, f'{Z_}/{b}')
    w('3-WORDS/ai-line.txt', ai + '\n'); w('3-WORDS/alt-text.txt', '\n\n'.join(f'{f}\n{a}' for f, a in alts + [(second, second_alt)]) + '\n')
print(z, f'{os.path.getsize(z) / 1e6:.1f} MB', len(alts), 'photos', len(vids), 'videos')
