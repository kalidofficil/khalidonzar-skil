# QuietWins Reading Journal (digital reading journal and book tracker)

Hyperlinked, undated landscape PDF for GoodNotes, Notability, Xodo, Samsung Notes and other PDF apps.
Built from code (HTML/CSS printed to PDF by Chromium), so every tab, spine and button is a working PDF link.
$2.59 entry product; its last page points buyers to the Cozy Library Book Tracker spreadsheet (`../book-tracker`).

- `node build.mjs`: the 5 colour PDFs into `dist/` (`node build.mjs blush` builds one). Copy them to `release/` for Etsy.
- `python3 ../adhd-digital-planner-2027/verify_links.py dist/*.pdf`: checks every link (the one "external" link is the shop URL, on purpose).
- `node make_photos.mjs`: 10 listing photos from the real pages, with sample handwriting (public-domain classics only).
- `node make_video.mjs`: the 15 s listing video (`stills 2.9 6.5` renders check frames).

Contents (129 pages, 3,140 links): cover, start here, my reading year, 2 bookshelf spreads (100 spines, each links to
its own review page), 100 book review spreads, 12 monthly logs, 50-prompt reading challenge, TBR, wishlist & library loans,
series & genres, authors / DNF / rereads, 2 quote spreads, book club notes, year wrap-up, bookish stickers, notes, thank-you page.
Colours: Blush, Rose, Berry, Plum, Plum Night (dark). Same palette as the QuietWins Planner.

Our own design and text; competitors were used for research only. No AI images.
