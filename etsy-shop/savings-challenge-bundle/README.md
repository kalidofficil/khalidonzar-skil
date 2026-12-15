# Savings Challenge Bundle 2027

Printable PDF bundle: 70 savings challenges and trackers, 75 pages, in Letter, A4 and A6.

| Command | Output |
|---|---|
| `node build_bundle.js` | `out/*-Letter.pdf`, `*-A4.pdf`, `*-A6.pdf` |
| `cd out && zip Savings-Challenge-Bundle-2027.zip *.pdf` | the file the customer downloads |
| `node build_bundle.js used Letter` | `preview-used/`: a copy with cells coloured in, for mockups only |
| `pdftoppm -r 150 -png out/...-Letter.pdf shots/L` (and `shots/U` from `preview-used/`, `shots/A6` at 220 dpi) | page images the photos use (gitignored) |
| `node make_listing_photos.js` | `listing-photos/01…12.jpg` (3000 × 2250) |
| `node make_listing_video.js` (`stills` for a quick check) | `listing-videos/etsy-listing-video.mp4`: 15 s, a stylus colours the real pages on a tablet |

Listing text (title, tags, description, research) is in `listing-pack.md`.
