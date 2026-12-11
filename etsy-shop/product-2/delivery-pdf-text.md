# Delivery: what the buyer downloads

What the top sellers send (checked 11 Dec 2026): almost all send a PDF with a Google Sheets "Make a copy" link plus the Excel file. The best sellers add something extra: a video walkthrough, a blank and an example copy, or a small gift. Our package does all three: blank and example copies, 4 bonus printables, and the video once you record it.

## The 5 Etsy files (Etsy allows 5)

| File | What it is |
|---|---|
| `START-HERE.pdf` | 6 pages: guide with the 4 Google Sheets links, 3 setup steps, tips, then 4 bonus printables (made by `make_start_here.js` + `printables.js`) |
| `Cozy-Paycheck-Budget-2027.xlsx` | Blush, with example numbers |
| `Cozy-Paycheck-Budget-2027-Blank.xlsx` | Blush, blank (category names kept, no amounts) |
| `Cozy-Paycheck-Budget-2027-Cozy-Night.xlsx` | Cozy Night, with example numbers |
| `Cozy-Paycheck-Budget-2027-Cozy-Night-Blank.xlsx` | Cozy Night, blank |

Upload them as 5 separate files, no zip.

## How to make the 4 "Make a copy" links (for you, not the buyer)

Do this once for each of the 4 .xlsx files.

1. Open Google Drive (drive.google.com) and drag in the .xlsx file.
2. Right-click the file → **Open with → Google Sheets**.
3. In Sheets: **File → Save as Google Sheets**. Use this new copy from now on.
4. Look at every tab once. Check that Today shows numbers (or the "open Setup to start" message in the blank copy), not errors.
5. **Share** (top right) → General access → **Anyone with the link** → **Viewer** → Copy link.
6. In the link, replace everything from `/edit` to the end with `/copy`.
   Example: `https://docs.google.com/spreadsheets/d/ABC123/edit?usp=sharing` → `https://docs.google.com/spreadsheets/d/ABC123/copy`
7. Open the `/copy` link in a private window to test. You should see a **Make a copy** button.

Then send me the 4 links (and the video link if you have one), or paste them into `links.json` and run:

```bash
node make_start_here.js
```

Until all 4 links are in, the PDF shows dashed "link goes here" boxes and a DRAFT tag. Do not upload a DRAFT PDF to Etsy.

## The text in START-HERE.pdf

**Page 1 · Start here**
- Your Cozy Paycheck Budget is ready. Thank you for your order. You are three small steps away from knowing what is safe to spend until payday.
- **1 · Get your copy in Google Sheets:** two cards (Blush, Cozy Night), each with "With example numbers" and "Blank copy". Google asks you to Make a copy; you need a free Google account; on a phone use the Google Sheets app. Not sure which? Start with example numbers, then make a blank copy for real.
- **2 · Set it up (about 10 minutes):** Setup tab → Bills and Debt Payoff tabs → each day, open Today and add spends to the Money Log.
- Prefer Excel? (Excel 2010 or newer) · Keep this PDF · Rather watch? (only if a video link is set)

**Page 2 · Good to know**
- What is in your download (the 5 files)
- A paycheck was different? · Leftover money rolls over · Costs with no fixed date · Your currency (12 built in, message for another) · Next year too · An emoji looks like a box? · Your numbers are private · Need a hand? · Your licence
- This planner is a budgeting tool, not financial, tax or legal advice.

**Pages 3 to 6 · Bonus printables** (white pages, print-friendly)
- No-spend days: 31 circles to colour, a goal, a reward, money kept
- Bill checklist: 22 bills × 12 months of tick boxes
- Paycheck plan: one page per paycheck, bills list, the math down to "safe per day", one small win
- Savings jars: 6 jars split into 10 parts to colour in
