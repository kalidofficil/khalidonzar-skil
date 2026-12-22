# Book Review Journal: Etsy listing pack

Everything needed to list it by hand. Files are in this folder.

## Files to upload (Digital files, max 5)
Upload these 4 PDFs from `release/` (each about 1.2 MB):
1. `QuietWins-Book-Review-Journal-Printable-US-Letter.pdf`
2. `QuietWins-Book-Review-Journal-Printable-A4.pdf`
3. `QuietWins-Book-Review-Journal-Printable-A5.pdf`
4. `QuietWins-Book-Review-Journal-Night-US-Letter.pdf`

Checked: 93 pages in each file, right page size, 114 internal links each work (contents ⇄ sections). The only "broken" link is the shop link on the last page, and that is just because it points to a website.

## Title (12 words)
Book Review Journal Printable, Reading Log & Book Club Journal, A5 A4 Letter

## Price
$5.99 (was planned at $4.99 before the 27 new pages; not live yet, so this is not a price raise). The top 30 listings for "book review journal" mostly sit at $3–$9. Our light reading journal is $2.99 and the dark one $3.99; this one has 93 pages and 4 files, so it sits above them. The fikadoodle bundle (55 pages) is CA$7.25.

## 13 tags (eRank, Etsy USA, measured 2026-12-22)
| # | Tag | Chars | Avg searches | KD |
|---|---|---|---|---|
| 1 | book review journal | 19 | 887 | 63 |
| 2 | book review template | 20 | 434 | 77 |
| 3 | reading journal | 15 | 2,518 | 74 |
| 4 | reading log | 11 | 1,168 | 76 |
| 5 | reading tracker | 15 | 1,713 | 77 |
| 6 | book club journal | 17 | 380 | 82 |
| 7 | book journal | 12 | 1,617 | 100 |
| 8 | book tracker | 12 | 1,906 | 84 |
| 9 | reading journal kit | 19 | 132 | 82 |
| 10 | book lover gift | 15 | 6,938 | 100 |
| 11 | bookish gift | 12 | 211 | 100 |
| 12 | reading planner | 15 | 113 | 100 |
| 13 | reading journal pdf | 19 | not measured | – |

Skipped because eRank shows under 20 searches: book review printable, book review page, book review sheet, reading journal pages, reading journal a5, reading log printable, book journal printable.
"reading journal printable" (232 searches) is 25 characters, too long for a tag, so it is in the title words instead.

## Photos (upload in this order) and alt text
| # | File | Alt text |
|---|---|---|
| 1 | listing-photos/01-cover.jpg | Printable book review journal pages with a filled-in review, quick reviews and colour-in bookshelf, 93 pages, 30 full reviews |
| 2 | listing-photos/02-whats-inside.jpg | Overview of the 93-page book review journal: contents, goals, bookshelf, reading log, reviews, quotes, TBR, series, year in review |
| 3 | listing-photos/03-full-review.jpg | Full book review page with stars, spice level, moods, what I loved, favourite character, best quote and final thoughts |
| 4 | listing-photos/04-quick-nonfiction.jpg | Quick review page with 2 short reviews and a non-fiction notes page for books you learn from |
| 5 | listing-photos/05-shelf-log.jpg | Colour-in bookshelf with 50 spines next to a 50-book reading log with star ratings |
| 6 | listing-photos/06-more-pages.jpg | Favourite quotes, character notes, did not finish, TBR pile, series tracker and book club notes pages |
| 7 | listing-photos/06b-challenges.jpg | 100-book reading challenge, book bingo card with reading prompts and a monthly reading log page |
| 8 | listing-photos/06c-trackers.jpg | Library book tracker, audiobook and podcast tracker, seasonal TBR, favourite authors, books to buy and extra covers |
| 9 | listing-photos/07-year-in-review.jpg | Top 10 books, book of the year and year in review pages for looking back on your reading year |
| 10 | listing-photos/08-night-tablet.jpg | Night version of the book review journal on a tablet, dark pages with pink lines for GoodNotes |
| 11 | listing-photos/09-sizes.jpg | The same review page printed in US Letter, A4 and A5 sizes |
| 12 | listing-photos/10-how-it-works.jpg | How it works: download 4 PDF files, print or open on a tablet, review every book you read |

Video: `listing-video/book-review-journal.mp4` (13 s, no sound, made from the real pages).

## Listing settings
- Type: Digital. Who made it: I did. What is it: a finished product. When made: 2020–2026.
- Category: Paper & Party Supplies › Paper › Calendars & Planners (same as our other reading journals).
- Colours: Pink, White. Section: the reading / book section.
- Description: copy `description.txt`.
- The description says no AI images are used, which is true for this product: the pages are CSS/SVG, the photos are mockups made from the real pages, and the example handwriting uses public-domain classics only (Austen, Burnett, Shelley, Alcott, Brontë).

## How to rebuild
```
node build.mjs                                   # 4 PDFs into dist/
SAMPLE=1 node build.mjs cream letter             # example pages for photos (samples/, not for sale)
SAMPLE=1 node build.mjs night letter
node make_photos.mjs                             # listing-photos/
./make_video.sh                                  # listing-video/
```
