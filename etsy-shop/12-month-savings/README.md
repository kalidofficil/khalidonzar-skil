# 12 Month Savings Challenge: 3 card sets

Three cute, printable 12-month savings challenge card sets. Everything is drawn in code (SVG + HTML, rendered with Playwright); no AI images.

| Set | Style | Customer zip |
|---|---|---|
| `critters` | Kawaii Critters: a cute animal each month, Fredoka font | `out/critters/Kawaii-Critters-12-Month-Savings-Challenge.zip` |
| `bloom` | Bloom: a birth flower each month, script lettering | `out/bloom/Bloom-Birth-Flower-12-Month-Savings-Challenge.zip` |
| `treats` | Sweet Treats: a dessert each month, sprinkles and awning, Pacifico font | `out/treats/Sweet-Treats-12-Month-Savings-Challenge.zip` |

Each set has 51 cards: cover, how it works, year tracker, and 12 months × 4 levels ($500, $250, $100 low income, blank). The amounts in every grid add up to the goal exactly; the build checks this.

Each zip holds 3 PDFs: A6 cards (1 per page), A4 sheets (4 per page with cut lines) and US Letter sheets (4 per page with cut lines). Each zip stays well under Etsy's 20 MB limit.

## Build

```bash
node build.js            # all sets, or: node build.js critters|bloom|treats
node make_photos.js      # 6 listing photos per set → listing-photos/<set>/
```

- `art.js`: hand-drawn SVG critters, flowers, treats and icons.
- `build.js`: cards, A6/A4/Letter PDFs and zips. Loose PDFs in `out/` are gitignored (they are inside the zips).
- Uses fonts from `../savings-challenge-bundle/build_bundle.js` and its `amounts()` helper.

Avoid CSS gradients and repeating backgrounds inside the cards: Chrome rasterizes them in PDFs and the files get huge. Use inline SVG.

## Fonts

`fonts/fredoka-latin.woff2` (Fredoka) and `fonts/pacifico-latin.woff2` (Pacifico) are from Google Fonts, under the SIL Open Font License 1.1, which allows embedding in sold PDFs.

Listing text: see `listing-pack.md`.

## Listing assets

```bash
node make_mockups.js     # scene mockups 07…11 per set
node make_mockups2.js    # scene mockups 12…18 per set (before/after, fridge, tablet, A6 size …)
node make_video.js       # 13 s video per set → listing-videos/<set>.mp4 (add "still" for check frames)
python3 make_ready.py    # READY-TO-LIST/<n>-<set>/ with photos in order, video, zip and LISTING.txt
```
