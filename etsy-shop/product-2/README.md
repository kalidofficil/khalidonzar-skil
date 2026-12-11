# Product 2: Cozy Paycheck Budget 2027, complete edition (QuietWinsMoney)

ADHD-friendly paycheck budget for Google Sheets and Excel, in the shop's brand colours. 16 tabs, two themes (Blush and Cozy Night).

| File | What it is |
|---|---|
| `Cozy-Paycheck-Budget-2027.xlsx` | Buyer file, Blush (light) theme, with example data |
| `Cozy-Paycheck-Budget-2027-Cozy-Night.xlsx` | Buyer file, Cozy Night (dark) theme |
| `Cozy-Paycheck-Budget-2027-Blank.xlsx`, `...-Cozy-Night-Blank.xlsx` | Blank buyer files (`--empty`): category names only, no amounts |
| `START-HERE.pdf` | Buyer guide with the 4 Google Sheets links + 4 bonus printables (pages 3–6). Made by `make_start_here.js` (+ `printables.js`) from `links.json` |
| `build_spreadsheet.py` | Makes both files. Change things here, then rebuild |
| `test_spreadsheet.py` | Checks paydays, bills, other income, the debt plan and rollover against plain Python |
| `spreadsheet-spec.md` | Every tab, column, colour rule, drop-down and formula |
| `listing-pack.md` | Etsy title, 13 tags, description, price, mockup and video ideas |
| `delivery-pdf-text.md` | The 5 Etsy files, how to make the 4 Google "Make a copy" links, the PDF text |
| `listing-photos/` | The 14 Etsy listing photos, 3000 x 2250 (`node make_listing_photos.js`, shots from `make_shots.py`) |
| `listing-videos/` | Etsy video (15 s, 4:3) + vertical video (20 s, 9:16) (`node make_listing_videos.js`) |
| `previews/` | Renders of every main tab (pretend date 15 Jan 2027) |

## The 16 tabs

Start Here · Setup · Today · Money Log · Paycheck Plan · Paychecks · Bills · Calendar · Daily · Month · 50-30-20 · Savings Jars · Debt Payoff · Net Worth · Subscriptions · Year (+ hidden Lists and DebtCalc).

## Rebuild and test

```bash
python3 build_spreadsheet.py
python3 build_spreadsheet.py --theme night
python3 build_spreadsheet.py --empty
python3 build_spreadsheet.py --empty --theme night
node make_start_here.js                                             # after filling links.json
python3 recalc.py Cozy-Paycheck-Budget-2027.xlsx 120              # recalc.py comes with the xlsx skill
python3 recalc.py Cozy-Paycheck-Budget-2027-Cozy-Night.xlsx 120
python3 build_spreadsheet.py --today 2027-01-15 --out preview.xlsx  # for mockups
python3 build_spreadsheet.py --blank --today 2027-06-15 --out base.xlsx
RECALC=/path/to/recalc.py python3 test_spreadsheet.py base.xlsx
```

Last run (11 Dec 2026): 18,188 formulas, 0 errors in all 4 buyer files (both themes, example and blank) and in the preview files. `test_spreadsheet.py`: 0 failures.

- 7 pay-frequency cases (weekly, every 2 weeks from two start dates, twice a month from the 15th and the 31st, monthly from the 1st and the 31st), with bills monthly on the 1st/15th/16th/29th/30th/31st, every 3 months, every 6 months and yearly (including 29 Feb), and the Year tab's bills per month.
- 5 other-income sources: per paycheck (26 paychecks), per month and per day (366 days).
- Debt plan for snowball, avalanche and own order: payoff month of every debt, total interest and months to debt-free, against a Python simulation.
- Rollover of leftover money between paychecks.

Google Sheets (11 Dec 2026): the Blush example file was converted in Google Drive, exported back, and every formula result compared with LibreOffice. That found 2 formulas Google reads differently (fixed). Not tested: a real phone.
