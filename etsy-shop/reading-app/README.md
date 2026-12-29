# Moonlit Library: offline reading tracker app

One HTML file, no account, no server. Design: the night reading room (light mode included).

1. `node build.mjs` makes `dist/app.html` (full) and `dist/demo.html` (saves nothing).
2. `node test.mjs <tmpdir>` runs the behaviour checks, `node shots.mjs <outdir>` takes screens of every page.
3. `node pack.mjs <outdir>` makes `release/`: buyer PDF, offline file, and one Netlify zip each for the app and the demo. Addresses are in `config.json`.

`dist/` and `release/` are not in git, because this repository is public.

Pages: Home, Shelves, Library, TBR jar, Wishlist, Calendar, Series, Challenges (6 constellations, 34 prompts), Stats with a year card. Data lives in IndexedDB on the device, with backup, restore and CSV import. No sync between devices.

CSV import is checked with files that use the Goodreads and StoryGraph column names, not yet with a real export.

Sample books are public-domain titles with our own covers. The reading log in the example is made up. Fonts: see the OFL files in `src/fonts`.

Next: listing pack (photos, video, title, tags, description).
