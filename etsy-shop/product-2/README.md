# Product 2: Cozy Paycheck Budget 2027, complete edition (QuietWinsMoney)

ADHD-friendly paycheck budget for Google Sheets and Excel, in the shop's brand colours. 16 tabs, two themes (Blush and Cozy Night).

| File | What it is |
|---|---|
| `Cozy-Paycheck-Budget-2027.xlsx` | Buyer file, Blush (light) theme, with example data |
| `Cozy-Paycheck-Budget-2027-Cozy-Night.xlsx` | Buyer file, Cozy Night (dark) theme |
| `build_spreadsheet.py` | Makes both files. Change things here, then rebuild |
| `test_spreadsheet.py` | Checks paydays, bills, other income, the debt plan and rollover against plain Python |
| `spreadsheet-spec.md` | Every tab, column, colour rule, drop-down and formula |
| `listing-pack.md` | Etsy title, 13 tags, description, price, mockup and video ideas |
| `delivery-pdf-text.md` | START HERE PDF text + how to make the Google "Make a copy" links |
| `previews/` | Renders of every main tab (pretend date 15 Jan 2027) |

## The 16 tabs

Start Here · Setup · Today · Money Log · Paycheck Plan · Paychecks · Bills · Calendar · Daily · Month · 50-30-20 · Savings Jars · Debt Payoff · Net Worth · Subscriptions · Year (+ hidden Lists and DebtCalc).

## Rebuild and test

```bash
python3 build_spreadsheet.py
python3 build_spreadsheet.py --theme night
python3 recalc.py Cozy-Paycheck-Budget-2027.xlsx 120              # recalc.py comes with the xlsx skill
python3 recalc.py Cozy-Paycheck-Budget-2027-Cozy-Night.xlsx 120
python3 build_spreadsheet.py --today 2027-01-15 --out preview.xlsx  # for mockups
python3 build_spreadsheet.py --blank --today 2027-06-15 --out base.xlsx
RECALC=/path/to/recalc.py python3 test_spreadsheet.py base.xlsx
```

Last run (11 Dec 2026): 17,688 formulas, 0 errors in both themes and in the preview files. `test_spreadsheet.py`: 0 failures.

- 7 pay-frequency cases (weekly, every 2 weeks from two start dates, twice a month from the 15th and the 31st, monthly from the 1st and the 31st), with bills monthly on the 1st/15th/16th/29th/30th/31st, every 3 months, every 6 months and yearly (including 29 Feb), and the Year tab's bills per month.
- 5 other-income sources: per paycheck (26 paychecks), per month and per day (366 days).
- Debt plan for snowball, avalanche and own order: payoff month of every debt, total interest and months to debt-free, against a Python simulation.
- Rollover of leftover money between paychecks.

Not tested here: opening in Google Sheets itself and on a real phone (no Google access from this machine). Check every tab once after uploading (step 4 in `delivery-pdf-text.md`).
