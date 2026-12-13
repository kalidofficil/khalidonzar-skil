# QuietWins Planner 2027 (ADHD-friendly digital planner)

Hyperlinked landscape PDF planner for GoodNotes, Notability, Xodo, Samsung Notes and other PDF apps.
Built from code (HTML/CSS printed to PDF by Chromium), so every tab and button is a working PDF link.

- `node build.mjs`: all 20 PDFs into `dist/` (5 colours × 4 editions). `node build.mjs sage dated-mon` builds one.
- `node package.mjs`: the buyer guide PDF plus 5 zips in `release/` (one per colour: 4 editions and the guide, about 11 MB each, under Etsy's 20 MB per file).
- `python3 verify_links.py dist/*.pdf`: checks that every link points to a real page.

Colours: Blush, Rose, Berry, Plum, Plum Night (dark).
Editions: 2027 Monday start, 2027 Sunday start (both with a bonus Dec 2026), Undated Monday, Undated Sunday.

Contents (2027: 343 pages, about 10,400 links. Undated: 109 pages):
- Cover, start-here index, year at a glance (tap a day to open it), year goals and key dates
- 13 month spreads (Dec 2026 bonus + 2027) and 57 week spreads
- Dated editions: a daily page for every day from Nov 30 2026 to Jan 2 2028 (two days per spread,
  4 spreads per week, the last one with week notes). Each day: the one thing, time blocks 6am-11pm,
  top 3, basics (water, food, move, rest, meds/vitamins), brain dump, spent today, one win
- Toolkit of 32 tools in 6 groups: plan your day, focus & feelings, habits & rest, money, life admin,
  notes & extras (incl. focus sessions, body doubling, energy budget, year in pixels, sleep and water,
  journal prompts, savings and sinking funds, debt payoff and spending log, goals and 30-day challenge,
  appointments and important info, lists, week templates, Cornell and meeting notes, 6 custom sections,
  2 sticker spreads, 4 extra covers)

Size trick: the frame (top bar, tabs, paper) and the lines and boxes of week and day pages are drawn once
and shared by every page (`merge_layers.py`), so a 343-page PDF is about 4.8 MB.

ADHD-friendly wording only; no medical claims. Our own design and text; competitors were used for research only.
