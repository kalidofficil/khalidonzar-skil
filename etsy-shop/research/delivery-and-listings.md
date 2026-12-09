# How Etsy budget apps are delivered and listed

Data pulled 2026-12-09. Sources: eRank keyword top listings ("budget app", "budget web app", "digital budget planner"), eRank listing details, and ProfitTree sales estimates. ProfitTree and eRank sales numbers are estimates, not Etsy's own figures.

## The market in numbers ("budget app", ProfitTree)

- 183 listings from 131 shops. About 2,000 sales a month, about $40,000 a month in total.
- Price for one app: mostly $10 to $27. Bundles: $35 to $70.
- All listings deliver instantly (0 days processing).
- Category used by almost everyone: Paper & Party Supplies > Paper > Stationery > Design & Templates > Templates > Personal Finance Templates.

### Best sellers

| Shop | Price | Sales a month (est.) | Reviews | How the buyer gets it |
|---|---|---|---|---|
| MasterMoneyBudget | $15.99 | 225 | 41, 5.0 | PDF. Inside: the online app link and a download of an offline HTML copy (computer only). |
| FrameworkPlanningCo (life planner) | $32.45, often 55% off | 152 | 11, 5.0 | PDF. Buyer makes an account with email and unlocks it with the Etsy order number. Syncs devices (needs a server). |
| templatesbygabi | about $21, 35% off | 136 | 10, 5.0 | PDF. Inside: link to a download folder (blank HTML + demo HTML), link to the online version with an account, and a guide. |
| TheLittleMachines | about $27 CAD | 82 | 47, 4.66 | 2 PDFs: a one-page START HERE with a big button to the app, and a visual how-to guide. No code, no login. |
| FutureYouThanksYou | $18.98 | 72 | 8, 4.5 | 5 files: the HTML app, Quick Start PDF, full user guide PDF, PDF with video links, ZIP with backup instructions. Computer only. "Licensed to" the buyer's name. |
| EzPlanningStudio | about $35, 30% off | 52 | 15, 4.87 | Activation code + HTML file + installable app link + setup steps. |

### Newer listings, same patterns

- **SoomStudioCo** ($23): 1 PDF with a private app link and an unlock code. Demo allows 10 changes. Free updates.
- **TrueSum** ($14.90): 8-page Quick Start PDF with the app link, plus the app as an HTML file in a ZIP.
- **TheOldestSisterCo** (bundle, about $35 CAD): 2-page PDF with an "OPEN MY TOOL" button and a QR code.
- **CalmDeskApps** (7 apps, $69.99): a 1-page PDF that links to a "hub" PDF. Each demo allows 15 edits.
- **ClearPlansCo** ($9.99): the HTML file plus a 2-page START HERE PDF. Computer only.
- **JPSDigitalPages** ($16.99): the HTML file, README.txt and LICENCE.txt.

## The 4 ways sellers deliver

1. **PDF with a link to a hosted app.** This is what we planned.
   - Works on phone and computer.
   - Updates reach every buyer.
   - Risk: a buyer can share the link. Some sellers add an unlock code; the best-reviewed one (TheLittleMachines) does not.
2. **HTML file only.** The buyer double-clicks it on a computer.
   - Simple, and no hosting is needed.
   - Usually "computer only", which loses phone buyers.
3. **Both: a PDF with the online link plus an offline HTML copy.** The #1 seller and #3 seller do this.
   - Buyers get a choice, and the listing can say "online + offline".
4. **Account with sync** (email login, server database).
   - Strongest feature, but it needs a backend, privacy work and costs. Not for now.

## Etsy rules that matter

- Up to 5 files per listing, 20MB each. A ZIP counts as one file. ([Etsy help](https://help.etsy.com/hc/en-us/articles/115015628347-How-to-Add-Files-to-a-Digital-Listing))
- Links in a listing description are not clickable. Sellers write "copy and paste the link".
- Almost every top listing says: digital, nothing ships; all sales final, but message us and we will help; not financial advice; personal-use licence.
- The best sellers state that AI helped (Etsy requires disclosure).

## How the best listings are built (in this order)

1. **TRY THE FREE DEMO** link in the first lines.
2. One line: what it is, and "a real app, not a spreadsheet or printable".
3. Who it is for (ADHD-friendly, paycheck to paycheck, beginners).
4. Features in short groups with headings.
5. **WHAT YOU RECEIVE**: list every file by name.
6. **HOW IT WORKS**: 3 or 4 numbered steps.
7. **WORKS ON**: iPhone (Safari), Android (Chrome), Mac and Windows.
8. **PRIVATE**: no account, no bank login, data stays on the device, make backups.
9. **GOOD TO KNOW**:
   - each device keeps its own data
   - clearing browser data erases it
   - on iPhone, add it to the Home Screen
10. Licence, AI disclosure, and "message me, I reply fast".
11. Links to the shop's other listings.

Other patterns:
- Titles start with the main search words, e.g. "ADHD Budget Planner App", "Budget App", "No Subscription", "Offline", "Phone and Computer".
- 10 to 20 photos.
- All 13 tags are used.

## What fits our app

Our app is a PWA hosted on Netlify. It also opens from a downloaded folder, which was tested: the data stays after a reload. Only the fonts do not load from a local file, so it falls back to system fonts. Inlining the fonts would fix that.

Suggested files for the Etsy listing (5 max):
1. `START-HERE.pdf`: one page. A big button and a QR code to the full app, 3 steps, and "Add to Home Screen" for iPhone and Android.
2. `User-Guide.pdf`: a visual walkthrough of each screen, made from our screenshots.
3. `Money-Planner-offline.zip`: the full app for a computer, with no internet needed.
4. (Optional) `Licence-and-backup.pdf`: personal-use rules and how to back up.

Open questions for the owner:
- **Unlock code or not?** A code stops link sharing but adds a step. The best-reviewed seller uses none.
- **Price:** $14 to $19 fits the market. A launch discount is common.
