# 2 planner pins: AI desk scenes with the real planner pages

The two scenes were made on Higgsfield. Their tablets showed made-up planner pages, so we replaced the screens
with the **real** 2027 planner spreads (Blush colour, landscape, the same HTML as the PDF):
`comp.py` warps the page onto the hand-picked screen corners. Rebuild: `node render.mjs`, then the two
`comp.py` lines at the bottom of this file.

Link for both pins: **https://www.etsy.com/listing/4639690279** (ADHD Digital Planner 2027)
Board: **Digital Planner 2027** (or your ADHD planner board). Upload as 3:4 (1500 × 2000), that's fine on Pinterest.

---

## Pin A · `pin-a-month.jpg` (monthly spread, March)

**Title (≤100)**
2027 Digital Planner for GoodNotes: ADHD-Friendly Monthly Spread with Habits

**Description (≤500)**
Plan your month in one calm view. This 2027 digital planner has a hyperlinked monthly spread with your month's top 3, dates and bills, a habit tracker and "what worked" notes, plus tabs to every month. Made ADHD-friendly for GoodNotes, Notability, iPad and Android tablets. Undated version and dark mode included. Desk scene made with AI; the planner pages on the screen are the real pages you download.

**Alt text**
A tablet on a cream desk showing the 2027 digital planner's March monthly spread in soft pink, with handwritten dates, a top 3 list and a habit tracker, next to a latte and a lilac stylus.

**Keywords to keep in mind:** digital planner, 2027 planner, goodnotes planner, adhd planner, monthly planner, habit tracker

---

## Pin B · `pin-b-week.jpg` (weekly spread, Week 12)

**Title (≤100)**
ADHD Weekly Planner 2027: One Thing a Day, Brain Dump and Wins (GoodNotes)

**Description (≤500)**
A weekly planner that doesn't overwhelm you. Each day has one main thing to do, there's a "this week's 3" list, a "not this week" list for everything that can wait, a brain dump and a wins box. It's part of our hyperlinked 2027 ADHD digital planner for GoodNotes, iPad and Android, with dated and undated versions. Scene made with AI; the planner pages on the screen are the real pages you download.

**Alt text**
A tablet on a linen table runner showing the 2027 ADHD digital planner's weekly spread in soft pink, with one main task for each day, a brain dump and a wins box, beside a lilac stylus and a coffee cup.

**Keywords to keep in mind:** adhd planner, weekly planner, digital planner 2027, brain dump, goodnotes planner, adhd weekly planner

---

## Upload tips
- Pinterest may add its own "AI modified" label: that's fine, and the description already says it.
- Post them on different days (A first, B 2-3 days later), not at the same time.
- Paste the link in the **link** field, not only in the description.

```
python3 -I comp.py src/scene-a-desk-month.webp pages/month-blush.jpg pin-a-month.jpg 164,1188 931,824 1340,1221 550,1695
python3 -I comp.py src/scene-b-linen-month.webp pages/week-blush.jpg pin-b-week.jpg 526,795 1235,1044 962,1543 184,1206
```
