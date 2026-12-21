# Final QC: Moonlit Library vs the example competitor (21 Dec 2026)

## Function tests (done)
| Test | Result |
|---|---|
| LibreOffice full recalc, example file | 49,755 formulas, **0 errors** (the IMAGE covers are only computed by Sheets/Excel) |
| LibreOffice full recalc, blank file | 0 errors |
| **Real Google Sheets** (uploaded with conversion, values read back through the Sheets API) | Monthly Goals: Jan 2 of 3 = 67% 🌓, Feb 3 of 3 = 100% 🌕, year 21 of 36 = 58%. Pages 9,898. Dashboard "currently reading" progress lines are correct. Blank file shows all zeros and 🌑, with no errors |
| Covers in Google Sheets | They need the one-time "Allow access" click (read through the API, the covers show the title fallback, as expected). **Open the example link once and check the covers load** |
| Copy links | Both files are shared "anyone with the link can view". The /copy links are in `links.json` and START-HERE.pdf |
| Page check of every tab | 14 tabs rendered, covers placed (shots/) |

## Against the competitor
| | Evelibrary (example) | Moonlit Library |
|---|---|---|
| Format | Google Sheets | Google Sheets + Excel |
| Visible tabs | 9 | 14 |
| Covers | paste a link | **ISBN → cover automatically**, or paste a link |
| Bookshelf | 1 cubby grid | 5 filterable shelves, colored by genre |
| Monthly goals | yes (tulip) | yes, books + pages (moon phases) |
| TBR picker, habit heatmap, challenge, calendar, wrap-up | no / not shown | yes |
| Languages | 4 | English only (gap) |
| Gift voucher | yes | no (possible add-on) |
| Reviews | many | 0 (new): the main risk |
| Visual identity | navy + pink, script font, cozy room | ink + candle gold + moon blue, Cormorant serif, moon motif: original |
| Video | real Sheets screen recording + mockups | real screens + motion. The real click recording is a to-do (see storyboard) |

## Honesty checks
- No fake numbers: every number in the photos comes from the example data.
- No fake buttons: every feature shown exists and was tested.
- No competitor text, images or layout were copied.
- No AI images in the photos. The optional Higgsfield scene is AI and will be disclosed.
- No discount claims. Price suggestion only.

## Open items for the user
1. Open the example /copy link once: click "Allow access" and check the covers.
2. Optional: a 10 s screen recording of the Book Page dropdown, for the functionality scene.
3. Optional: generate the Higgsfield lifestyle scene with the prompts in `03-video/storyboard.md`.
4. Make the listing on Etsy by hand from `04-listing/listing-pack.md`.

## v3 (2026-12-21): Nano Banana covers, stickers and lifestyle scenes

- Covers: 34 single generations + 5 grids (for the other 12) → `covers-ai/` (split_grids.py, assemble_art.py, title_covers.js). 46/46 covers.
- Stickers: 5 sheets → 46 transparent stickers (`stickers/cut_stickers.py`). In the Moonlit sheet: shelf decorations + 1–2 stickers by each page title. Checked no sticker covers a control (Dashboard and Year in Books moved left of "Year").
- Scenes: 8 green-screen scenes; `scenes/composite.py` warps the REAL screenshot onto the screen. Used in photo 01 (new cover), 15 and 16.
- Mood Board: Book of the month layout tightened, long collage titles shortened, page now portrait so nothing is cut.
- Recalc: example 52,792 formulas, 0 errors; blank 0 errors.
- Real Google Sheets (new upload): Mood Board = 4 books, 1,088 pages, 3.8, "Slow burn", The Secret Garden ★★★★½. Same as LibreOffice.
- Drive files replaced: links.json + START-HERE.pdf point to the new copies. Old v1 files are still in Drive (not trashed).
- Honesty: photos say the example covers are illustrations and the rooms are AI scenes; the listing says the same.
- 18 listing photos (max 20), video 14.1 s.

## v4 (2026-12-21): brighter colors + new thumbnail

- Moonlit palette v3: brighter jewel tiles, vivid charts and spines (pink, sky, lavender, butter, mint). Stat tiles have icons.
- make_shots: boxes are found on the clean page before any cover is pasted (fixes 2 missed covers on Dashboard and 1 in Gallery). Dashboard 19/19, Gallery 40/40.
- New thumbnail 01-cover: blurred cozy room (our AI scene), laptop + 2 monitors with real screens, round badges, our stickers, format pills. Our own layout and words (no competitor text or images). Old covers kept as 01b and 01c.
- 19 photos, video 14.1 s. Recalc 0 errors (example + blank). Google Sheets check: Dashboard tiles 21 / 9,898 / 59.7 / 4.2 / 40% / 3 / 10 / 4.
- Drive: new copies uploaded and shared; the v3 copies from earlier today were trashed. links.json + START-HERE updated.
