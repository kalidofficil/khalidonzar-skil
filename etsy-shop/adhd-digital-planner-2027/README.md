# QuietWins Planner 2027 (ADHD-friendly digital planner)

Hyperlinked landscape PDF planner for GoodNotes, Notability, Xodo, Samsung Notes and other PDF apps.
Built from code (HTML/CSS printed to PDF by Chromium), so every tab and button is a working PDF link.

- `node build.mjs`: all 20 PDFs into `dist/` (5 colours × 4 editions). `node build.mjs sage dated-mon` builds one.
- `node package.mjs`: the buyer guide PDF plus 5 zips in `release/` (one per colour: 4 editions and the guide, about 11 MB each, under Etsy's 20 MB per file).
- `python3 verify_links.py dist/*.pdf`: checks that every link points to a real page.

Colours: Calm Sage, Warm Oat, Dusk Blue, Soft Lavender, Midnight (dark).
Editions: 2027 Monday start, 2027 Sunday start (both with a bonus Dec 2026), Undated Monday, Undated Sunday.

Contents (93 spreads dated / 87 undated): cover, start-here index, year at a glance, year goals and key dates,
13 month spreads (calendar, month's 3, dates and bills, habits, review), 57 week spreads (this week's 3,
not this week, 7 days with "one thing", brain dump, wins), and a toolkit: Today page, brain dump and sort,
make it smaller and time guess log, dopamine menu and stuck list, routines, weekly reset and review,
rough day plan, habit tracker, wins jar and done list, monthly budget and bills, subscriptions and
48-hour impulse pause, project and waiting on, things to remember and ideas, meal plan and groceries,
ten-minute tidy and home upkeep, stickers, notes (lined, dot, grid, blank).

ADHD-friendly wording only; no medical claims. Our own design and text; competitors were used for research only.
