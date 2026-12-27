"""Puts one listing into one ZIP, in the order of the Etsy page: photos, videos, words.
   python3 pack_listing.py ultimate|vision|budget|app <out-dir>
It stops with a list of what is missing, so a half-finished listing is never packed."""
import os, re, sys, zipfile
HERE = os.path.dirname(os.path.abspath(__file__)); KEY, OUT = sys.argv[1:3]
L = {
  'ultimate': dict(zip='1-Ultimate-2027-Planner', dir='ultimate-planner-2027', photos='listing-photos-v4', second='01b-thumbnail-midnight.jpg', name='Ultimate 2027 Digital Planner',
                   videos=['ultimate-2027-v4-1-plan-your-day.mp4', 'ultimate-2027-v4-2-look-inside.mp4']),
  'vision': dict(zip='2-Vision-Planner-2027', dir='vision-planner-2027', photos='listing-photos-v2', second='01b-thumbnail-plum-night.jpg', name='2027 Vision Planner (web app)',
                 videos=['vision-2027-1-dream-to-steps.mp4', 'vision-2027-2-on-your-phone.mp4']),
  'budget': dict(zip='1-Budget-Spreadsheet-2027', dir='product-3', photos='listing-photos-v2', second='01b-thumbnail-night.jpg', name='Budget Spreadsheet 2027',
                 videos=['budget-2027-1-one-line.mp4', 'budget-2027-2-set-it-once.mp4']),
  'app': dict(zip='2-Money-Planner-App', dir='money-planner-app', photos='listing-photos-v6', second='01b-thumbnail-butter.jpg', name='Money Planner App',
              videos=['budget-planner-app-1-safe-to-spend.mp4', 'budget-planner-app-2-in-your-pocket.mp4']),
}[KEY]; FULL = KEY != 'ultimate'
D = os.path.join(HERE, L['dir']); md = open(f'{D}/LISTING.md').read()
def part(head): a = re.search(rf'^## {head}.*$', md, re.M).end(); b = md.find('\n## ', a); return md[a:b if b > 0 else None].strip()
alts = re.findall(r'^\d+\. `([^`]+\.jpg)`: (.+)$', part('Photos'), re.M)
title = next(x for x in part('Title').splitlines() if x.strip()).strip()
t = part('13 tags' if FULL else 'Tags')
tags = [x.strip() for x in t.splitlines()[0].split(',')] if FULL else re.findall(r'^\| \d+ \| ([^|]+?) \|', t, re.M)
desc = open(f'{D}/description.txt').read().strip() if FULL else '\n'.join(re.sub(r'^> ?', '', x) for x in part('Description').splitlines()).strip()
assert len(title) <= 140 and len(tags) == 13 and max(map(len, tags)) <= 20 and all(len(a) <= 500 for _, a in alts), (len(title), tags)
files = [(f'{D}/{L["photos"]}/{f}', f'1-PHOTOS/{f}') for f, _ in alts] + [(f'{D}/listing-video/{v}', f'2-VIDEOS/{v}') for v in L['videos']] + [(f'{D}/{L["photos"]}/{L["second"]}', f'4-SECOND-THUMBNAIL-FOR-LATER/{L["second"]}')]
miss = [a for _, a in files if not os.path.exists(_)]
if miss: sys.exit('NOT READY, missing:\n' + '\n'.join(miss))
ai = next(x for x in desc.splitlines() if 'help of AI tools' in x)
words = f'''5. DESCRIPTION: copy koulchi mn "3-WORDS/description.txt" w pasti f blast l'9dima. Fiha had l'jomla jdida 3la kifach tsawbat:

{ai}
''' if KEY in ('budget', 'app') else f'''5. DESCRIPTION: beddel ghir had l'jomla dyal AI (awla copy koulchi mn "3-WORDS/description.txt"):

{ai}
'''
start = f'''{L["name"]}: kifach tbeddel l'listing f Etsy

1. Etsy > Shop Manager > Listings > 7ell l'listing.
2. PHOTOS: mse7 l'9dam w uploadi "1-PHOTOS" b tartib 01 -> {len(alts):02d}. 01 hiya l'thumbnail.
3. VIDEOS: mse7 l'9dam w uploadi joj mn "2-VIDEOS". Li fiha "-1-" hiya lewla.
4. ALT TEXT: 7ell "3-WORDS/alt-text.txt". Koula photo 3ndha l'jomla dyalha. Etsy kay3emmer alt text b wa7do: beddlo b hado.
{words}
6. Title w tags: f "3-WORDS" ila bghiti t9aren. Ma khasshomch ytbeddlo ila homa nefshom.
7. Publish.

"4-SECOND-THUMBNAIL-FOR-LATER": version tanya dyal l'thumbnail. Khelliha l test mn b3d (2 semaines 3la l'a9al bin koula test).
'''
os.makedirs(OUT, exist_ok=True); z = f'{OUT}/{L["zip"]}.zip'
with zipfile.ZipFile(z, 'w', zipfile.ZIP_STORED) as Z:
    w = lambda n, s: Z.writestr(f'{L["zip"]}/{n}', s)
    w('0-START-HERE.txt', start)
    for a, b in files: Z.write(a, f'{L["zip"]}/{b}')
    w('3-WORDS/title.txt', title + '\n'); w('3-WORDS/tags.txt', ', '.join(tags) + '\n'); w('3-WORDS/description.txt', desc + '\n'); w('3-WORDS/alt-text.txt', '\n\n'.join(f'{f}\n{a}' for f, a in alts) + '\n')
print(z, f'{os.path.getsize(z) / 1e6:.1f} MB', len(alts), 'photos', len(L['videos']), 'videos')
