# Money Planner: all-in-one budget app (QuietWinsMoney)

One web app with:
- a home dashboard
- spending
- bills
- a paycheck plan
- a monthly budget
- a calendar
- savings goals
- debt payoff
- reports
- settings

Coloured month tabs, like a paper planner, sit on the right edge on laptops and along the top of the month pages on phones.

It works on laptops and phones, keeps data on the device (localStorage), and works offline after the first visit.

## Folders

| Folder | What it is |
|---|---|
| `src/` | **The one copy of the code.** Fix things here only. |
| `app-full/` | Full app, ready for Netlify Drop. Made by `node build.js`. |
| `app-demo/` | Free demo with example data. Nothing is saved. Made by `node build.js`. |
| `release/` | `app-full.zip` and `app-demo.zip` |
| `tests/` | Math tests and the browser test |

## Files in `src/`

| File | What it does |
|---|---|
| `core.js` | Money, dates, paydays, bill due dates, pay-period summary, monthly totals, insights. No page code. |
| `payoff-math.js` | Debt snowball / avalanche math. Same as the debt app, plus the balance after each month for the chart. |
| `example-data.js` | The example household for "Load example data" and the demo. Dates are built from today. |
| `app.js` | Screens, forms, saving, undo, PIN, backup/restore, CSV, demo rules |
| `charts.js` | Donut, ring, bar and area charts (plain SVG) |
| `icons.js` | The app's line icons |
| `styles.css` | 5 colour themes, dark mode, laptop and phone layouts |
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

Browser test. Build first. It covers:
- onboarding
- adding, editing and undoing an expense
- marking a bill paid
- backup and restore
- offline use
- demo rules
- colour contrast in every theme, light and dark

```bash
node tests/e2e.js
```

## Settings in `build.js`

- `VERSION`: shown in Settings.
- `ETSY_URL`: your listing link. The demo banner becomes a link once you fill this in.

## Uploading to Netlify Drop

Go to https://app.netlify.com/drop. Drag the **`app-full` folder** (not the zip) onto the page. Do the same with `app-demo` as a separate site.

## Before you list it on Etsy

- Say in the listing that AI helped make it (Etsy's rules).
- Write the buyer guide and instructions in your own words.
- Use your own photos and mockups.
