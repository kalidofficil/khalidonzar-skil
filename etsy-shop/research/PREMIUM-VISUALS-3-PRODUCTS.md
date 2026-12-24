# Premium photos + videos — 3 focus products

Products: **Vision Planner (HTML)** 4642988592 · **Money Planner App** 4637356268 · **Moonlit Book Tracker** 4645373162

## What the bestseller example does (from the user's screenshot + screen recording)
- **One fixed luxury scene**: soft pink set, arch frame, flowers in vases left and right, candle, books, laptop + phone in the middle.
- **Big 2-line headline** at the top ("Digital / Budget Planner"), a row of **5 icon pills** (Budget · Bills · Paycheck · Saving · Debt), a round **"Pay once" badge**, and a bottom band (languages / currencies).
- **The video is the same scene, but the screens play a real screen recording**, and the pill that matches the screen lights up (Bills → Paycheck → Saving…). Cheap to make, looks premium, and shows the real product.
- Our current Money Planner thumbnail has the same layout ideas (stat cards, pills, badge) but a flat background with no light, depth or props. **That is the gap: the scene, not the content.**

## The rule that keeps the screens real
AI never draws our interface. Every scene is generated with a **pure green screen (#00FF00) on the device**. Claude then puts the **real screenshot / real screen recording** on it with `composite.py` (perspective warp, soft edges, green spill removed). Headlines and labels are added in **Canva** (AI image text is unreliable).

Workflow for every image:
1. Higgsfield → Nano Banana → paste prompt → aspect **4:3** → generate 4 → pick the best.
2. Send me the scene (or put it in Higgsfield, I can list your generations).
3. I composite the real screens and send it back as `scene-composited.png`.
4. Canva Business: open 2000 × 1500 design → drop the image → add text with the layout given → export PNG.
   (Or tell me and I add the text with our own fonts.)

---

## GLOBAL STYLE BLOCK (paste at the end of every image prompt)

```
Luxury feminine stationery product photography, bright natural morning sunlight from a window on the left, luminous highlights, soft realistic contact shadows, shallow depth of field, crisp focus on the device. Colour palette: dusty lavender, blush pink, midnight navy, ivory and champagne gold accents. Premium editorial styling, uncluttered, generous negative space at the top for a headline. Photorealistic, 8k, high-end Etsy bestseller look. The device screen is a perfectly flat, evenly lit pure chroma green (#00FF00) rectangle filling the whole display edge to edge, no reflections, no glare, no UI, no text on the screen, thin dark bezel clearly visible. No text, no letters, no logos, no watermark anywhere in the image.
```

Negative (if the tool has a negative field): `text, letters, words, logo, watermark, UI on screen, screen reflection, glare, distorted device, extra fingers, bent tablet, cluttered`

---

## 1 · MONEY PLANNER APP (blush + champagne gold)

Real features only (from the app README / listing): safe-to-spend home, spending, bills, paycheck plan, monthly budget (envelopes, rollover), calendar, savings funds, goals, debt payoff, reports + year in review, 5 themes + own colour + dark mode, PIN, backup, works offline, pay once, no bank login, free demo.

### 01 · Thumbnail (hero) — laptop + phone, like the bestseller but our palette
```
A silver MacBook-style laptop centred on an ivory marble desk, a modern smartphone standing upright leaning against the right side of the laptop, both screens pure chroma green. Behind them a soft blush-pink arched wall panel framing the devices. On the left a ribbed ivory ceramic vase with white garden roses and eucalyptus, a small stack of two blush hardcover books with a champagne-gold pen on top. On the right a lavender sprig in a glass vase, a lit candle in a ribbed blush glass, a few pearls scattered on the marble, a small satin blush bow. Devices take 65% of the frame. Front view, eye level, slightly elevated.
+ GLOBAL STYLE BLOCK
```
Canva text (top → bottom):
- Small pill: `BUDGET APP · PHONE + LAPTOP`
- Headline 2 lines, serif (Playfair Display / Cormorant, deep green #1F3D2E or midnight navy): `Money Planner` / `App` (script, e.g. Dancing Script, rose)
- Sub: `See what's safe to spend, every day`
- 5 pills under the devices: `Bills` `Paycheck` `Budget` `Savings` `Debt payoff`
- Round badge (champagne gold ring): `PAY ONCE · no subscription`
- Small left stack (optional): `0 bank logins` · `Works offline`

### 02 · Safe-to-spend close-up (iPad, landscape)
```
An iPad in landscape lying on a light ivory linen tablecloth, shot from 30 degrees above, a woman's hand with soft nude manicure resting a champagne-gold stylus near the screen edge, a cup of latte and a blush envelope with a wax seal beside it, a few dried flowers. iPad fills 65% of the frame, screen pure chroma green.
+ GLOBAL STYLE BLOCK
```
Screen = `laptop-home.png`. Canva: headline `Know what's safe to spend` + 2 callout lines pointing to the real "Left until payday" card.

### 03 · Features grid (12 tools)
Flat lay, top view:
```
Top-down flat lay on a blush-pink linen background: an iPad in the centre with a pure chroma green screen, around it neatly arranged a champagne-gold pen, a small stack of coins in a ceramic dish, a mini calendar card, white roses, a satin ribbon bow, pearls and a small candle. Lots of clean space around the iPad for labels.
+ GLOBAL STYLE BLOCK
```
Screen = `laptop-budget.png`. Canva: 6 labels around (Bills · Calendar · Paycheck plan · Monthly budget · Savings goals · Debt payoff) — all real tabs.

### 04 · Phone in hand (mobile proof)
```
A young woman's hand with nude manicure and a thin gold ring holding a smartphone in portrait in front of a blurred sunny blush and ivory living room, the phone screen pure chroma green, soft window light, bokeh.
+ GLOBAL STYLE BLOCK
```
Screen = `phone-home.png`. Text: `On your phone, too` · `Works offline`.

### 05 · Bills & calendar
Same as 02 but swap props: `a small desk calendar, a stamp, a gold paperclip`. Screen = `laptop-calendar.png` or `laptop-bills.png`.

### 06 · Debt payoff + savings (2 devices)
```
An iPad and a smartphone side by side on a midnight-navy velvet surface, warm golden side light, a few champagne-gold coins, a pearl string and a small blush bow, both screens pure chroma green.
+ GLOBAL STYLE BLOCK
```
Screens = `laptop-debt.png` + `phone-savings.png`.

### 07 · What you get / how it works
Reuse 03 background (no device) — Canva: 3 steps `Buy → Open the link → Start (no account)` + "Free demo inside" + AI disclosure line.

---

## 2 · VISION PLANNER (lavender + blush, dreamy)

Real features (listing): vision board with your own photos, dreams → 3 small steps a day, today page, year view, habit streaks, monthly review, 5 colour themes, phone + laptop, offline file.

### 01 · Thumbnail
```
A silver laptop centred on a white desk next to a sunny window, a smartphone standing upright at its right side, both screens pure chroma green. Around them: a lavender ribbon tied in a satin bow, a small glass vase of lilac and pale pink peonies on the left, an open ivory notebook with a gold pen, a stack of three mini books in lavender and blush, a lit candle, pearls and a few dried rose petals on the right. Dreamy soft lavender wall behind. Devices take 65% of the frame.
+ GLOBAL STYLE BLOCK
```
Canva:
- Pill: `WEB APP · LAPTOP + PHONE`
- Headline: `2027 Vision Planner` (serif, plum #5B2A4A) + script line `dream it, plan it`
- Sub: `Turn every dream into 3 small steps a day`
- Pills: `Vision board` `Goals into steps` `Habit streaks` `Monthly review` `Offline file`
- Badge: `5 colour themes`

### 02 · Vision board close-up (iPad)
```
An iPad in landscape propped on a lavender linen cushion in bed, morning sun, a woman's hand gently touching the screen corner, a cup of tea, a sprig of lavender and a satin pillow, the screen pure chroma green.
+ GLOBAL STYLE BLOCK
```
Screen = real vision-board screenshot (I capture it from the app at iPad size).

### 03 · Dreams → steps (desk)
```
Top-down flat lay: an iPad with a pure chroma green screen on an ivory desk, beside it a lavender planner, sticky notes in blush and lilac, a gold pen, a small vase with one peony, pearls. Clean space on the right for 3 labels.
+ GLOBAL STYLE BLOCK
```
Canva: `1 dream → 3 small steps → done today`.

### 04 · Phone (Today page) — use the Money 04 prompt, change room colour to `lavender and ivory`.
### 05 · Colour themes — 5 small iPads or one iPad + 4 colour swatches flat lay (screens green, I put each real theme).
```
Top-down flat lay on ivory paper: five identical small tablets in a gentle fan, every screen pure chroma green, with fabric swatches in blush, lavender, sage, navy and champagne under them, a gold pen and a satin bow.
+ GLOBAL STYLE BLOCK
```

---

## 3 · MOONLIT BOOK TRACKER (midnight navy + lavender, cozy night)

Real features (listing-pack): 15 connected tabs, one Library table, dashboard, bookshelves, cover gallery (covers from ISBN), monthly goals, mood board, TBR / wishlist, series, habit/reading challenge, year calendar, wrapped, physical/ebook/kindle/audiobook, stars + spice, Google Sheets + Excel, AI watercolor stickers included in the file.
Benefit labels the user asked for (all real tabs): **Digital Bookshelf · Reading Goals · TBR Organizer**.

### 01 · Thumbnail (iPad big, cozy night)
```
A large iPad in landscape standing on a small wooden book stand on a midnight-navy velvet window seat at dusk, warm fairy lights and a glowing candle, the iPad screen pure chroma green and taking 65% of the frame. Around it: a stack of vintage cloth-bound books with no titles in navy, lavender and cream, a cup of tea with steam, a sleepy cat figurine on books, a lavender satin bow, pearls, a champagne-gold bookmark, a small vase of dried lavender. Soft moonlight through the window behind, warm golden highlights.
+ GLOBAL STYLE BLOCK (replace "bright natural morning sunlight" with "soft moonlight plus warm candle glow")
```
Screen = `m-shelves.png` (bookshelves = most "wow").
Canva:
- Pill: `DARK MODE · GOOGLE SHEETS + EXCEL`
- Headline: `Book Tracker` (serif, ivory) + `Spreadsheet` (script, lavender)
- 3 benefit labels (rounded, champagne gold outline): `Digital Bookshelf` `Reading Goals` `TBR Organizer`
- Bottom pills: `Physical` `Ebook` `Kindle` `Audiobook`
- Badge: `15 connected tabs`

### 02 · Dashboard (iPad in hands, bed)
```
A woman in a cream knit sweater sitting in bed holding an iPad in landscape with both hands, only hands and sweater visible, nude manicure, a cozy navy and lavender duvet, a book and a candle on the nightstand, warm lamp light, the screen pure chroma green.
+ GLOBAL STYLE BLOCK (night version)
```
Screen = `m-dashboard.png`.

### 03 · Cover gallery
Desk at night, laptop, cover gallery on screen:
```
A laptop on an antique wooden desk at night, green-shaded banker's lamp glowing, stacks of untitled vintage books, a cup of tea, a lavender bow and pearls, the laptop screen pure chroma green, filling 60% of the frame.
+ GLOBAL STYLE BLOCK (night version)
```
Screen = `m-gallery.png`. Text: `Every cover, in one gallery` (covers shown are public-domain classics — keep it that way).

### 04 · Reading goals + TBR (two devices)
iPad + phone flat lay on navy velvet (reuse Money 06 prompt). Screens `m-goals.png` + `m-tbr.png`.

### 05 · Stickers (real, inside the file)
```
Top-down flat lay on midnight-navy velvet, an iPad with a pure chroma green screen on the left third, the right two thirds empty dark velvet with a few pearls and a gold ribbon at the edges for placing sticker cut-outs.
+ GLOBAL STYLE BLOCK (night version)
```
I place the real sticker PNGs from `book-tracker-dark-premium/stickers/png/`. Text: `Watercolor stickers inside the file`.

### 06 · How it works — Canva only: `1 Make a copy → 2 Type a book once → 3 Every tab fills itself`.

---

## VIDEOS (2 per product)

### Video A — "living thumbnail" explainer (like the bestseller) — Claude builds it, 0 credits
- Background = the composited hero (01) without the screen.
- Screens play the **real screen recording** of the product (I record it with Playwright from the real app / sheet screenshots).
- The matching Canva pill lights up as each tab appears. 10–14 s, 4:3, under 20 MB, no sound needed.
- Need from you: only the final hero scene **and** a Canva export of the text layer as a transparent PNG.

### Video B — real girl's hand exploring the product (Higgsfield image-to-video)
To keep the screen real, the camera must not move and the iPad must not move. Only the hand moves. Then I key the green and play the real recording under the hand.

Step 1 — start frame (Nano Banana, 4:3 or 9:16):
```
Locked-off top-down view of an iPad lying perfectly flat on a blush linen tablecloth in bright morning sun, screen pure chroma green edge to edge, a woman's hand with nude manicure and a thin gold ring entering from the bottom right holding a champagne-gold stylus, a latte, white roses and a satin bow at the edges of the frame. Photorealistic.
+ GLOBAL STYLE BLOCK
```
(Moonlit: night version on navy velvet with candle and tea. Vision: lavender bed sheet.)

Step 2 — video prompt (Higgsfield video, use the start frame, 5–8 s):
```
Static locked camera, tripod, no camera movement, no zoom. The iPad stays perfectly still and flat. The woman's hand gently taps the screen twice, then slowly swipes up with one finger, then lifts the stylus away. The screen stays pure flat chroma green the whole time. Soft natural sunlight, gentle shadow of the hand on the table. Realistic hand anatomy, five fingers.
```
Tips: check the hand has 5 fingers, the iPad edges never move, the green stays clean. Choose the model Higgsfield recommends for image-to-video; it will show the credit cost before you generate — tell me the cost first if it uses our credits.

Step 3 — I composite: real screen recording on the green, hand on top, light grade, 7–12 s. 

---

## Order of work (fastest impact)
1. Money Planner 01 + Video A (bestseller-style, highest price).
2. Moonlit 01 (with Digital Bookshelf / Reading Goals / TBR Organizer).
3. Vision 01.
4. Then images 02–07 and Video B for each.

Ads and the 50% sale stay **untouched for 7 days**. Change the thumbnails **before** they start, or after the 7 days.
