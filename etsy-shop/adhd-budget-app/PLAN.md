# PLAN: ADHD Budget Planner App (working name: **QuietWins Money**)

Status: approved direction (13 Dec 2026). The user asked to rebuild the old Money Planner app with new colours and new features, using this brief, the competitor data and the Product Research PDF. Decisions marked **[decided]** can still be changed.

## 0. Decisions

| # | Decision | Choice |
|---|---|---|
| D1 | App name | **[decided, working name]** Set in `config/editions.json`, so it can change in one place. **QuietWins Money**, subtitle "ADHD Budget Planner". It matches the shop and the brand mark, and grows into "QuietWins Life" later. |
| D2 | Relation to the live Money Planner ($17.99) | **[decided]** The user asked for a rebuild of the old app. The new Full replaces it as v2 on the same listing, at the same price. It can import a v1 backup file, so current buyers keep their data. The old app stays online until v2 ships. |
| D3 | Where the code lives | **[decided]** A new folder `etsy-shop/adhd-budget-app/`. The v1 code is not changed. |
| D4 | Routing | **[decided]** A hash router (`#/home`, `#/plan`...). It works on static hosting and in the single-file edition. |
| D5 | UI font | **[decided]** **Nunito** (rounded, SIL OFL, from npm `@fontsource/nunito`, latin only, 400/600/800). **Atkinson Hyperlegible** is the Easy-read option. Both are bundled locally. Numbers use tabular figures. |
| D6 | Default mode after onboarding | **[decided]** **Simple mode.** A "Show everything" switch is in Settings, and a gentle prompt appears after 7 days of use. |
| D7 | Leftover at the end of a pay period | **[decided]** A friendly wrap-up card offers "Carry it over" (rollover into the next safe-to-spend), "Move to a pot", or "Let it go". The default if ignored is carry over. |
| D8 | Overspent categories | **[decided]** Categories are optional sub-limits **inside** safe-to-spend, not separate money. Safe-to-spend stays the one master number. |
| D9 | Sync between devices | **[decided]** No server sync, ever. Moving devices uses a backup file. Say this in the listing. |
| D11 | Listing angles from one build (Product Research PDF) | **[decided]** `build.js` can make "angle" builds: a default theme per colourway listing (pastel / neutral / dark low-stim) and a start screen per listing (for example a "Debt Payoff Tracker App" that opens on Debt). Each looks genuinely different in photos. |
| D12 | Timing | **[decided]** The "adhd budget planner" keyword is rising fast and January is the peak. Build Full + Demo first, Lite right after. |
| D13 | Negative safe-to-spend fixes | **[decided]** The two easy ways are (1) move money from a savings pot and (2) save a little less this paycheck, or pause extra debt this paycheck. "Lower a category" does not change the master number, because categories live inside safe-to-spend, so it is not offered. |
| D10 | Lite and Demo upsell links | **[needs you later]** The Full listing URL and the Lite listing URL go in `config/editions.json`. The app works with them empty. |

## 1. Information architecture

**Mobile:** a bottom tab bar with 5 tabs and a floating **+ Spent** button above it, bottom-right.

| Tab | Holds | Simple mode | Lite |
|---|---|---|---|
| **Home** (Today) | Safe-to-spend, per-day, money battery, payday countdown, next 3 bills, check-in, getting-started list, catch-up, backup reminder | ✓ | ✓ |
| **Plan** | Paychecks timeline · Bills (calendar / list) · Subscriptions check-up | Bills only | Bills only |
| **Spend** | Transactions · Categories (budgets, rollover, Cover it) · Park it (impulse wishlist) | Transactions + categories | Transactions + basic categories |
| **Goals** | Savings pots · Debt payoff | ✓ | Unlock cards |
| **More** | Money date · ADHD tax · Reward jar · Insights · Settings · Backup · Help/FAQ · Add to Home Screen guide | Settings, Backup, Help | Unlock cards for Full items |

**Tablet/desktop (≥ 900px):**
- A left sidebar with the same items and the brand at the top.
- The content area has 2 columns: Home shows the number and battery on the left, bills and check-in on the right.
- The + Spent button sits in the sidebar.

**Sheets (bottom sheets on phone, centred dialogs on desktop):**
- Quick log keypad
- add/edit bill, pot, debt, category
- Cover it
- catch-up
- confirm dialogs

## 2. Data model (IndexedDB `qwm-money`, schema v1)

All money is stored as **integer cents**. Dates are local `YYYY-MM-DD` strings; there are no Date objects in storage. Ids are short random strings. Each module owns its store(s).

| Store | Key | Fields |
|---|---|---|
| `meta` | `key` | `schemaVersion`, `installedAt`, `lastBackupAt`, `lastOpenAt`, `edition`, `sampleData` (bool) |
| `settings` | `'app'` | `currency` (ISO), `locale`, `weekStart` (0/1), `theme` (sage/peach/lavender/midnight), `mode` (light/dark/auto), `easyRead`, `textSize` (1/1.15/1.3), `reduceMotion`, `lowStim`, `simpleMode`, `focusMode`, `homeCards` [{id, hidden}], `menu` [{id, hidden}], `rewardGoal` {coins, label} |
| `pay` | `'schedule'` | `rhythm` (weekly/biweekly/semimonthly/monthly/irregular), `anchorDate` (a real payday), `semiDays` [1,15], `monthlyDay`, `usualAmount`, `weekendRule` (before/after/none) |
| `income` | `id` | `date`, `amount`, `note`, `kind` (paycheck/bonus/side/refund), `job` {potId?, debtId?, toSafe: bool} |
| `bills` | `id` | `name`, `emoji`, `amount`, `variable` (bool), `repeat` (weekly/biweekly/monthly/quarterly/yearly/once), `dueDay` / `anchorDate`, `isSubscription`, `subVerdict` (keep/cancel/null), `active` |
| `billPays` | `id` | `billId`, `dueDate`, `paidAt`, `amount` (real amount for variable bills), `paycheckOverride` (date of the paycheck it is assigned to after drag) |
| `categories` | `id` | `name`, `emoji`, `budget` (cents per period), `per` (period/month), `rollover` (bool), `order`, `archived` |
| `tx` | `id` | `date`, `amount` (positive = spend, negative = refund), `catId`, `note`, `splits` [{catId, amount}], `source` (manual/csv), `importKey` |
| `catMoves` | `id` | `periodStart`, `fromCat`, `toCat`, `amount` (Cover it) |
| `pots` | `id` | `name`, `emoji`, `target`, `targetDate`, `saved`, `perPaycheck` (auto or fixed), `archivedAt`, `history` [{date, amount}] |
| `debts` | `id` | `name`, `balance`, `apr` (basis points, e.g. 2499 = 24.99%), `minPayment`, `paidOffAt`, `payments` [{date, amount}] |
| `debtPlan` | `'plan'` | `method` (snowball/avalanche), `extraPerMonth` |
| `wishlist` | `id` | `name`, `amount`, `parkedAt`, `decision` (bought/let-go/null), `decidedAt` |
| `adhdTax` | `id` | `date`, `amount`, `kind` (late fee/forgotten sub/impulse regret/lost item/other), `note` |
| `checkins` | `date` | `answer` (nope/logged), `at` |
| `jar` | `'jar'` | `coins`, `filledCount`, `log` [{date, reason}] |
| `moneyDates` | `id` | `date`, `stepsDone` [], `win` |
| `csvMaps` | `bankKey` | column mapping, remembered per header signature |

**Migrations:** `src/core/db.js` keeps `MIGRATIONS = {2: fn, 3: fn...}` and runs them in order on open. Each migration has a test that loads a v(n−1) fixture, migrates it and checks nothing is lost.

**Storage wrapper:** `get`, `put`, `del`, `all(store)`, `tx(stores, fn)`. It uses IndexedDB, with a localStorage JSON fallback that has the same API (for private-mode Safari). It calls `navigator.storage.persist()` after onboarding. In the Demo edition, an in-memory adapter has the same API.

## 3. Money engine (`src/engine/`, pure functions, no DOM, all tested)

| File | Exports |
|---|---|
| `money.js` | `toCents(str)` (parses "12.5", "$1,234.56", "1.234,56" by locale), `fmt(cents, currency, locale)`, `add`, `sub`, `splitEven(cents, n)` (exact, remainder spread) |
| `dates.js` | `today()`, `parse`, `iso`, `addDays`, `addMonths` (clamped to the month end), `daysBetween`, `isWeekend`; all local, with no UTC |
| `payPeriods.js` | `paydaysBetween(schedule, from, to)`, `currentPeriod(schedule, today)` → {start, nextPayday, days}, `nextPaydays(n)`, `bonusPaychecks(year)` (biweekly/weekly 3rd-paycheck months) |
| `bills.js` | `occurrences(bill, from, to)`, `dueInPeriod(bills, pays, period)`, `assignToPaychecks(bills, paydays)` (by due date, respecting overrides), `subscriptionTotals` |
| `safeToSpend.js` | `safeToSpend(state, today)` → {safe, perDay, daysLeft, income, rollover, bills, savings, extraDebt, spent, overBy}, `coverOptions(state, overBy)` → 2 suggestions (a pot with enough money, then a category with room) |
| `categories.js` | `categoryStatus(cat, tx, moves, period)` → budget, spent, left, rolledIn; `rolloverInto(nextPeriod)` |
| `debt.js` | `payoffPlan(debts, method, extra)` → months[], debtFreeDate, totalInterest; `compareToMinimums`; monthly interest is computed in cents with round-half-even, and every loop has a safety cap |
| `pots.js` | `perPaycheck(pot, paydaysUntilTarget)` (ceil to cents), `progress`, `useAgain(pot)` |
| `streaks.js` | `noSpendStreak(checkins, today, restDaysPerWeek = 1)`, `missedDays(lastOpenAt, today)` |
| `insights.js` | `periodCompare`, `byCategory`, `monthReview` |

**Safe-to-spend (the formula from the brief):**

```
safe = periodIncome + rolloverIn − billsDueThisPeriod(paid + unpaid)
       − savingsPlannedThisPeriod − extraDebtPlannedThisPeriod − flexibleSpentThisPeriod
perDay = max(0, safe) / max(1, daysUntilNextPayday)
```

- `periodIncome` is the income logged in the period. If nothing has been logged yet, it is the expected `usualAmount` (shown as "expected").
- Irregular income has no expected amount: only logged income counts.
- `perDay` is floor-divided to cents, so the shown total never exceeds the real one.

## 4. Screens (each has a real empty state, sample-data state and dark mode)

1. **Onboarding (6 steps, under 2 min)**
   - Welcome, with the line "Budgeting for ADHD brains. One number. No guilt." and two buttons: Set up mine / Explore with sample data.
   - Currency.
   - Pay rhythm, as 5 big cards.
   - Next payday and usual amount, with a calendar chip row for the next 14 days.
   - Bills: quick-add chips with amount and due day; "Skip, I'll do it later".
   - Theme picker with a live mini-Home preview.
   - Home with the number already calculated, plus the Getting started checklist (4 items).
2. **Home**
   - The number, "about $X/day for N days", the battery, "Payday in 4 days".
   - Due-tomorrow chips and the next 3 bills with Paid toggles.
   - Check-in card, Getting started, backup reminder (more than 14 days), period wrap-up, catch-up sheet.
   - Cards can be reordered and hidden.
3. **Quick log**
   - The keypad opens straight away.
   - Tap 1 = amount, tap 2 = category chip (the last 6 used first), tap 3 = Done.
   - A note and the date are optional below.
   - Undo toast.
4. **Bills**: a month calendar with dots, a list, add/edit sheet, variable "type the real amount", and Paid toggles.
5. **Subscriptions check-up**: monthly and yearly totals, with Keep / Cancel per item.
6. **Paycheck plan**
   - The next 3–6 paychecks as cards: bills, savings and debt covered, and what's left.
   - Drag a bill between paychecks. Keyboard alternative: a "Move to…" menu.
   - Bonus paycheck card: "Give this paycheck a job?"
   - "Log money in" for irregular income.
7. **Categories**: budget per period or month, rollover switch, progress bars, **Cover it** sheet, emoji picker.
8. **Transactions**: search, filter chips, edit, delete (with undo), refund, split, CSV import wizard (map columns once) and CSV export.
9. **Debt payoff**
   - Debt list, Snowball/Avalanche toggle with a one-line explanation each.
   - Debt-free date, total interest, interest saved, month-by-month plan.
   - "What if I pay $X more?" slider.
   - Confetti and a "You did it" card.
10. **Savings pots**: ring, "$X per paycheck to get there", add money, finished → Archive or Use again.
11. **Park it (impulse pause)**: add item, 48-hour countdown, "Still want it?" Bought / Let it go, and "Saved by waiting: $X".
12. **ADHD tax**: a log with kinds, "ADHD tax this month: $37", and a calm pattern line ("Most of it was late fees. Want a bill reminder chip?").
13. **Reward jar**: coins from check-ins and paid bills, a coin-drop animation, and the user's own "full jar means…".
14. **Weekly money date**: a 10-minute timer ring and 4 steps (check bills, log missed spends, move leftovers, one win), with body-double copy.
15. **Insights**: this period vs last, a category donut, Month in review with a "Save as image" canvas export.
16. **Settings**: currency, rhythm, week start, theme and mode, easy-read, text size, reduce motion, low-stim, modules show/hide and reorder, backup/restore, CSV export, clear all, import v1 backup.
17. **Help/FAQ** and **Add to Home Screen** guide (iPhone and Android drawings in SVG).
18. **Lite unlock cards**: one line of benefit and a "See the full app" button. Never a pop-up.

## 5. Design system

- **Tokens per theme:** `--bg --surface --surface-2 --text --text-muted --primary --primary-contrast --good --attention --info --border --chart-1..6`, plus `--radius: 18px` and spacing on a 4px scale.
- **Contrast is checked by `scripts/contrast.js`.** It fails the build if any text/background pair in any theme is below AA (4.5, or 3.0 for large text and UI parts).

**Starting palettes (original; they will be tuned by the contrast script):**

| Theme | Light bg / primary / accent | Dark bg / primary / accent |
|---|---|---|
| Sage Linen (default) | #F7F4EE / #4B7760 sage / #E7D6B3 sand | #141A17 / #8FC2A3 / #D9C08F |
| Peach Sorbet | #FFF7F2 / #B95A3C peach-coral / #C9B8EE lilac | #1D1517 / #F2A88E / #C3B2F0 |
| Lavender Haze | #F7F5FC / #6650B5 violet / #BFE9DB mint | #16141F / #B7A6F2 / #86D9C2 |
| Midnight Calm (dark-first) | #F2F6F9 / #137A70 teal / #E7A24F amber | #0E1520 / #52C4B3 / #F0B56A |

- **"Attention" is always a warm amber or coral, never pure red.** "Good" is a sage or teal.
- **Components** (shown in `styleguide.html`, 4 themes × light/dark):
  - card, button (primary/soft/ghost), chip
  - keypad, ring, battery bar, list row, toggle
  - sheet/modal, toast, segmented control, empty state, unlock card
- **Motion:** 150–250ms ease-out, tick and coin-drop animations, `navigator.vibrate(10)` on success. All of it is off with reduced motion or low-stim.
- **Illustrations:** own simple SVG shapes (a sprout, coins, jar, calendar, battery) and emoji for categories.

## 6. Editions and build

- **`build.js` (Node, no dependencies):**
  - copies `src/` to `dist/{full,lite,demo}/` and writes `config.js` with `EDITION`
  - stamps the service-worker cache version
  - writes the manifest name for each edition
- **Single-file offline edition:** `dist/offline/quietwins-money-offline.html`. A tiny module bundler in `build.js` wraps each ES module in a registry function, in dependency order. It inlines CSS and base64 fonts, and has no service worker. Storage is IndexedDB with the localStorage fallback (needed on `file://`).
- **Demo:** sample data, the in-memory store, and a small "Demo — changes are not saved" banner with a link to the Full listing.
- **Lite:** the same app. Full-only modules render their unlock card instead of the screen. Routes are guarded.
- **Screenshot mode:** `?shots=1&theme=lavender&mode=dark&screen=home` loads the polished sample data, hides the demo banner and freezes "today" to a fixed date, so screenshots repeat exactly.
- **Size budget:** under 300 KB before fonts. It is checked by the build, which prints the size of each output.
- **No external requests:** a Playwright test records every request and fails on any non-local URL.

## 7. Tests

- **`node --test tests/*.test.js`** covers:
  - money parse/format
  - pay periods for all 5 rhythms across month and year ends, leap years and Feb 29/30/31 anchors
  - bill occurrences
  - safe-to-spend, including the negative case and the cover options
  - rollover and Cover it
  - snowball and avalanche, checked against a hand-calculated case
  - pot per-paycheck
  - forgiving streaks and catch-up detection
  - migrations
  - backup round-trip (export → clear → import → deep-equal)
- **`tests/e2e.js` (Playwright, phone 390×844 and laptop 1440×900):**
  - onboarding under 2 min of steps
  - quick log in 3 taps
  - paid toggle, pots, debt slider, park it
  - offline reload
  - backup/restore
  - Lite and Demo rules
  - offline file
  - no console errors
  - no external requests
  - contrast and tap-target sizes (at least 44px)

## 8. Build order and checkpoints

| Step | What | Checkpoint shown to you |
|---|---|---|
| 1 | Engine + unit tests | Test report |
| 2 | Design system + `styleguide.html` (4 × 2 themes) | Screenshots of the styleguide in all themes. **Pause for your OK on the look.** |
| 3 | Storage wrapper, migrations, router, app shell, PWA (manifest, icons, SW) | — |
| 4 | Onboarding → Home → Quick log | Phone screenshots. **Pause for your OK.** |
| 5 | Bills + subscriptions → Paycheck plan | — |
| 6 | Categories + rollover + transactions + CSV | — |
| 7 | Debt → Savings pots | — |
| 8 | ADHD layer: park it, ADHD tax, streaks, jar, money date, focus mode, catch-up | Screenshots |
| 9 | Insights → Settings/backup/help | — |
| 10 | Editions (Lite/Demo), offline single file, screenshot mode | All builds pass e2e |
| 11 | README, GETTING-STARTED.md, SCREENSHOTS.md, final QA checklist | Final report |

After each step:
- run the tests
- check the console for errors
- check offline mode
- check contrast in light and dark
- count the taps for the main action (3 or fewer)
- commit
