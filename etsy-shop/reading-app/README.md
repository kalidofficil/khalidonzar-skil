# Moonlit Library

A cozy reading tracker in one HTML file. No account, no server, works offline. Everything is kept in the browser (IndexedDB).

```
node build.mjs                 # src/ -> dist/app.html (full) and dist/demo.html (saves nothing)
node test.mjs <tmpdir>         # behaviour checks, Open Library is mocked
node shots.mjs <outdir>        # every page, laptop and phone, night and day, plus the picture cards
node pack.mjs <outdir>         # release/: START HERE PDF, offline file, two Netlify zips
```

`dist/` and `release/` are not in git. The two site addresses are in `config.json`.

| File | What is inside |
|---|---|
| `src/js/1-core.js` | data model, cleaning of everything that comes in, storage, example library, keepsakes, challenges |
| `src/js/2-art.js` | window scene, weather, window friends, spines, small charts |
| `src/js/3-pages.js` | the ten pages and the menu |
| `src/js/4-dialogs.js` | book page, add and edit, add many books, book search and covers of all editions (Open Library), settings, welcome |
| `src/js/5-session.js` | candle timer and sounds (made with Web Audio, no audio files) |
| `src/js/6-cards.js` | picture cards (year, month, quote, book) and the printed journal |
| `src/js/7-io.js` | CSV in and out, backup |
| `src/js/8-actions.js` | buttons, forms, shortcuts (`/` search, `n` new book), start |

Good to know

- Covers have their own store, books only keep a key. The state also gets one copy a day, five are kept.
- Backups of the first version (light flag, one quote, covers inside the books) still open.
- No sync between devices. A backup file moves the library.
- Cover pictures come from covers.openlibrary.org. If the browser may not copy one, the app keeps its address and shows it online only.
- `?today=2026-12-29` fixes the date for tests and pictures.
- The Library opens as a cover wall with the review of one book beside it (`peek()` in `3-pages.js`).
- Decorations come from `../book-tracker/make_decor.js`, example covers are ours (public domain books).

- `covers-art/` holds what the example covers and the decorations are made of: `grade.py` gives our own watercolors new colors, `make.mjs` draws the 42 covers, `tints.py` picks their spine colors, `decor.mjs` writes the 34 small things (`src/decor.json`, 12 of them are earned). The fonts for the covers come from the @fontsource packages.
- Shelves are filled by `board()` in `2-art.js`: standing books, lying piles and decorations. `D.ord` is rainbow or date, `D.off` are hidden decorations.

Listing pack (photos and films are 3D scenes with the real app on the screens)

1. `node ../four-3d/shots-moon.mjs <assets>`: app screens for the photos.
2. `../four-3d/world.py <assets> moon <scene> <out.png> 2400 16`: one photo (scenes in `../four-3d/moon.py`; the library thumbnails `lib_*` are in `moonlib.py`, which first needs `room_*` and `moonlib-bg.py`), then `python3 ../four-3d/finish.py moon <folder>` writes `listing-photos-3d/`.
3. `node ../four-3d/video/live-moon.mjs`: plays the app and records it. `../four-3d/video/bundle-plates.py` with `FILM_KEY=moon` renders the empty rooms, `../four-3d/video/moon-film.py` puts both together into `listing-video/`.
4. The two walk-through films: `node ../four-3d/video/walk.mjs <look|read> <folder>` taps through the real app and takes 30 pictures a second, `film_*` scenes of `../four-3d/moonlib.py` are the empty desk, `python3 ../four-3d/video/walk-film.py` puts them together.
4. `node pack.mjs <shots>` makes the buyer files, `python3 pack_listing.py <out>` makes the two ZIPs for uploading. Text: `LISTING.md`, `description.txt`.
