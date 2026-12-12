# Book tracker (next listing): plan and where the work stopped

Status (12 Dec 2026): research done, format chosen, builder not written yet.

## Decisions so far
- Format: **Google Sheets** (+ the same .xlsx for Excel), the user chose this. Same pipeline as product 3:
  openpyxl builds .xlsx, then the file is uploaded to Drive with conversion, and buyers get the /copy links in a START-HERE PDF.
- Two themes: **Blush** (light: cream, rose, plum) and **Night** (deep plum, not black or green). Brand palette as product 3's listing kit.
- Covers: `=IFERROR(_xlfn.IMAGE(url), title)`. Tested on 12 Dec: Google converts `_xlfn.IMAGE` to `IMAGE`.
  - The url comes from the buyer's own "Cover link" if they paste one. Otherwise it is built from the ISBN: `https://covers.openlibrary.org/b/isbn/<ISBN>-M.jpg` (-L.jpg for big covers).
  - Buyers must click **Allow access** once, or Sheets shows #REF ("allow access to fetch data from external urls"). Put this in Start Here.
  - Use the 1-argument IMAGE only: the 3rd argument means different things in Excel and Sheets.
  - If there is no cover, the cell shows the title on a pastel card (title-card fallback).
- No FILTER/SORT/UNIQUE: use integer sort keys on a hidden Engine tab + SMALL + MATCH, like product 3.
- Listing photos: render the real sheet with LibreOffice. In shots mode, cover cells output a marker with the book's row, and make_shots swaps in original covers drawn in HTML/CSS. No real publisher covers and no AI images in the photos.
- Example data: public-domain classics (Penguin Classics ISBNs, checksums OK; covers could not be checked from here, so the user checks them once in Sheets). There are 5 statuses: Read, Reading, TBR, Wishlist, DNF.
  - Read: about 21 books in 2027 and 6 in 2026.
  - Reading: 3. DNF: 2. TBR: 10. Wishlist: 4 (with price and release date).
  - Series: Anne, Sherlock Holmes, Little Women, Oz.

## Tabs (13 + hidden Lists, Engine, ChartData)
1. **Start Here:** 3 steps, the Allow access note, legend.
2. **Dashboard:**
   - year dropdown
   - 8 KPI cards (books, pages, hours, avg rating, goal %, reading, TBR, DNF) and a goal bar
   - currently reading (covers + progress)
   - charts: books/month, pages/month, top-6 genres donut, format donut, ratings
   - last finished, up next, top genre/author/trope, quote of the day
3. **Library (Book Log), one input table of 1000 rows.** Columns:
   - cover, title, author
   - series, #, of
   - genre, trope, format, pages, hours
   - own it?, started, finished, DNF?
   - status (auto), rating ½ (auto stars), spice 0-5 (auto peppers)
   - favorite, pages read (auto progress %), days to read (auto)
   - price, release date, return by, buy link
   - ISBN, cover link, quote, review
4. **Shelves:**
   - 4 shelves, each with a "Show" dropdown and a genre filter
   - 28 spine slots: colour by genre (CF), height 6-8 rows, rotated title
   - plank row, and decor emoji at the shelf ends and middle
5. **Gallery:** 40 covers with filters (status, genre, format, year, min stars, ♥) and 6 sorts.
6. **Book Page:** pick a title to see the big cover, all its details, the quote and the review.
7. **Series:** up to 25 series, with progress, average rating, next up and covers #1-6.
8. **TBR & Wishlist:**
   - "Pick my next read" jar (random, with genre and max-pages filters)
   - TBR covers
   - wishlist sorted by release date, with the total cost
9. **Reading Habit:** a 12x31 grid of pages per day, heatmap against the daily goal, current and longest streak.
10. **Challenge:** 24 original prompts. Pick a book for each; it is ticked when read.
11. **Calendar:** month view showing the cover of the book finished that day, plus finished, started, library return and release lines.
12. **Year in Books ("wrapped"):** big numbers, longest/shortest/fastest/favorite with covers, books by month, all covers.
13. **Setup:** year, goal, daily pages, currency, library name, and the genre (20), trope (40), format and own-it lists.

## Competitor notes (from the user's 2 screen recordings)
- **JrenDigital**, listing 4475808495:
  - $9.88 on sale from $16.46, 138 reviews (4.9), 50k views
  - Sheets + Excel, 9 tabs, dark + light themes, YouTube tutorial
  - Reviews say "easy" and "so pretty"
- **Evelibrary**, listing 4533582716:
  - $15.39, 60 reviews (4.6), 27k views
  - Sheets only, 7 sheets, dark mode, multi-year, tropes, FAQ photo
  - One 4-star review: "not used to Google Sheets", so the Start Here tab must be very simple
- What sells: shelves with coloured spines and plants, the cover gallery, "fill one table and everything updates", spice + half stars, series, wishlist with prices.
- Our edge: covers from the ISBN automatically, the pastel brand look, Year in Books wrapped, reading challenge, TBR jar, calendar with covers.

## Next steps
1. Write `build_tracker.py` (reuse the helpers from product-3/build_spreadsheet.py), build both themes plus blanks, recalc to 0 errors.
2. make_shots.py + drawn covers, listing photos (and video), then the listing pack (eRank: "book tracker spreadsheet" 794/mo, KD 16).
3. Upload to Drive, then the START-HERE PDF with the links.
