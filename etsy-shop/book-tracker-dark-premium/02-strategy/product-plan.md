# Moonlit Library Book Tracker: product plan

**Format:** Google Sheets, plus the same file as .xlsx for Excel (Microsoft 365).

Why this format:
- It matches the user's target, "Book Tracker Spreadsheet Dark Mode".
- "book tracker spreadsheet" is the best keyword: 794 searches, KD 50.
- It reuses our tested Cozy Library engine: 49,755 formulas, 0 errors.

**Identity:** "The Moonlit Library". Original to us, not a copy of any competitor.
- Ink navy `#12141D`, card `#1B1E2B`, candle gold `#E6C27A`, moon blue `#8FA9D8`.
- Jewel-tone spines: dusty rose, steel blue, mustard, sage, lilac, terracotta, teal, cream.
- Type: Georgia headings in the sheet; Cormorant Garamond + Inter in the listing images.
- Motif: the moon. Moon phases show monthly goal progress, and a glowing moon appears in the images.

## Tabs (14 visible)

| # | Tab | What it does | How we checked it works |
|---|---|---|---|
| 1 | Start Here | 4 steps, status rules, tips | read |
| 2 | Dashboard | year dropdown, 8 stat cards, goal bar, currently reading, 5 charts, last finished, up next, highlights, quote | LibreOffice recalc, values checked |
| 3 | Library | the one table to fill (1,000 rows): status, stars, spice, progress, days are automatic | recalc |
| 4 | Shelves | 1 face-out cover shelf + 4 spine shelves, each with "Shows" + "Genre" dropdowns | render |
| 5 | Gallery | 40 covers, 6 filters, 6 sorts | render |
| 6 | Book Page | pick a title to see the whole book page | render |
| 7 | Series | up to 25 series, progress, next up | render |
| 8 | TBR & Wishlist | random "pick my next read" jar, TBR covers, wishlist with prices and countdown | render |
| 9 | Reading Habit | pages per day, streaks, heatmap | render |
| 10 | **Monthly Goals (new)** | book goal and page goal per month. Read counts come from the Library, % and bars, moon phase 🌑🌒🌓🌔🌕, totals for the year | values checked (e.g. Jan 2 of 3 = 67%) |
| 11 | Challenge | 24 original prompts, ticks itself | render |
| 12 | Calendar | month view with the cover on each finish day | render |
| 13 | Year in Books | wrap-up | render |
| 14 | Setup | year, goal, daily pages, currency, library name, editable genres, tropes, formats | — |

## Files the buyer gets
- `Moonlit-Library-Book-Tracker.xlsx`: with example books (public-domain classics).
- `Moonlit-Library-Book-Tracker-Blank.xlsx`: lists only, no books.
- START-HERE PDF with the Google Sheets /copy links for both files. To make the links: upload both files to Drive with conversion, the same way as the Cozy Library.

## Still to do by hand (needs the user's Google account)
1. Upload the 2 xlsx to Google Drive. Open each one as a Google Sheet and check that the covers load after clicking "Allow access".
2. Put the 2 /copy links in `links.json`, then make the START-HERE PDF.

## Pricing (suggestion; the user decides)
- Market for premium dark sheets: $13–19 (ProfitTree estimates). Cheap copies: $3–5.
- Suggested regular price: **$12.99**, with no sale at launch (no fake discount).
- After the first reviews, the price can go up between sales, never right before or during one.
