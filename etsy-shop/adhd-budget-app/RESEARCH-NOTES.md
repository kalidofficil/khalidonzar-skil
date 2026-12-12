# Research notes: ADHD budget planner app (Dec 2026)

## How this was researched

- **Demos could not be opened.** None of the six demo links opened from the build environment: hummingday-demo.pages.dev, the two NovaTrack demos, bloom/vita.proverbs16byem.com and tinyurl.com. The environment's network does not allow those hosts.
- **Listing data instead.** The full listing descriptions, tags, prices and estimated sales came from eRank for:
  - FrameworkPlanningCo 4599889742
  - TabulaaStudio / Hummingday 4585009119
  - ThePlanParlour / The Money Edit 4618348724
  - NovaTrackClub budget app 4609358507
- **Plus the brief.** The brief's notes and our own live app (QuietWinsMoney Money Planner, `../money-planner-app`) filled in the rest.
- **Nothing copied.** No code, screens, wording, names or palettes were taken from competitors. Only lessons.

## Competitors: what works, what feels heavy

### FrameworkPlanningCo: ADHD Ultimate Life Planner ($32.45, ~178 sales in 53 days, 459 favourites)

**Works**
- "A real app, not a spreadsheet."
- Strong ADHD promises: gentle nudges instead of guilt, "no streaks to break".
- Personalisation sells:
  - 6 themes × light/dark
  - calm mode, bigger text, easy-read font
  - hide or reorder hubs and Home cards
  - guided tours
- Money hub features worth noting:
  - "budget battery"
  - ADHD tax tracker
  - impulse wishlist and no-spend days
  - savings jars
  - snowball/avalanche

**Heavy**
- 10 hubs, 60 pages. Money is 1 hub of 10.
- Needs an email account, an Etsy order number and the internet to start. Delivery is slower and less private.
- The price is high. It proves buyers pay $30+ for polish, but the breadth is the opposite of "one thing".

### TabulaaStudio: Hummingday ($14–18.50, ~142 sales, listing grade A, 2.1% conversion)

**Works (the best ADHD UX in the niche)**
- "Just one thing" picked by energy, with "Not this one".
- Tiny steps, and a focus ring that shrinks.
- Gentle catch-up with **Today / Tomorrow / Next week / Let it go**, and "no red, no guilt counts".
- Forgiving streaks: 1 free rest day a week.
- A reward jar where you set what a full jar is worth.
- Focus mode, and a sample household cleared in one tap.
- Private by design: no account, no tracking, offline edition file, FAQ-style description, "tested on" list.

**Heavy / gaps**
- Money is basic and **month-based**: "left this month and per week". There is no paycheck logic, no bills by paycheck, no rollover and no ADHD tax.

### ThePlanParlour: The Money Edit (AUD 52 ≈ $34, high favourites but few sales)

**Works (the deepest money logic)**
- Budgeting:
  - budget by paycheck or by month
  - one safe-to-spend number
  - bonus paychecks ("give it a job")
  - irregular income "give it a job when it lands"
  - variable bills (best guess, then the real amount)
- Categories:
  - rollover budgeting with "Cover it"
  - zero-based or 50/30/20
  - sinking funds with "Use again"
- Tools:
  - CSV import that learns categories
  - 12-month look-ahead with what-ifs
  - "Can we afford it?"
- Setup and look:
  - a 3-minute quick setup and a checklist
  - a backup reminder every 2 weeks
  - named colourways

**Heavy**
- 15 pages and AU-first wording (fortnightly, rego).
- A long, dense description.
- Optional server sync adds complexity and caveats.
- Too much for an overwhelmed ADHD brain on day one.
- Not ADHD-first: no impulse pause, no ADHD tax, no check-in or streak forgiveness.

### NovaTrackClub: ADHD Budget Planner App ($16.36, ~18 sales, 2.4% conversion)

**Works**
- Free demo link.
- Pastel look, 24-hour impulse pause, snowball/avalanche, backup/restore.
- "One manageable step at a time" tone.

**Heavy**
- 12 branded modules ("Bill Radar", "Impulse Lab", "Dream Vault", "Money Map"...). That is many names to learn.
- A wallet/accounts-first model (transfers between accounts) means more bookkeeping.
- There is no single safe-to-spend number. The description is very long and generic.
- Pastel only, no strong dark theme. Easy to beat.

### Our own live app: QuietWinsMoney Money Planner ($17.99)

**Has**
- Home, spending, bills, paycheck plan, envelopes with rollover, calendar, savings, goals, debt, reports.
- 5 themes + dark, PIN, backup, offline file, demo with a change counter.

**Limits that the new app fixes**
- Data and logic:
  - localStorage only
  - floats converted to cents at the edges
  - no ES modules
- Structure:
  - month/calendar-first rather than one daily number
  - no Lite edition
- Missing ADHD features: no ADHD layer (impulse park, ADHD tax, check-in, reward jar, money date) and no "gentle catch-up".

## Market signals

- "adhd budget planner" searches rose from ~1.1k to ~4.3k a month (Jul → Nov 2026).
- Spreadsheet best-sellers at $3.88 (LyricalLabs ~385 sales) show demand for a cheap, simple ADHD budget. That is why Lite at $4.99 exists.
- HeyMorning's dark mode version sells ~1,312. A great dark theme is a product in itself.
- Miniprintsandapps (cheap, early, plainer) is declining as better-designed apps arrive. Quality wins.

## The gaps we fill

1. **Budget-first and ADHD-deep.** Money is the whole app, and ADHD support is built into every money action: park it, check in, catch up, jar, money date.
2. **Paycheck-first, US-first.** Paycheck, biweekly, rent, car payment, credit card. Other currencies are in Settings.
3. **One number, 30 seconds a day.** Safe to spend until payday, plus a 3-tap log and a 1-tap "Nope" check-in.
4. **Instant and private.** No account, no login, no bank, no server, no tracking. Works offline, with an offline single-file edition.
5. **Simple first, depth on request.** Simple mode by default after onboarding; Full mode reveals paycheck plan, rollover, CSV and insights.
6. **Gorgeous on a phone, dark mode done right.** 4 named themes × light/dark, each good enough to be its own listing photo set.
7. **Guilt-free language everywhere.** "Oops", "Let it go" and "You're $40 over. Here are 2 easy ways to cover it." No red.
8. **Three price points from one codebase.**
   - Lite $4.99 catches spreadsheet-price shoppers.
   - Full $17.99 matches proven ADHD-app prices.
   - Demo is free.

## Lessons to apply to the listing (not the app)

- Put the demo link in the first line of the description, and say "Try it free before you buy".
- Use an FAQ block. Include "What you get / Works with / Private by design", and a "tested on" list with only what we really tested.
- Say plainly what is not included: no bank sync, no cloud sync (backup file instead), no push notifications.
