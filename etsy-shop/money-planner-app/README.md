# Money Planner: all-in-one budget app (QuietWinsMoney)

One web app with:
- a home dashboard
- spending
- bills
- a paycheck plan
- a monthly budget with envelopes: a budget per category for each month, "left to budget", optional rollover of unspent money, and notes for the month
- a calendar: tap a day to add an expense, income, bill or note
- savings funds
- goals with a status (not started, in progress, done)
- debt payoff
- reports: the month, plan vs real, and a year in review
- "How it works", a short guide inside the app
- settings: 5 themes or your own colour, dark mode, PIN, backup, a starting balance, and "New year, fresh start" (archives the year, keeps up to 3)

Coloured month tabs, like a paper planner, sit on the right edge on laptops and along the top of the month pages on phones.

The demo has a colourful banner that counts 15 free changes. After the last one it shows what the full app adds, with a link to the Etsy listing.

It works on laptops and phones, keeps data on the device (localStorage), and works offline after the first visit.

## Folders

| Folder | What it is |
|---|---|
| `src/` | **The one copy of the code.** Fix things here only. |
| `app-full/` | Full app, ready for Netlify Drop. Made by `node build.js`. |
| `app-demo/` | Free demo with example data. Nothing is saved. Made by `node build.js`. |
| `release/` | `app-full.zip`, `app-demo.zip`, and the 3 files buyers get on Etsy: `START-HERE.pdf`, `Money-Planner-User-Guide.pdf`, `Money-Planner-Offline.html` |
| `delivery/` | `make-pdfs.js` (the two PDFs), `make-listing-photos.js` (the 14 Etsy photos), `make-listing-videos.js` (the 2 videos), `app-shots.js` + `brand-kit.js` (screenshots and the shared look) and `listing-text.md` (title, tags, description, price) |
| `listing-photos/` | The 15 Etsy listing photos (01–14 made by `node delivery/make-listing-photos.js`, 15 is a plain screenshot of the app) |
| `listing-videos/` | `etsy-listing-video.mp4` (15 s, 4:3, no sound) and `social-vertical-video.mp4` (20 s, 9:16). Made by `node delivery/make-listing-videos.js` (needs ffmpeg) |
| `pinterest/` | 5 Pinterest pins (2000 x 3000) and `pins.md` (titles, descriptions, links, boards). Made by `node delivery/make-pins.js` |
| `tests/` | Math tests and the browser test |

## Files in `src/`

| File | What it does |
|---|---|
| `core.js` | Money, dates, paydays, bill due dates, pay-period summary, monthly totals, envelopes, rollover, year summary, insights. No page code. |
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

Rebuild app-full, app-demo, the zips and the one-file offline copy:

```bash
node build.js
```

Make the buyer PDFs (after `node build.js`; needs `npm i qrcode` once):

```bash
node delivery/make-pdfs.js
```

Math tests:

```bash
node --test tests/*.test.js
```

Browser test. Build first. It covers:
- onboarding
- adding, editing and undoing an expense
- marking a bill paid
- envelopes, month income, rollover
- goals, calendar notes, year in review
- your own colour staying readable
- archive and fresh start
- backup and restore
- offline use
- the one-file offline copy opened from disk: fonts, logo, saving, backup, no internet requests
- the backup reminder
- demo rules: the change counter and the full-version card
- every screen fits a phone
- colour contrast in every theme, light and dark

```bash
node tests/e2e.js
```

## Settings in `build.js`

- `VERSION`: shown in Settings.
- `ETSY_URL`: your listing link. The demo banner becomes a link once you fill this in.
- `APP_URL`: the web address of the full app on Netlify. The PDFs link to it and the QR code opens it. Change it, then run `node build.js` and `node delivery/make-pdfs.js` again.

## What the buyer gets

Upload these 3 files from `release/` to the Etsy listing (no zip):

1. `START-HERE.pdf`: button and QR code to the app, 3 steps, good to know.
2. `Money-Planner-User-Guide.pdf`: every page with a screenshot, and common questions.
3. `Money-Planner-Offline.html`: the full app in one file for computers. Double-click to open. No internet, no install.

The app keeps data safe by asking the browser not to clear it (`navigator.storage.persist`) and by reminding the buyer to download a backup: 14 days after first use, then every 30 days.

## Uploading to Netlify Drop

Go to https://app.netlify.com/drop. Drag the **`app-full` folder** (not the zip) onto the page. Do the same with `app-demo` as a separate site.

## Before you list it on Etsy

- Say in the listing that AI helped make it (Etsy's rules).
- Write the buyer guide and instructions in your own words. The texts in the in-app "How it works" page (`GUIDE` in `app.js`) are a draft: rewrite them in your own words too.
- Use your own photos and mockups.
