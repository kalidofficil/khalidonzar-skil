"""Keyword-named copies of the listing photos with title, description, keywords and alt text written
into the file (XMP + IPTC + EXIF) for Google Images, Pinterest and any site that keeps metadata.
  python3 seo_images.py  ->  listing-photos-seo/<keyword-name>.jpg + ALT-TEXT.md
Note: Etsy re-saves uploaded photos, so it may drop this metadata. The alt text you type into Etsy's
own "alt text" box for each photo is what Etsy shows to search engines."""
import os, shutil, subprocess

HERE = os.path.dirname(os.path.abspath(__file__))
SRC, OUT = os.path.join(HERE, 'listing-photos'), os.path.join(HERE, 'listing-photos-seo')
os.makedirs(OUT, exist_ok=True)
SHOP = 'QuietWinsMoney'
BASE_KW = ['2027 digital planner', '2027 planner', 'digital planner', 'vision board', 'goal planner', 'life planner', 'planner web app', 'new year planner', 'QuietWins']

PHOTOS = [
    ('01-cover', '2027-digital-planner-vision-board-goal-planner-web-app',
     '2027 Digital Planner web app with vision board and goal planner',
     '2027 digital planner web app on a laptop and phone, showing a photo vision board, dreams list and today\'s 3 small steps.'),
    ('02-vision-board', '2027-digital-vision-board-planner-with-your-own-photos',
     'Digital vision board in a 2027 planner',
     '2027 digital vision board planner on a laptop: a photo collage board, word of the year, dreams list with progress bars.'),
    ('03-dreams-to-steps', '2027-goal-planner-milestones-and-small-steps',
     '2027 goal planner: dreams into milestones and small steps',
     'Goal planner page with a progress counter, weekdays to work on it, monthly milestones and steps with minutes.'),
    ('04-today', 'daily-planner-3-small-steps-a-day-2027',
     'Daily planner page: 3 small steps a day',
     'Today page of the 2027 digital planner with 3 steps picked from your goals, a brain dump and a mood check.'),
    ('05-year', '2027-year-planner-habit-streak-tracker',
     '2027 year planner with habit streaks',
     'Year view: milestones by month, a dot for each day you showed up, longest streak and hours put in.'),
    ('06-colours', '2027-digital-planner-5-colour-themes-dark-mode',
     '2027 digital planner in 5 colour themes',
     'The same 2027 vision planner in Blush, Rose, Sage, Berry and Plum Night dark mode.'),
    ('07-phone', '2027-planner-app-for-phone-ipad-and-laptop',
     '2027 planner that works on phone, iPad and laptop',
     'Three phones showing the 2027 vision planner web app: vision board, today and a goal page.'),
    ('08-how-it-works', 'digital-planner-web-app-how-it-works-instant-download',
     'How the 2027 digital planner web app works',
     'Download the START HERE PDF, open the planner link or offline file, then add your own dreams and photos.'),
]

rows = []
for i, (src, slug, title, alt) in enumerate(PHOTOS, 1):
    a = os.path.join(SRC, src + '.jpg')
    if not os.path.exists(a):
        continue
    b = os.path.join(OUT, f'{slug}-{i:02d}.jpg')
    shutil.copyfile(a, b)
    kw = list(dict.fromkeys([w for w in slug.replace('-', ' ').split(' ') if False] + BASE_KW))
    args = ['exiftool', '-overwrite_original', '-q', '-codedcharacterset=utf8',
            f'-XMP-dc:Title={title}', f'-XMP-dc:Description={alt}', f'-IPTC:ObjectName={title[:64]}', f'-IPTC:Caption-Abstract={alt}',
            f'-EXIF:ImageDescription={alt}', f'-XMP-iptcCore:AltTextAccessibility={alt}', f'-XMP-dc:Creator={SHOP}', f'-IPTC:By-line={SHOP}',
            f'-XMP-dc:Rights=© {SHOP}', f'-EXIF:Artist={SHOP}', f'-EXIF:Copyright=© {SHOP}']
    for k in kw:
        args += [f'-XMP-dc:Subject={k}', f'-IPTC:Keywords={k}']
    subprocess.run(args + [b], check=True)
    rows.append((i, os.path.basename(b), alt))

with open(os.path.join(OUT, 'ALT-TEXT.md'), 'w') as f:
    f.write('# Alt text for each Etsy photo\n\nEtsy > listing > Photos > click a photo > "Add alt text". Paste the line for that photo (max 250 characters).\n\n')
    for i, name, alt in rows:
        f.write(f'{i}. `{name}`\n   {alt}\n\n')
print(len(rows), 'photos tagged')
