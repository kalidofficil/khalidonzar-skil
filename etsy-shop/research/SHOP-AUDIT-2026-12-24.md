# QuietWinsMoney — Full shop audit (17 listings), before Etsy Ads

Date: 2026-12-23/24. Sources: eRank listing data + `get_bulk_keyword_stats` (all 113 tags in the shop),
eRank Related Searches, Shop Manager stats screenshot (Nov 24 – Dec 23).
**Rule used everywhere:** every search number below is measured by eRank (avg monthly Etsy searches).
"<20" means eRank shows less than 20 or Unknown. Nothing is estimated.

---

## 0. Shop-level numbers (measured)

| Metric | Value |
|---|---|
| Active listings | 17 |
| Sales / favorites | 0 / 0 |
| Visits (30 days) | 31 — Etsy 55% (app/pages 9, search 4, marketing/SEO 4), you 45% (direct 12, social 2) |
| Etsy Ads visits | 0 (ads still locked) |

**Reading:** only 4 visits came from Etsy search in 30 days. The problem is not the products, it is
(1) tags with no searches, (2) the same tags on many listings, (3) thumbnails that look like one template,
(4) a price mistake on the best product.

---

## 1. DISCOUNT / PRICE — fix first 🔴

eRank shows **Ultimate 2027 (4646605708) at $3.99**. Planned regular price: **$12.99**.

Correct setup (no fake discount, no raised price):
1. Shop Manager → Listings → Ultimate 2027 → Price = **12.99** → Publish.
2. Marketing → Sales and discounts → if a sale exists that makes it $3.99 (≈70% off), **end it**.
3. New sale: **25% off**, **only Ultimate 2027**, start now, end **Jan 5**. Buyer sees $12.99 → $9.74.
4. Do not put the other 16 listings in this sale (they are already $1.99–$10.99).

---

## 2. Tag health per listing (sum = total monthly searches of the 13 tags)

| # | Listing | Price | Views | Tag sum | Dead tags (<50 searches) |
|---|---|---|---|---|---|
| 00 | Ultimate 2027 | $3.99→12.99 | 0 | 23,369 | 2 |
| 01 | Book Review Printable | $2.99 | 0 | 18,017 | 1 |
| 02 | Moonlit Book Tracker | $5.99 | 2 | 22,528 | 0 |
| 03 | Reading Journal Dark | $3.99 | 1 | 18,097 | 0 |
| 04 | Portrait Planner | $5.99 | 0 | 11,906 | **5** |
| 05 | Dark Mode Planner | $4.50 | 5 | **5,890** | **6** |
| 06 | Vision Planner HTML | $5.50 | 4 | 25,028 | 3 |
| 07 | Birth Flower | $1.99 | 1 | 7,948 | **6** |
| 08 | Kawaii 12m | $1.99 | 0 | 7,042 | **7** |
| 09 | Savings Bundle | $3.99 | 0 | 7,113 | **6** |
| 10 | Debt Sheet | $5.99 | 4 | 10,211 | 4 |
| 11 | Reading Journal | $2.99 | 13 | 17,700 | 3 |
| 12 | ADHD Planner | $5.99 | 4 | 14,652 | 2 |
| 13 | ADHD Budget App | $10.99 | 4 | 29,468 | 0 |
| 14 | Cozy Book Tracker | $8.99 | 14 | 18,697 | 1 |
| 15 | Budget Sheet | $7.99 | 1 | 26,414 | 0 |
| 16 | Budget/Money App | $7.99 | 12 | 21,387 | 0 |

**51 of 221 tag slots are dead.** Biggest losers: Dark Mode, Kawaii, Savings Bundle, Birth Flower, Portrait.

### Important finding: "dark mode" has no search demand
eRank Related Searches for *dark mode planner*: every variation is <20/month
(dark mode planner 2027, dark mode planner stickers, adhd dark mode planner…). Same for *dark planner*,
*dark digital planner*, *digital planner dark*. → Dark mode is a **feature for the photos and title end**,
not a keyword to lead with.

### Best keyword opportunities found (high searches, lower competition)

| Keyword | Searches | Competition | KD | Note |
|---|---|---|---|---|
| adhd budget planner | 963 | 11,895 | 55 | best ratio in the shop; rising since Jul 2026 |
| html planner | 683 | 10,463 | 59 | trend jumped Oct–Nov 2026 (4,310 / 3,720) |
| book review journal | 887 | 16,255 | 63 | steady all year |
| subscription tracker | 1,017 | 16,433 | 60 | Nov 2026 peak 3,420 |
| biweekly budget | 595 | 14,484 | 69 | |
| adhd planner | 6,040 | 108,402 | 63 | huge volume |
| adhd digital planner | 2,163 | 51,558 | 69 | |
| 2027 daily planner | 198 | 38,823 | — | Oct–Nov spike 1,170 |
| 2027 savings challenge | 439 | — | — | 22 chars → **title only**, not a tag |
| savings challenge book | 1,038 | — | — | 22 chars → **title only** |
| 10k savings challenge | 293 | — | — | 21 chars → **title only** |

---

## 3. Per-listing audit + exact tag swaps (all replacements measured, all ≤20 chars)

### 00 · Ultimate 2027 — FOCUS ⭐
- ✅ Strong: premium hero thumbnail, v3 video, 302 stickers, 5 covers, portrait+landscape, best title.
- ❌ Weak: price $3.99 (fix §1); 0 views (new).
- Swap: `ultimate planner` (48) → **`2027 daily planner`** (198) · `dark mode planner` (26) → **`digital planner ipad`** (653).

### 01 · Book Review Printable
- ✅ Premium scene thumbnail; tags strong.
- ❌ Shares 9 tags with 03/11/02/14 → the 5 reading listings compete with each other.
- Swap: `reading journal pdf` (<20) → **`book log`** (205). Lead keyword in title: **book review template** (434).

### 02 · Moonlit Book Tracker (spreadsheet)
- ✅ Good thumbnail, 0 dead tags.
- ❌ Same product type as 14 Cozy (book tracker spreadsheet). Two near-twins split views.
- Fix: lead title with **"Book Tracker Spreadsheet"** (794) here; Cozy keeps "Reading Tracker". Long-term: merge into one listing with 2 themes as variations.

### 03 · Reading Journal Dark
- ✅ Good thumbnail, no dead tags.
- Lead: **digital reading journal** (888) in title. Keep tags.

### 04 · Portrait Planner
- ❌ 5 dead tags + `budget planner` is irrelevant (it is not a budget planner).
- Swap: `portrait planner`, `vertical planner`, `android planner`, `dark digital planner`, `dark mode planner`, `budget planner` →
  **`2027 planner`** (1,121) · **`digital planner`** (19,188) · **`2027 daily planner`** (198) · **`weekly planner 2027`** (108) · **`monthly planner 2027`** (98) · **`adhd daily planner`** (1,123 — only if the listing says ADHD-friendly).
- Keep the word "Portrait" in the title only.

### 05 · Dark Mode Planner — weakest tags in the shop
- ❌ Tag sum 5,890; 6 dead tags; templated thumbnail.
- Swap: `2027 planner digital`, `adhd planner digital`, `dark digital planner`, `digital planner dark`, `dark planner`, `dark mode planner` →
  **`adhd planner`** (6,040) · **`adhd daily planner`** (1,123) · **`2027 planner`** (1,121) · **`digital planner`** (19,188) · **`ipad planner`** (233) · **`goodnotes planner`** (1,533).
- New title lead: **"ADHD Digital Planner 2027, Dark Mode GoodNotes Planner…"** (dark mode moves to 2nd place).

### 06 · Vision Planner HTML
- ✅ `html planner` is a rising keyword (see table) — this listing is well placed.
- Swap: `planner web app` (37) → **`ipad planner`** (233) · `2027 planner digital` (<20) → **`digital planner ipad`** (653). Keep `2027 goal planner` (31, but Nov 2026 = 370 → seasonal now).
- Title lead: **"HTML Planner 2027, Digital Vision Board…"**.

### 07 · Birth Flower savings
- ❌ 6 dead tags. Low price ($1.99).
- Swap: `floral savings`, `flower printable`, `savings binder`, `savings goal tracker`, `a6 binder insert`, `12 month savings` →
  **`cash envelopes`** (883) · **`cash stuffing`** (587) · **`sinking funds binder`** (100). Remaining 3 slots: leave until we run a birth-flower related search (no invented tags).
- Lead: **birth month flower** (893).

### 08 · Kawaii 12-month
- ❌ 7 dead tags (worst count).
- Swap: `2027 savings`, `12 month savings`, `low income savings`, `money saving`, `kawaii savings`, `savings goal tracker` →
  **`sinking funds binder`** (100) · **`biweekly budget`** (595, only if it fits paycheck saving). Other slots: leave until measured.
  Put **"2027 Savings Challenge"** (439) and **"10k Savings Challenge"** (293) in the **title**.
- Honest note: the savings trio (07/08/09) all fish in the same small pool. Low priority for ads.

### 09 · Savings Bundle
- ❌ 6 dead tags.
- Swap `100 envelope`, `10k savings`, `a6 savings challenge`, `money saving binder`, `low income savings`, `savings goal tracker` →
  **`cash envelope`** (119) · **`sinking funds binder`** (100) (cash stuffing + budget binder are already in). Free slots: leave empty rather than add unmeasured tags. Title must contain **"Savings Challenge Book"** (1,038) and **"2027 Savings Challenge"** (439).

### 10 · Debt Sheet
- Swap: `snowball avalanche` (44), `credit card payoff` (<20), `loan payoff tracker` (48), `debt payoff planner` (<20) →
  **`budget tracker`** (3,625) · **`budget planner`** (6,615) · **`bill tracker`** (1,725) · **`monthly budget`** (1,207) — only those that match tabs that really exist in the sheet.
- Lead: **debt payoff tracker** (2,206) — already good.

### 11 · Reading Journal — most viewed (13)
- Swap: `reading challenge` (26), `ipad reading journal` (<20), `tbr tracker` (<20) → **`booktok`** (914) · **`gift for book lover`** (748) · **`book log`** (205).
- Templated thumbnail → redo (it already gets views; a better thumbnail = more clicks).

### 12 · ADHD Planner — FOCUS ⭐
- Huge keyword (adhd planner 6,040). Tags mostly good.
- Swap: `2027 planner digital` (<20) → **`2027 planner`** (1,121) · `adhd planner digital` (23) → **`digital planner`** (19,188).

### 13 · ADHD Budget App — FOCUS ⭐
- ✅ Best tag sum in shop (29,468), 0 dead.
- ❌ 10 of 13 tags identical to 16 Budget App → they block each other.
- Keep the ADHD tags HERE. Lead keyword: **adhd budget planner** (963, KD 55).

### 14 · Cozy Book Tracker — FOCUS ⭐ (14 views, most-viewed)
- Swap: `tbr tracker` (<20) → **`google sheets`** (2,694).
- Lead: **reading tracker** (1,713). Thumbnail is templated → redo first.

### 15 · Budget Sheet
- ✅ 0 dead tags, strong set. Templated thumbnail.
- Lead: **budget spreadsheet** (3,779).

### 16 · Budget/Money App (12 views)
- De-duplicate from 13: swap `adhd budget planner`, `html planner` → **`expense tracker`** (1,955) · **`budget template`** (1,653).
- Lead: **budget planner app** (103) + "budget tracker" in title.

---

## 4. Cannibalization map (fix = give each listing ONE lead keyword)

| Group | Listings | Lead keyword each |
|---|---|---|
| Reading | 01, 02, 03, 11, 14 | 01 book review template · 02 book tracker spreadsheet · 03 digital reading journal · 11 reading journal · 14 reading tracker |
| 2027 planners | 00, 04, 05, 06, 12 | 00 2027 digital planner · 04 2027 planner (portrait) · 05 ADHD digital planner (dark) · 06 html planner · 12 adhd planner |
| Money apps | 13, 16 | 13 adhd budget planner · 16 budget planner app |
| Savings | 07, 08, 09 | 07 birth month flower · 08 kawaii / 2027 savings challenge · 09 savings challenge book |

---

## 5. Thumbnails (from contact sheet of all 17)

| Grade | Listings | Why |
|---|---|---|
| A — premium scene | 00, 01, 02, 03, 04 | real product in a styled photo scene |
| C — templated | 05 → 16 (12 listings) | same gradient + serif title + device + 3 stat boxes + badge + pills → the shop looks repetitive and search results look "ad-like" |

**Redo order** (views × keyword strength): 14 Cozy → 11 Reading Journal → 13 ADHD Budget → 12 ADHD Planner → 16 Budget App → 15 Budget Sheet → 05 Dark → 06 Vision → 10 Debt → 09/08/07.
Rule for every new thumbnail: real product screen visible and readable at small size, max 5 words of text, one clear scene.

---

## 6. Focus products for upgrades + ads (data-based)

1. **Ultimate 2027** — best product, highest price.
2. **ADHD Budget App** — `adhd budget planner` best search/competition ratio.
3. **ADHD Planner** — biggest search volume (adhd planner 6,040).
4. **Cozy Book Tracker** — most views already (14).
5. **Reading Journal** — 13 views, cheap entry product.

Ads (when unlocked ~Dec 25): $5/day shop budget, turn ads ON only for 00 + 14 first week (as agreed), add 13 in week 2 if CTR is OK.

---

## 7. Shop-level checklist (user checks in Shop Manager — we can't see these)
- [ ] Shop sections: Planners · Reading · Budget & Debt · Savings (each listing in one section).
- [ ] Every listing: category + attributes filled (device, holiday "New Year's", occasion).
- [ ] Alt text on photo 1 of every listing (see SEO-FIX-2026-12-22.md).
- [ ] About section + shop announcement mention "ADHD-friendly digital planners & trackers".
- [ ] Policies + FAQ (digital download, no refunds on digital except broken file — follow Etsy rules).
- [ ] AI disclosure present on every listing (current wording).

---

## 8. Update from the user's screen recordings (shop page + Shop Manager stats, Dec 24)

**What the shop page shows (UAE buyer view, prices include 5% VAT):**
- **All 17 listings are "On sale" at 45% off.** Ultimate 2027 shows USD 2.30 (was 4.19 = $3.99 + 5% VAT).
  Other examples: Book Review $1.72, Book Tracker $3.45, Dark Reading Journal $2.30, Portrait $3.45, Dark Mode $2.59, Vision $3.17.
- So the "$3.99" from eRank is the **regular price** of Ultimate, and a shop-wide 45% sale sits on top of it.
- **Shop sections hold only 10 of 17 listings** (Budget & Money 4, 2027 Planners 2, Reading Journals 3, Digital Planners 1). 7 listings have no section.
- ✅ About page is complete (video, story, "what we make", "how we design"). ✅ Announcement is live. ✅ Policies and payment methods are shown.

**Shop Manager, last 30 days (Nov 24 – Dec 23):** 45 views, 32 visits, 0 orders.
Traffic: direct 38% · Etsy app & pages 28% · Etsy marketing/SEO 13% · Etsy search 13% · social 6% · Etsy Ads 0%.
Views per listing: Reading Journal 8 · Book Tracker spreadsheet 6 · Vision/HTML planner 4 · Debt sheet 3 · ADHD planner 3 · Budget app 3 · ADHD budget app 2 · Dark reading journal 1 · Dark Mode planner 1 · Birth Flower 1 · others 0.
Listings that got visits **from Etsy search**: HTML planner, Debt payoff spreadsheet, Book Tracker spreadsheet, Budget app.

### Corrected price plan (honest, no fake discount)
1. **End the 45% shop-wide sale now.** Ending a sale is always allowed (prices go back up to what they were).
   Reason: at $1.72–$3.45 Etsy fees eat most of each sale and ads cannot pay back.
2. **Ultimate 2027:** change the price to the real price you want (**$12.99**, or $9.99 if you prefer a softer start).
   **Do NOT start a sale on Ultimate right after raising it.** A "was $12.99" strike-through is only honest after the item
   has actually been offered at $12.99 for a while (Etsy/FTC-style rules on former prices). So: full price, no strike-through, for now.
3. Other 16 listings: keep current regular prices, no sale. If you want a launch offer later, use a **coupon code**
   for Pinterest/social (e.g. 20% off), not a fake strike-through.
4. Put the 7 un-sectioned listings in sections (Planners · Reading · Budget & Debt · Savings).
