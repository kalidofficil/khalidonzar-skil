# 3D thumbnail (Dec 26, 2026)

The real "My shelf" page, all 50 spines filled in, on a tablet between real-size cloth books in the same colours.
Everything is modelled and rendered with Blender Cycles from code. No AI images, no stock photos, no credits.

| File | Use |
|---|---|
| `../listing-photos/00-thumbnail-berry.jpg` | Photo 1 (the version in the listing) |
| `../listing-photos/00-thumbnail-blush.jpg` | Alternative, for a later test |

## Why it changed (compared with 15 of the top results for "digital reading journal", eRank, Dec 26, 2026)
- The old one was pale pink on pale pink, half of the shelf was empty, and it had about a dozen small text blocks.
- Most results are beige, black or flat templates. None of the ones we looked at shows a full, colourful shelf as the hero.
- New: full shelf, tablet about 60% of the width, one headline, one line of facts on the shelf edge.

## Rebuild
```
python3 -m venv <assets>/venv && <assets>/venv/bin/pip install bpy==5.3.1     # Python 3.13
node render_pages.mjs <assets>     # real pages -> shelf-*.jpg
node render_spines.mjs <assets>    # foil masks for the 3D books (books.json)
# fonts: save Fraunces 600 and Nunito 800 as <assets>/fr.ttf and nu.ttf (fontTools, flavor=None)
./run.sh <assets> <assets>/final-blush.png 3000 64 '<options from versions.json>'
python3 finish.py <assets>/final-blush.png <assets>/shelf-berry.jpg out.jpg
```
Etsy also shows photo 1 as a centre square, so the headline must stay inside the middle 75% of the width.
For a title-only change, add `"top": 0.32` to the options: only that top band is rendered, then `join.py` blends it over the last full render.

All book titles are public-domain classics; the covers are our own design.

## Alt text (photo 1)
Digital reading journal on a tablet showing a full, colourful bookshelf with handwritten book titles, standing on a pink shelf between cloth-bound classic books, a candle and a tablet pen.
