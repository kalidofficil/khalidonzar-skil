#!/usr/bin/env python3
"""Writes listing/ETSY-TEXT.txt and the tables in LISTING.md. The numbers are counted from the kit, not typed.  python3 listing-text.py <pages>"""
import json, os, re, sys
H = os.path.dirname(os.path.abspath(__file__)); PAGES = int(sys.argv[1])
ST = json.load(open(H + '/stickers/list.json')); PH = len(ST); g = lambda k: sum(s['group'] == k for s in ST); TH = len({s['theme'] for s in ST if s['group'] == 'theme'})
designs = 126; DR = designs * 3; ALL = PH + DR; W = 420 + 96 + 130 + 864; W2 = 420 + 864; TOT = 216 + W + ALL
ALT_B = f'Black girl vision board kit 2027: Black woman in a headwrap claps in front of her finished vision board, with stickers like a graduation cap, afro pick, passport and gold key, {TOT:,} words, stickers and pictures'
FILES = ['1-start-here-words-stickers.pdf', '2-rooms-january-to-june.pdf', '3-rooms-july-to-december.pdf', '4-boards-keys-letters.pdf', 'extras.zip']
TITLE = f'Black Girl Vision Board Kit 2027, Vision Board Pictures for Black Women, {ALL} Stickers, {W:,} Words & Affirmations, Vision Board Printables'
TAGS = 'black girl vision, black vision board, vision board kit, vision board images, vision board photos, vision board book, 2027 vision board, digital vision board, vision board party, vision board invite, vision board bundle, vision board cutouts, affirmation cards'
DESC = f"""Black girl vision board kit 2027, ready to print: 216 vision board pictures, {ALL} stickers and {W:,} words and affirmations, made for Black women.

Cut out what you love and build your own board, or print one of the 3 finished boards and hang it up tonight. {TOT:,} pieces in all, and you can download them right after you buy.

Think of 2027 as a house with twelve rooms. Every month opens one: money, love, health, home, family, beauty, travel, friendship, career, business, faith and rest.

WHAT IS INSIDE ({PAGES} printable pages, PDF)
• 216 vision board pictures: 18 for every part of life, from full page to small details
• 3 finished boards, 6 sheets each, 21.9 x 20 in when taped together
• {W:,} words and affirmations: {W2:,} words and phrases, 96 "Already true" lines written as if it is December 2027, and 130 affirmation cards
• The Word Book: 24 themes with 36 pieces each, like Wealth & Money, Natural Hair, Mama, Sisterhood, Soft Life and Faith
• {ALL} vision board stickers: {PH} photo and gold stickers ({TH} themes with 12 each, {g('women')} women and families from our pictures, {g('rooms')} things from the rooms, 12 gold keys, 2027 and gold words) and {designs} drawn designs in 3 colors ({DR})
• 12 paper keys with a date tag: when a dream really happens, hang its key on your board
• 12 month pages: one question, four small steps, three habits
• 5 goal pages, a floor plan of your year and 3 board layouts
• 112 letters and numbers, 16 strips of paper tape
• 8 vision checks, 8 boarding passes, 4 frames for your own photos
• Every picture again in planner size
• Party pack: 2 invitations, hosting plan, 16 talk cards, 8 bingo cards
Extras: all {ALL} stickers as PNG files with a clear background, ink-saver version of the words and cards, 12 phone wallpapers

THREE WAYS TO USE IT
Tonight (30 minutes): print one finished board, tape the six sheets, hang it up.
This weekend (2 hours): pick three rooms and build your own board.
All year: one room, one month page and one key at a time.

BLACK GIRL VISION BOARD PICTURES
24 different women from their twenties to seventy, in many shades, sizes and hairstyles: locs, braids, afros, sleek bobs, short cuts, headscarves. Around them is the life you are building: a front door, house keys, a graduation cap, a cake with candles. No brand logos and no swear words.

PAPER OR DIGITAL VISION BOARD
Paper: print the sticker pages on sticker paper or plain paper and cut around the white border.
Digital: drop the PNG stickers into a note or design app that can open pictures and build your board on your iPad. The 216 pictures are on the PDF pages, not in separate picture files.

VISION BOARD PARTY
Hand out the invitations, follow the two-hour plan for 4 to 10 people and play the bingo. You may print pages for the guests at your own party.

PRINTING
One page size that fits both US Letter and A4. Print at 100% (actual size). Photo paper or thick matte paper looks best, plain paper works too. A finished board fits on a 22 x 28 in poster board. No printer? A copy shop can print it from your phone.

HOW YOU GET IT
Instant download from Etsy: 4 PDF files and 1 ZIP. Nothing is shipped. On a phone, open Etsy in your browser to download.

GOOD TO KNOW
For personal use. You may print as often as you like for yourself, but please do not share or sell the files or the pictures.
Designed by The QuietWins Studio with the help of AI tools for design and production. The people and scenes in the pictures were made with AI image tools; they are not real people. The photo stickers were made with AI image tools too. The photos and the video of this listing are AI-made scenes and 3D renders, and every page, sticker and board you see in them is the real one from the kit. The handwriting is only an example.

Something not right with a file? Send us a message and we will fix it."""
P = [('01-thumbnail', 'Thumbnail: her laughing face in front of a wall of real pictures and words', 'A big face and a big title are what you can still read at the size of a stamp', 'Black girl vision board kit 2027: laughing Black woman with a big afro in front of a wall of vision board pictures and words like Debt Free and This is my year'),
 ('02-on-your-wall', '"On your wall tonight": the finished board, framed, in a sunny room', 'She sees her own home, not a file', 'Finished 2027 vision board with pictures of Black women, framed on a living room wall next to a woman watering her plant'),
 ('03-everything-inside', '"Everything inside": all parts on a table with their numbers', 'The one photo that answers "what do I get?"', f'What is inside the black girl vision board kit: 216 pictures, {W2:,} words and phrases, 96 lines, 130 affirmation cards, 3 finished boards, 12 keys, {ALL} stickers, letters and a party pack'),
 ('04-all-216-pictures', 'All 216 pictures at once', 'Honest: nothing hidden', 'Black girl vision board pictures, all 216 on one page, one row for each month from January to December 2027'),
 ('05-words-by-theme', f'NEW: {W:,} words and affirmations, with all 24 themes of the Word Book', 'The biggest number of the kit and real, readable pieces of every theme', f'{W:,} vision board words and affirmations for Black women, Word Book with 24 themes: money, home, career, love, mama, natural hair, travel, soft life, faith and more'),
 ('06-stickers', f'NEW: {ALL} stickers, a table full of the real ones', 'Shows what they feel like: photo stickers with a white border', f'{ALL} vision board stickers for 2027: Black women, burgundy door, gold keys, cash, wedding cake, afro pick, graduation cap and flowers, printable and PNG'),
 ('07-stickers-by-theme', f'NEW: the photo stickers by theme', 'She looks for her own dream and finds it', 'Vision board stickers by theme: money, love, strong body, home, food and family, beauty, natural hair, travel, sisterhood, career, business, faith, rest, hobbies, flowers, women'),
 ('08-rooms-jan-to-mar', 'January to March, big', 'Buyers want to see the faces', 'Vision board pictures of Black women and couples for money and wealth, love, and health and strength'),
 ('09-rooms-apr-to-jun', 'April to June, big', 'Same', 'Vision board pictures for a first home, Black family and motherhood, natural hair and beauty'),
 ('10-rooms-jul-to-sep', 'July to September, big', 'Same', 'Vision board pictures for travel and adventure, sisterhood, career and learning, with Black women of all ages'),
 ('11-rooms-oct-to-dec', 'October to December, big', 'Same', 'Vision board pictures for running her own business, faith and purpose, rest and soft life, with Black women of all ages'),
 ('12-three-boards', '"Three boards, already finished"', 'For everyone who has no time to cut', 'Three ready made 2027 vision boards for Black women, Paid and Keyed, Soft and Loved, The Whole House, six sheets each to print'),
 ('13-cut-what-you-love', '"Cut out what you love": a woman with scissors', 'Shows the kit in use', 'Woman cutting out a printed vision board picture of a burgundy front door, more photo cutouts and words on the table'),
 ('14-words', '"Words that sound like her"', 'Our voice; makes her smile', 'Printable vision board words and quotes in burgundy, blush and caramel: Debt Free, Loved Out Loud, Homeowner, Black Love, Six Figures'),
 ('15-hang-the-key', '"When it happens, hang the key"', 'Our own idea, the reason to come back all year', 'Three paper key cards on gold ribbons, filled in with the date a goal came true, next to a smiling woman who claps'),
 ('16-big-enough', 'Real print sizes side by side', 'Small, blurry cutouts are the worry with cheap kits', 'Vision board photo sizes in inches: 7.3 x 9.4, 7.3 x 4.6, 3.6 x 4.7 and 3.6 x 2.4, printable pictures of Black women'),
 ('17-little-extras', '"And all the little things"', 'Letters, checks and passes are fun to find', 'Vision board letters that spell my year, boarding passes, vision checks, a party invitation and drawn stickers in burgundy and caramel'),
 ('18-month-pages', '"A page for every month": January filled in by hand', 'Reason to use it after January', 'January goal page filled in by hand next to the floor plan of the year, 2027 vision board planner printable'),
 ('19-party', '"Bring your girls"', 'Vision Board Day is January 9', 'Two Black women with vision board talk cards at a kitchen table, printable vision board party invitations and bingo'),
 ('20-how-it-works', '"Download, print, hang"', 'Honest: digital, sizes, AI', 'How the printable vision board kit works: download five files, print on US Letter or A4, cut and tape, hang it')]
assert len(TITLE) <= 140 and all(len(t.strip()) <= 20 for t in TAGS.split(',')) and len(TAGS.split(',')) == 13 and len(P) == 20 and all(len(p[3]) <= 250 for p in P) and len(ALT_B) <= 250
nl = '\n'
open(H + '/listing/ETSY-TEXT.txt', 'w').write(f"""BLACK GIRL VISION BOARD KIT 2027: COPY AND PASTE

1) TITLE
{TITLE}

2) TAGS (paste this line, Etsy splits it at the commas)
{TAGS}

3) PRICE
8.90 USD, quantity 999

4) TYPE AND CATEGORY
Category: Art & Collectibles > Prints > Digital Prints
Primary color: red (burgundy). Secondary color: pink. Holiday: New Year's, if Etsy shows the field.
Digital files, made by us. Upload the 5 files: {', '.join(FILES)}

5) DESCRIPTION
{DESC}

6) ALT TEXT, in the order of the photos
{nl.join(f'{i + 1:02d}. {p[3]}' for i, p in enumerate(P))}
For the second thumbnail (B-she-claps.jpg): {ALT_B}

7) VIDEO
Upload video-1-the-wall.mp4 (one video per listing). Keep video-2-how-it-works.mp4 for a later test, Pinterest and Instagram.
""")
m = open(H + '/LISTING.md').read()
a, b = m.index('```text\n') + 8, m.index('\n```', m.index('```text\n')); m = m[:a] + DESC + m[b:]
a, b = m.index('| # | Photo | Why | Alt text |'), m.index('\n\n', m.index('| # | Photo | Why | Alt text |')); m = m[:a] + '| # | Photo | Why | Alt text |\n|---|---|---|---|\n' + nl.join(f'| {i + 1} | {p[1]} | {p[2]} | {p[3]} |' for i, p in enumerate(P)) + m[b:]
a, b = m.index('1. `1-start-here'), m.index('\n\n## Description'); m = m[:a] + nl.join(f'{i + 1}. `{f}`' for i, f in enumerate(FILES)) + f': all {ALL} stickers as PNG, ink-saver words and cards, 12 phone wallpapers' + m[b:]
open(H + '/LISTING.md', 'w').write(m); print(ALL, 'stickers', PH, 'photo', W, 'words', len(DESC), 'characters')
