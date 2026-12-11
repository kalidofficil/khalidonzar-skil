# Product 3: Set-It-Once Budget 2027 (QuietWinsMoney)

An annual and monthly budget for Google Sheets and Excel, with 29 tabs and two themes (Sage and Night).

You type each thing that repeats **once** on Recurring. The hidden Engine tab works out every date it happens in the year. The Schedule, Calendar, Accounts, 12 month tabs, Quarter, Year and the rest all read from there. Day-to-day spending goes in the Money Log.

| File | What it is |
|---|---|
| `Set-It-Once-Budget-2027.xlsx` / `-Night.xlsx` | Buyer files with example data (Sage / Night) |
| `...-Blank.xlsx` / `...-Night-Blank.xlsx` | Blank buyer files (`--empty`): category and account names only |
| `START-HERE.pdf` | Buyer guide with the 4 Google Sheets links. Made by `make_start_here.js` from `links.json` (DRAFT until the links are in) |
| `build_spreadsheet.py` | Builds every file |
| `test_spreadsheet.py` | Types tricky recurring and log lines into a blank copy, recalculates it, and checks the results against plain Python |
| `listing-pack.md` | Research, title, 13 tags, price, a description draft, and the files to upload |
| `listing-photos/` | The 15 Etsy listing photos (3000 × 2250 JPG) |
| `listing-videos/` | The Etsy listing video (15 s, 4:3) and a vertical social video (20 s, 9:16) |
| `make_shots.py` | Builds both themes with example data (today = 15 Jan 2027), prints every tab and saves sharp PNGs + word boxes in `mockup-shots/` |
| `listing-kit.js` | The sage design kit for the photos and videos: backgrounds, devices, spreadsheet window, cards, notes, chips |
| `make_listing_photos.js` / `make_listing_videos.js` | Draw the photos and the videos from the real tab shots |

## Tabs

Start Here · Dashboard · Setup · Recurring · Schedule · Money Log · Accounts · Calendar · This Week · Jan … Dec · Quarter · Year · Year by Category · 50-30-20 · Savings Goals · Debt Payoff · Subscriptions · Net Worth

Hidden tabs: Lists, Engine, Days, DebtCalc and ChartData.

## Charts and design

- **Month tabs:** 4 colour KPI blocks with progress bars (left to spend, money in, still to pay, saved), then an "At a glance" row of 3 charts (where the month's money goes, budget vs spent for the top spending categories, everyday money day by day with the low-money line), and a "Spent by category" doughnut under the category table.
- **Dashboard:** a big "left to spend" block with a progress bar, 8 colour cards, and 6 charts: money in vs out by month, everyday money for the next 60 days, this month by type, spending by category this year, savings goals saved vs target, and net worth.
- **Year:** money in vs out, a stacked "where the money went" chart, everyday money day by day, and the year by category.
- Charts read small helper tables on the hidden **ChartData** tab (top categories are picked with `LARGE` + `INDEX/MATCH`). Excel leaves out data in hidden columns, so the helpers live on their own hidden tab.
- Each tab has its own pastel table headers. Both themes style the charts (card background, Georgia titles, soft gridlines), so Night charts are dark too.

## Listing photos and videos

Every screen in the photos and videos is a real render of the spreadsheet with its example data, charts included. The devices, the generic spreadsheet window (no app logo or branding), the desk and the notes are drawn in CSS with the shop's fonts. No AI images.

- Photos: cover, set it once, dashboard, month tabs, charts, calendar, 60-day forecast, year, debt payoff, savings + net worth, money leaks (50-30-20 + subscriptions), the 2 themes, all 29 tabs, ADHD-friendly features, and what you get.
- Videos: a tablet on a university library table (drawn in CSS). It swoops up off the table, then someone types one spend into the Money Log ("Weekly shop", $86.40) and the Dashboard updates: left to spend $710 → $623, everyday money $1,522 → $1,435. Those numbers are real: `make_shots.py` also builds the file with `--extra-log` (that one extra line), recalculates it and shoots the Dashboard, Money Log, Jan and Calendar again as `a-*.png`. Headlines come in word by word, and the charts draw themselves (a cover in the chart's own colour slides off the plot or sweeps round the doughnut).

```bash
python3 make_shots.py                 # needs LibreOffice + pdftoppm
node make_listing_photos.js           # or: node make_listing_photos.js 03 08
node make_listing_videos.js           # or: node make_listing_videos.js etsy --stills 1,5,8
```

## How the math works

- **Engine:** for each Recurring line, it finds the first time the line happens on or after Jan 1. It then lists up to 53 dates in the year as `date*100 + line number`. The Schedule sorts them with `SMALL()`, which needs no array formulas, so it works in Google Sheets.
- **Line types:** Income, Expense, Savings (for a goal), Debt payment, and Transfer. Every line has a From account and a To account. A blank account means your everyday account.
- **Actual vs planned:**
  - A Schedule line counts as actual from its date onwards.
  - Money Log lines count when they are typed.
  - A one-time different amount, or 0 to skip, goes under Changes on the Schedule.
- **Everyday money:** these are the accounts marked "Everyday money?" on Setup. It is tracked day by day on Days. Days to come also take off your spending budgets as expected spending (monthly total × 12 / 365 a day).
- **Debt Payoff:** a month-by-month plan (snowball, avalanche or your own order) on DebtCalc.

## Rebuild and test

```bash
python3 build_spreadsheet.py
python3 build_spreadsheet.py --theme night
python3 build_spreadsheet.py --empty
python3 build_spreadsheet.py --empty --theme night
python3 recalc.py Set-It-Once-Budget-2027.xlsx 300          # recalc.py comes with the xlsx skill
python3 build_spreadsheet.py --blank --today 2027-06-15 --out base.xlsx
RECALC=/path/to/recalc.py python3 test_spreadsheet.py base.xlsx
node make_start_here.js                                     # after filling links.json
```

Last run (11 Dec 2026):
- The 4 buyer files and the previews each have 37,064 formulas and 0 errors.
- `test_spreadsheet.py` had 0 failures across 179 schedule lines. The test covers:
  - weekly lines started before the year
  - twice a month
  - every 4 weeks
  - the 31st of the month
  - Feb 29 yearly
  - end dates
  - one-time lines before and inside the year
  - changes and skips
  - account balances
  - everyday money
  - goals and debt

## Google Sheets

11 Dec 2026: the 4 buyer files were uploaded to Google Drive and converted to Google Sheets. Each is shared as "anyone with the link can view", and START-HERE.pdf links to their `/copy` pages (see `links.json`). On the Sage example, the Dashboard, the Jan tab, the Year tab and the chart helpers on ChartData were read back from Google Sheets. They match LibreOffice for the same date, with no errors.
