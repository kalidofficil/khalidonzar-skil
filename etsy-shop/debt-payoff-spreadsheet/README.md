# ADHD Debt Payoff Planner: spreadsheet (QuietWinsMoney)

| File | What it is |
|---|---|
| `Debt-Payoff-Planner.xlsx` | The spreadsheet buyers download. Works in Excel, Google Sheets and Numbers. |
| `Debt-Payoff-Planner.zip` | The same file, zipped, for the Etsy listing. |
| `build_spreadsheet.py` | Makes the spreadsheet. Change things here, not in Excel, then rebuild. |
| `cross_check.py` | Proves the spreadsheet and the app give the same numbers. |

## Tabs

1. **Start Here**: three steps, colour key, how the math works.
2. **My Debts**: the only tab buyers type in (pink cells): up to 10 debts, extra per month, Snowball or Avalanche, first payment month.
3. **My Plan**: debt-free date, this month's payments, payoff order, the three ways compared, and a "Watch your debt shrink" chart (your plan vs minimums only, first 10 years).
4. **Snowball / Avalanche / Minimums Only**: month by month for 50 years. Locked (no password) so nothing breaks by accident.

## Same math as the app

The formulas follow `../debt-payoff-app/src/payoff-math.js` rule for rule: interest first,
rounded to the cent; minimums; then extra plus rolled-over minimums to the payoff order in
the same month. The example copy uses the same debts as the app's "Load example data":

| Way | Months | Interest |
|---|---|---|
| Snowball | 41 | $3,445.29 |
| Avalanche | 41 | $3,385.70 |
| Minimums only | 118 | $10,971.74 |

The app's TARGET test checks these numbers.

## Rebuild and check

```bash
python3 build_spreadsheet.py
```

Fill in the formula results (needs LibreOffice; `recalc.py` comes with the xlsx skill):

```bash
python3 recalc.py Debt-Payoff-Planner.xlsx 180
```

Compare with the app on the fixed cases plus 14 random ones (needs LibreOffice and Node):

```bash
RECALC=/path/to/recalc.py python3 cross_check.py 14
```

Last run: 20 of 20 cases matched the app to the cent (months, interest, total paid,
payoff order with months, and this month's payments).

Zip for Etsy:

```bash
zip -j Debt-Payoff-Planner.zip Debt-Payoff-Planner.xlsx
```
