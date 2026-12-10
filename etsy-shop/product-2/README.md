# Product 2: Cozy Paycheck Budget 2027 (QuietWinsMoney)

ADHD-friendly paycheck budget for Google Sheets and Excel, in the shop's brand colours. Two themes.

| File | What it is |
|---|---|
| `Cozy-Paycheck-Budget-2027.xlsx` | Buyer file, Blush (light) theme, with example data |
| `Cozy-Paycheck-Budget-2027-Cozy-Night.xlsx` | Buyer file, Cozy Night (dark) theme |
| `build_spreadsheet.py` | Makes both files. Change things here, then rebuild |
| `test_spreadsheet.py` | Checks paydays and bills-per-paycheck for every pay frequency against plain Python |
| `spreadsheet-spec.md` | Every tab, column, formula, colour rule and drop-down |
| `listing-pack.md` | Etsy title, 13 tags, description, price, 10 mockup ideas |
| `delivery-pdf-text.md` | START HERE PDF text + how to make the Google "Make a copy" links |
| `previews/` | Renders of the main tabs (pretend date 15 Jan 2027) |

## Rebuild and test

```bash
python3 build_spreadsheet.py
python3 build_spreadsheet.py --theme night
python3 recalc.py Cozy-Paycheck-Budget-2027.xlsx 120              # recalc.py comes with the xlsx skill
python3 recalc.py Cozy-Paycheck-Budget-2027-Cozy-Night.xlsx 120
python3 build_spreadsheet.py --today 2027-01-15 --out preview.xlsx  # for mockups and tests
RECALC=/path/to/recalc.py python3 test_spreadsheet.py preview.xlsx
```

Last run (10 Dec 2026): 1,587 formulas, 0 errors in both themes. 7 of 7 pay-frequency cases matched plain Python (weekly, every 2 weeks from two start dates, twice a month from the 15th and from the 31st, monthly from the 1st and the 31st), including bills due on the 29th, 30th and 31st.

Not tested here: opening in Google Sheets itself (no Google access from this machine). Check every tab once after uploading (step 4 in `delivery-pdf-text.md`).
