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
| `example-data.js` | The debts for "Load example data". **Placeholder until the spreadsheet arrives.** |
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

## When the spreadsheet arrives

1. Copy the debts from the spreadsheet's example copy into `src/example-data.js`, and set `source: 'spreadsheet'`.
2. Compare the spreadsheet formulas with the rules at the top of `src/payoff-math.js`: interest timing, rounding, roll-over, last payment and payoff order. Change the `DEFAULT_RULES` settings if they differ.
3. Run `node --test tests/*.test.js`. The TARGET test must show 36 / $2,501.59, 35 / $2,398.12 and 100 / $5,106.93. Never change those target numbers.

## Uploading to Netlify Drop

Go to https://app.netlify.com/drop and drag the **`app-full` folder** (not the zip) onto the page. Do the same with `app-demo` as a separate site.
