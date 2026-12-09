# ADHD Debt Payoff Planner: phone app (QuietWinsMoney)

## Folders

| Folder | What it is |
|---|---|
| `src/` | **The one copy of the code.** Fix things here only. |
| `app-full/` | Full app, ready for Netlify Drop. Made by `node build.js`. |
| `app-demo/` | Free demo, ready for Netlify Drop. Made by `node build.js`. |
| `release/` | `app-full.zip` and `app-demo.zip` |
| `tests/` | Math tests, contrast check, phone browser test |
| `test-screenshots/` | Screenshots from the last browser test |

## Files in `src/`

| File | What it does |
|---|---|
| `payoff-math.js` | All payoff math. No page code. Tested with Node. |
| `example-data.js` | The debts for "Load example data". Same as the spreadsheet's example copy. |
| `text.js` | Every longer piece of text, including all `[KHALID WRITES THIS]` placeholders |
| `app.js` | Pages, saving, backup/restore, demo rules |
| `styles.css` | Brand colours and fonts |
| `sw.js` | Offline support |
| `manifest.json` | Home-screen install details |
| `config.js` | Full or demo. Written by `build.js`. |

## Commands (run inside this folder)

Rebuild app-full, app-demo and the zips:

```bash
node build.js
```

Math tests:

```bash
node --test tests/*.test.js
```

Colour contrast check:

```bash
node tests/contrast-check.js
```

Phone-size browser test (build first):

```bash
node tests/e2e-phone.js
```

## Settings in `build.js`

- `VERSION`: shown in Settings.
- `ETSY_URL`: your listing link. The demo banner becomes a link once you fill this in.

## The spreadsheet

The matching spreadsheet is in `../debt-payoff-spreadsheet/` (`Debt-Payoff-Planner.xlsx`).
It uses the same math as `src/payoff-math.js`, and its example copy uses the same debts as
`src/example-data.js`. The TARGET test checks the app against the spreadsheet's numbers:
41 months / $3,445.29 (snowball), 41 / $3,385.70 (avalanche), 118 / $10,971.74 (minimums only).
If you change the math or the example debts, change both and run the spreadsheet's cross-check.

## Uploading to Netlify Drop

Go to https://app.netlify.com/drop and drag the **`app-full` folder** (not the zip) onto the page. Do the same with `app-demo` as a separate site.
