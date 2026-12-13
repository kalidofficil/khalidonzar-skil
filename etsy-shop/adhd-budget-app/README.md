# QuietWins Money: ADHD Budget Planner app (v2)

This is the new version of the Money Planner app sold in the QuietWinsMoney Etsy shop. It is ADHD-friendly: it shows one number, **safe to spend until payday**, and keeps everything else one tap away.

- **Private.** Data stays on the device, in IndexedDB. There is no account, no bank login, no tracking and no calls to other sites.
- **Offline.** It works offline after the first visit (service worker). A one-file copy also opens straight from disk.
- **Phone and laptop.** Phones get a tab bar and a "Spent" button. Laptops get a side rail and two-column pages.
- **4 colour themes × light/dark:** Sage, Peach, Lavender and Midnight. It also has an easy-read font, 3 text sizes, low-stim and reduce-motion modes. Every theme passes WCAG AA contrast.

## What it does

| Tab | Inside |
|---|---|
| **Home** | Safe to spend until payday, per day, money battery, days-to-payday ring, next bills, daily check-in, goals, reward jar, catch-up after time away, focus mode, simple mode |
| **Plan** | Paycheck plan (which bills each paycheck pays, drag a bill to another paycheck), bill calendar, subscriptions with Keep / Cancel |
| **Spend** | Quick log in 3 taps (keypad), search, split spends, categories with rollover and "Cover it", CSV import and export, Park it (the 48-hour pause for impulse buys) |
| **Goals** | Savings pots (amount per paycheck, full-by date), debt payoff with snowball / avalanche, extra-payment slider, debt-free date chart |
| **More** | Insights (this paycheck vs last, donut, month in review as an image), ADHD tax tracker, reward jar, 10-minute money date, settings, backup / restore, `.ics` bill reminders, help |

**Editions**

- **Full:** everything.
- **Lite:** the core (number, bills, plan, spending, categories, pots). Full-only screens show a calm unlock card, never a pop-up.
- **Demo:** sample data in memory. Nothing is saved. It shows a small banner.

**Money Planner v1 buyers.** v2 can bring their data in, in two ways:
- If v2 is hosted on the same site as v1, the welcome screen offers "Bring my data in".
- Settings → Restore also accepts a v1 backup file.

## Folders

| Folder | What it is |
|---|---|
| `src/` | **The one copy of the code.** Fix things here only. Plain ES modules, no framework, no dependencies. |
| `src/engine/` | Money maths with no page code: pay periods, bills, safe-to-spend, pots, debt payoff, categories, ADHD helpers, insights |
| `src/core/` | Storage (IndexedDB, with a localStorage fallback and an in-memory store for the demo), state, migrations, sample data |
| `src/screens/` | One file per screen |
| `src/ui/` | Icons, render helpers, sheets and toasts |
| `src/styles/` | `tokens.css` (themes), `base.css`, `components.css`, `screens.css` |
| `config/editions.json` | App name, Etsy links, editions and listing angles |
| `dist/` | Made by `node build.js`. Not in git. |
| `release/` | Made by `node build.js`: the 3 zips for Netlify Drop and `QuietWins-Money-Offline.html` for buyers. Made by `node delivery/make-pdfs.js`: `QuietWins-Money-Your-App-Link.pdf` and `QuietWins-Money-Guide.pdf` |
| `scripts/` | Dev server, screenshots, contrast check, icon maker |
| `tests/` | Unit tests, the browser test and the editions test |
| `delivery/` | Listing photos, videos and pins, made from real screenshots: `make-photos.js`, `make-videos.js` and `make-premium-videos.js` (need ffmpeg), `make-pins.js` and `make-premium-pins.js`, plus `brand.js`, `desk.js` (cover desk props), `shots.js` and `motion.js` |
| `listing-photos/` | The 20 Etsy photos (3000 x 2250) |
| `listing-videos/` | `etsy-listing-video.mp4` (15 s, 4:3) and `social-vertical-video.mp4` (22 s, 9:16), no sound |
| `pinterest/` | 15 pins (2000 x 3000): pins 1-6 sage, pins 7-15 premium warm and `pins.md` |
| `LISTING.md` | Etsy title, 13 tags, description, photo order, settings and price, ready to copy |

## Commands (run inside this folder)

Build everything (`dist/` and `release/`):

```bash
node build.js
```

Unit tests (money maths, pay periods, bills, debt, v1 import):

```bash
npm test
```

Browser test of the app. It covers onboarding, quick log, bills, pots, debt, Park it, backup, reload, v1 import, tap-target size, no console errors and no outside requests:

```bash
node tests/e2e.js
```

The same test against the built Full app:

```bash
node tests/e2e.js dist/full
```

Editions test. It covers Lite unlock cards, Demo not saving, offline reload, the one-file offline copy and the angle builds:

```bash
npm run editions
```

Colour contrast in all 8 themes:

```bash
node scripts/contrast.js
```

Run it locally at http://localhost:5173/:

```bash
node scripts/serve.js src 5173
```

## Listing photos, videos and pins

These commands remake them from the app as it is now:

```bash
node delivery/make-photos.js
```

```bash
node delivery/make-videos.js
node delivery/make-premium-videos.js     # warm premium cut: etsy-video-premium.mp4 + social-vertical-premium.mp4
```

```bash
node delivery/make-pins.js
node delivery/make-premium-pins.js       # warm premium set: pin-07 to pin-15
```

The buyer PDFs (link, QR code and guide):

```bash
node delivery/make-pdfs.js
```

Screenshots are cached in `delivery/.cache/`. Delete that folder after changing the app.

## Listing angles

`config/editions.json` → `angles` makes extra builds in `dist/angles/`. Each one is the same app with a different default theme or start screen, for separate Etsy listings:

| Angle | Look | Opens on |
|---|---|---|
| `pastel` | Lavender, light | Home |
| `neutral` | Sage, light | Home |
| `dark` | Midnight, dark | Home |
| `debt` | Peach, light | Debt payoff |

## Settings to fill in later

In `config/editions.json`:
- `links.full`: the Full listing URL on Etsy. The Demo banner and the Lite unlock cards link to it. Until the v2 listing is published it points to the shop. v1 (listing 4637356268) is a separate product.
- `links.lite`: the Lite listing URL. Leave it empty until a Lite listing exists. Until then, Lite unlock cards show "In the Full app" with no link.
- `hosting.full` and `hosting.demo`: where the apps are hosted. Only the buyer PDFs use them, through `delivery/make-pdfs.js`. They are never put into the app code, so the Demo can't reveal the Full app's address.

Then run `node build.js` again.

## Uploading to Netlify Drop

1. Go to https://app.netlify.com/drop.
2. Drag the **`dist/full` folder** onto the page. Rename the new site to `quietwins-budget-app`. The v1 sites stay as they are.
3. Do the same with `dist/demo`, named `quietwins-adhd-budget-demo`.

You can also unzip `release/QuietWins-Money-full.zip` and drop the unzipped folder.

## Before you list it on Etsy

- Say in the listing that AI helped make it (Etsy's rules).
- Use only real screenshots of the app in mockups (see `SCREENSHOTS.md`).
- Say "ADHD-friendly". Make no medical claims.
