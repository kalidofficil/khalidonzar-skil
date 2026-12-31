#!/usr/bin/env python3
"""Titles, descriptions, keywords, alt texts, boards and dates of the 15 Moonlit Library app pins. python3 text.py [--check-files] -> PINS.md and START-HERE.html (checks lengths, dates, file names)."""
import datetime as D, importlib.util, os, sys
ME = os.path.dirname(os.path.abspath(__file__)); LINK = '[YOUR APP LINK]'
B = {'A': 'Reading Aesthetic & Cozy Nooks', 'J': 'Reading Journal Ideas', 'R': 'Books to Read & TBR'}
AI = ' Made with a little AI help, finished by us.'
# file: (when, board, 2nd board, main keyword, title, description, keywords, alt text)
P = {
'01-cozy-reading-nook-aesthetic': (1, 'A', 'J', 'reading aesthetic', 'Reading Aesthetic: The Cozy Reading Nook That Lives in My Phone',
  'Reading aesthetic for people who live in small apartments: a window seat, a giant moon, a candle and one very serious cat. We could not fit it in the living room, so we put it in an app. Moonlit Library keeps your books, reviews and quotes in a cozy little reading room.' + AI,
  'reading aesthetic, reading nook, cozy reading nook, book aesthetic, cozy reading, book tracker app', 'Cozy night reading nook with a big moon in an arched window, a black cat, a candle on books, string lights and a phone with a reading app.'),
'02-rainbow-bookshelf-aesthetic': (4, 'A', 'R', 'bookshelf aesthetic', 'Bookshelf Aesthetic: Rainbow Books, a Frog Prince and a Reading Ghost',
  'Bookshelf aesthetic in rainbow order, with a plant that never needs water. In our app every book you finish gets its own spine on the shelf, and little friends like the frog and the mushroom move in between them. The shelf only grows when you read. That is the whole trick.' + AI,
  'bookshelf aesthetic, book aesthetic, reading aesthetic, books, bookshelf, reading tracker', 'White bookcase with books in rainbow order and small figures between them: a ghost, a frog with a crown, a mushroom, plants and cats.'),
'03-my-2027-reading-journal': (3, 'J', 'A', 'reading journal', 'My 2027 Reading Journal: A Cozy Digital Reading Journal App',
  'Start your 2027 reading journal before the January books pile up. Ours is an app for phone, tablet and laptop: shelves, half star reviews, quotes with page numbers, a TBR jar, a wishlist and your year in numbers. One payment, no account, and it works offline.' + AI,
  'reading journal, digital reading journal, 2027 reading journal, book journal, reading aesthetic, book tracker app', 'Laptop on a stack of old books and a phone with a reading journal app, a black cat and candles in an old library at night.'),
'04-tbr-jar-what-to-read-next': (6, 'R', 'J', 'books to read', 'Books to Read Next? Let the TBR Jar Choose',
  'Forty books to read and you are still scrolling? Make a TBR jar. Paper version: write every title on a slip, fold it, shake, and no cheating. App version: tell it your mood, shake the jar and it picks tonight from your own list. In both versions the first pick counts.' + AI,
  'books to read, tbr jar, what to read next, tbr, reading journal, books', 'Big glass jar with a pink lid full of colorful paper slips labeled read me next, beside a phone showing the TBR jar in a reading app.'),
'05-42-classic-books-to-read': (2, 'R', 'A', 'books to read', '42 Classic Books to Read in 2027 (How Many Have You Finished?)',
  'Books to read in 2027: 42 classics, from Pride and Prejudice to Dracula. Save the list, color a circle for every one you know and tell us your number. New to classics? The Time Machine, Peter Pan and Jekyll and Hyde are short, so start there. The covers are our own, from the Moonlit Library app.' + AI,
  'books to read, classic books, books to read in 2027, books, book recommendations, reading list', 'Checklist with 42 colorful covers of classic books, including Treasure Island, Jane Eyre, Dracula, Emma and Anne of Green Gables.'),
'06-how-to-start-a-reading-journal': (5, 'J', 'A', 'reading journal', 'How to Start a Reading Journal in 5 Easy Steps (for Beginners)',
  'How to start a reading journal and still have one in March: begin with the book in your hand, write only three things, keep one quote, put your next reads in one place and look back once a month. Any notebook works. If you would rather tap than write, our Moonlit Library app keeps it for you.' + AI,
  'reading journal, how to start a reading journal, reading journal ideas, book journal, book review template, reading', 'How to start a reading journal in five numbered steps with small drawings of a mug, a frame, roses, a jar and a moon lamp.'),
'07-2027-reading-challenge-34-prompts': (7, 'J', 'R', 'reading challenge', '2027 Reading Challenge: 34 Prompts in 6 Constellations',
  'A 2027 reading challenge with 34 prompts and no pressure: a story with a garden, a one-word title, a book from your oldest pile, one weekend read. Every prompt is a star and every group makes a picture in the sky. Save it, or light the stars one by one inside our Moonlit Library app.' + AI,
  'reading challenge, 2027 reading challenge, reading challenge prompts, reading journal, books to read, booktok', '2027 reading challenge with 34 prompts in six star constellations: Night Cat, Teacup, Open Book, Secret Key, Lighthouse and Night Boat.'),
'08-book-rating-system': (8, 'J', 'R', 'book rating', 'My Honest Book Rating System (What 5 Stars Really Mean)',
  'Book rating for people who give everything four stars: five means it ruined your sleep, three means it was nice on a train, one means the cover was pretty. Write your own rules on page one of your reading journal, so your stars still make sense in December. Our app does half stars and spice too.' + AI,
  'book rating, book rating system, reading journal, book review template, booktok, book journal', 'Five shelves with 3D stars from five to one and a funny line for each: ruined my sleep, told three friends, nice on a train, to be polite.'),
'09-book-tracker-app-with-covers': (9, 'J', 'A', 'book tracker', 'Book Tracker App That Finds the Cover for You',
  'A book tracker where you type the title and the cover, the author and the pages fill themselves in. Covers come from the free Open Library, so you need internet for that part. After that your library opens offline. On this picture you see our own example covers. Your shelf will look like you.' + AI,
  'book tracker, book tracker app, reading tracker, digital reading journal, reading log, books', 'Phone with a book tracker app on pink, with colorful book covers flying out around it, such as Emma, Peter Pan and The Secret Garden.'),
'10-read-by-candlelight': (10, 'A', 'J', 'cozy reading', 'Cozy Reading Night: Light a Candle and Read for 25 Minutes',
  'A cozy reading night in three steps: light a candle, put on soft rain, read for 25 minutes. That is one chapter, sometimes two. In our app the candle burns down while you read and you can choose rain, a fireplace, waves or a night garden. Save this for the next evening you nearly pick the couch and the TV.' + AI,
  'cozy reading, reading aesthetic, cozy aesthetic, reading nook, reading, book tracker app', 'Purple night scene with a tall candle, old books and a phone with a candle reading timer in front of a moonlit window with string lights.'),
'11-which-reading-room-are-you': (11, 'A', 'J', 'reading aesthetic', 'Which Reading Aesthetic Are You? 6 Cozy Reading Rooms',
  'Which reading aesthetic is yours? Midnight for one more chapter, Forest cabin for dragons and tea, Plum velvet for romance, Deep sea for mysteries, Rose morning for happy endings, Linen and sage for quiet classics. All six rooms are in our Moonlit Library app. Tell us yours in the comments.' + AI,
  'reading aesthetic, book aesthetic, reading nook, bookish aesthetic, cozy reading, book tracker app', 'Six phones with the same reading app in six color themes: Midnight, Forest cabin, Plum velvet, Deep sea, Rose morning, Linen and sage.'),
'12-my-year-in-books': (13, 'J', 'A', 'reading tracker', 'My Year in Books: A Reading Tracker That Does the Counting',
  'My year in books: 26 finished, 8,208 pages, 55 hours of audiobooks and one very proud cat. The numbers are from our example library, and yours start with the first book you log. The reading tracker counts pages, stars, months and authors, so you only have to read.' + AI,
  'reading tracker, year in books, books, reading journal, reading goals, reading stats', 'Tall stack of 26 books in rainbow colors with a black cat on top, next to a phone that shows a year of reading in numbers and a chart.'),
'13-15-things-to-write-in-a-reading-journal': (12, 'J', 'A', 'reading journal', '15 Things to Write in a Reading Journal (Reading Journal Ideas)',
  'Staring at an empty reading journal? Here are 15 things to write: the first line, how spicy it got, the character you would invite for tea, the theory you got very wrong. Pick three per book, not all 15. Works in a notebook, in a document or in our Moonlit Library app.' + AI,
  'reading journal, reading journal ideas, book journal, reading journal prompts, book review template, reading', 'Fifteen colorful sticky notes with ideas for a reading journal, such as the first line, one quote and its page and the mood in one word.'),
'14-what-should-i-read-tonight': (14, 'R', 'A', 'book recommendations', 'Book Recommendations by Mood: What Should I Read Tonight?',
  'Book recommendations by mood, classics only. Want to swoon: Pride and Prejudice. Goosebumps: Dracula. Sweet revenge: The Count of Monte Cristo. A hug: Anne of Green Gables. All of them are old enough to be free online or at your library. The covers are our own, from the Moonlit Library app.' + AI,
  'book recommendations, books to read, classic books, what to read next, books, booktok', 'Nine classic book covers on red, each with a mood: to swoon, goosebumps, a case to solve, revenge, a hug, the sea, a good cry, nonsense.'),
'15-cozy-book-tracker-app': (15, 'J', 'A', 'book tracker app', 'Cozy Book Tracker App for Phone, Tablet and Laptop (Works Offline)',
  'A cozy book tracker app with 10 pages: your shelf, library, TBR jar, wishlist, series, quotes, calendar, a reading challenge and your year in numbers. One payment, no subscription and no account. Coming from Goodreads or StoryGraph? Bring your list with you as a CSV file.' + AI,
  'book tracker app, book tracker, reading tracker, digital reading journal, goodreads alternative, reading journal', 'Laptop, tablet and phone with a cozy book tracker app on pink shelves, with a plant and a small orange cat.'),
}
M = [('books', '38,788', '81,690', '05, 09, 12'), ('reading', '18,439', '58,660', '06, 10, 13'), ('reading aesthetic', '11,713', '45,650', '01, 10, 11'), ('reading journal', '1,365', '9,550', '03, 06, 13'), ('books to read', '3,208', '8,550', '04, 05, 14'), ('reading nook', '1,831', '6,030', '01, 11'), ('book aesthetic', '3,238', '4,440', '02, 11'), ('book recommendations', '2,602', '3,550', '14'), ('booktok', '889', '3,230', '07, 08'), ('bookshelf aesthetic', '973', '1,120', '02'), ('book rating', '257', '3,080 in December', '08'), ('cozy reading', '93', '1,110 in December', '10'), ('book tracker', '86', '1,010 in December', '09, 15')]
start = D.datetime(2027, 1, 1, 23, 30); when = lambda k: start + D.timedelta(hours=12 * (k - 1)) - D.timedelta(hours=4 * ((k - 1) % 2)); f = lambda d: f'{d:%a} {d:%b} {d.day}'; bad = []
if sorted(p[0] for p in P.values()) != list(range(1, 16)): bad.append('dates')
for n, (k, b1, b2, kw, t, d, ks, alt) in P.items():
    if len(t) > 100 or len(d) > 500 or len(alt) > 250: bad.append(f'{n}: {len(t)} {len(d)} {len(alt)}')
    if len(ks.split(', ')) != 6 or kw not in ks or kw.split()[-1] not in (t + d).lower(): bad.append(n + ' keywords')
    if any(x in t + d + alt for x in ('\u2014', 'netlify', 'hand drawn', 'Etsy')): bad.append(n + ' words')
    if '--check-files' in sys.argv and not os.path.exists(f'{ME}/{n}.jpg'): bad.append(n + ' missing')
if bad: sys.exit('\n'.join(bad))
BD = [(B['A'], 'Reading aesthetic, cozy reading nooks, bookshelf aesthetic and quiet evenings with a book, a candle and a cat.'), (B['R'], 'Books to read next: classic books, book recommendations by mood, TBR jar ideas and reading lists for 2027.')]
O = sorted(P.items(), key=lambda x: x[1][0]); L = []; a = L.append
a(f"""# 15 Pinterest pins for the Moonlit Library app

Pictures: `01-...jpg` to `15-...jpg`, 2000 x 3000 (2:3).

**Before you start:** the app must be live on Etsy. Everywhere you see `{LINK}`, paste the Etsy link of the **app** listing. Do not use the link of the Moonlit spreadsheet, and never the private app link from the buyer PDF. If the app goes live later, move all dates by the same number of days.

## Why these 15

- **Cozy pictures first** (01, 02, 10, 11). "reading aesthetic" was by far the biggest reading search we measured that fits, and it is a picture search.
- **Lists people save** (05, 06, 07, 08, 13, 14). They help even without the app, so people have a reason to keep them.
- **App pins** (03, 04, 09, 12, 15). "book tracker app" has no Pinterest number in eRank, so these pins lead with bigger words where it is honest.
- **Every pin looks different**: 3D rooms, a jar, a wall of covers, a star map, sticky notes, a tower of 26 books. Rooms, screens, covers, prompts and numbers come from our own app and its example library.

## Search numbers we measured (Pinterest, USA, eRank, December 31, 2026)

| Search | Average month | January 2026 | Pins |
|---|---|---|---|""")
for m in M: a('| ' + ' | '.join(m) + ' |')
a(f"""
No number was available for "book tracker app", "reading challenge 2027" and "goodreads alternative". These are searches, not promises of views.

## Boards

"{B['J']}" already exists. Make these 2 new ones:

| Board | Description to paste |
|---|---|""")
for n, d in BD: a(f'| {n} | {d} |')
a("""
Seven days after a pin goes live, save it once to its 2nd board.

## How to schedule

Pinterest > **Create > Pin**: upload the picture, paste title, description and link, open "More options" and paste the alt text, pick the board, type the keywords in "Tagged topics" and choose what fits, then **Publish at a later date**. If Pinterest stops you after 10 scheduled pins, do the rest when the first ones are live.

If Pinterest puts an "AI modified" label on a pin, leave it. It is true, and the description says it too.

Two pins a day, UAE time: **23:30** (2:30 pm in New York) and **07:30** (10:30 pm the evening before in New York). The other packs use 17:30, 20:30, 21:30, 04:30 and 05:30, so nothing lands at the same minute.

| # | Date (UAE) | Time | Pin | Board |
|---|---|---|---|---|""")
for n, p in O: a(f"| {p[0]} | {f(when(p[0]))} | {when(p[0]):%H:%M} | {n}.jpg | {B[p[1]]} |")
a('\n## The 15 pins\n')
for n, (k, b1, b2, kw, t, d, ks, alt) in O:
    a(f"### {k}. {f(when(k))} · {when(k):%H:%M}\n**{n}.jpg** · Board: {B[b1]} · 2nd board: {B[b2]} · Link: {LINK}\n- Main search: \"{kw}\"\n- Title: {t}\n- Description: {d}\n- Keywords: {ks}\n- Alt text: {alt}\n")
a("""## After 14 days

Look at **outbound clicks** and **saves** per pin, not only at impressions. Send a screenshot of Pinterest Analytics: we make new versions of the best three.

## How the pins are made

`pins3d.py` renders the 3D scenes (Blender) with the rooms, books and shelf friends of `four-3d/moon.py`, `pins.mjs` adds the words and builds the list pins, `text.py` writes this file, `pack.py` makes the ZIP. `COVERS=<folder>` uses bigger copies of the app's own covers.""")
s = importlib.util.spec_from_file_location('helper', f'{ME}/../vision-kit-2027/helper.py'); h = importlib.util.module_from_spec(s); sys.dont_write_bytecode = True; s.loader.exec_module(h)
H = h.page([dict(id=n[:2], file=n + '.jpg', date=f(when(k)), time=f'{when(k):%H:%M}', b1=B[b1], b2=B[b2], title=t, desc=d, alt=alt, keys=ks) for n, (k, b1, b2, kw, t, d, ks, alt) in O], BD)
for x, y, c in (('30 vision board pins', '15 pins dyal Moonlit Library app', 2), ("7ett hna l'link dyal l'kit dyalk f Etsy", "7ett hna l'link dyal l'app f Etsy (machi dyal l'spreadsheet)", 1), ("L'kit khass", "L'app khassha", 1), ('ykoun live', 'tkoun live', 1), ('Sayeb had 4 boards', 'Sayeb had 2 boards', 1), ("'kit-link'", "'moonlit-link'", 2), ("'pin-'", "'moonlit-pin-'", 2), ('#5B0E1F', '#4A2A86', 4), ('#7A1B30', '#6741B0', 1), ('#FBF3EC', '#F6F1FF', 2)):
    assert H.count(x) >= c, x; H = H.replace(x, y)
open(f'{ME}/START-HERE.html', 'w').write(H); open(f'{ME}/PINS.md', 'w').write('\n'.join(L) + '\n'); print('ok', max(len(p[5]) for p in P.values()), max(len(p[4]) for p in P.values()), max(len(p[7]) for p in P.values()), f(when(15)), when(15).time(), [f'{when(k):%d %H:%M}' for k in (1, 2, 3, 4)])
