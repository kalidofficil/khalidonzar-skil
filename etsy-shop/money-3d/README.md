# Money listings in 3D

Thumbnails, photos and videos of two listings: **Budget Spreadsheet 2027** (`../product-3`) and **Money Planner App** (`../money-planner-app`).
Everything is built from code: Blender Cycles for the rooms, the real spreadsheet pages and the real app for the screens. No AI pictures.
The basics (materials, laptop, phone, balloons, light, video engine) come from `../vision-planner-2027/listing-v2`.

`<A>` is a working folder for screens, cuts and fonts. It needs the balloon and pig shapes from `shapes.py` in `<A>/bal`.

## Photos

| Step | Command |
|---|---|
| App screens | `node shots-app.mjs <A>`, `node cuts-app.mjs <A>`, `python3 crops-app.py <A>` |
| Spreadsheet screens | `node shots-budget.mjs <A>`, `python3 tabs-budget.py <A>` |
| One photo | `python world.py <A> <budget or app> <scene> out.png 2400 16` |

Scenes are the functions in `budget.py` and `app.py`. For a quick look use 700 pixels and 6 samples (a few seconds).

## Videos (`video/`)

Four films of 15 seconds: `line` and `year` (spreadsheet), `safe` and `pocket` (app).

1. `node after.mjs <A>`: the card with the new number, for the film `safe`.
2. `node screen.mjs <film> <A> <screens>`: what happens on the screen, clicked and typed in the real pages.
3. `python plates.py <A> <plates> <budget, app or phone> 3456 17`: the room in layers with separate lights.
4. `python ../../vision-planner-2027/listing-v2/video/pack.py <plates>`: layers for the browser.
5. `node film.mjs <film> <plates> <screens> out.mp4 1440 12 3`: camera, flying cards, coins, day and night (`shots.js`).

## Rules

- Every number comes from the example data of the product. Do not type numbers that are not in it.
- Never show page 1 of START-HERE.pdf (the buyer's link) or the Google Sheets copy links.
- No bank, app store, Google or Microsoft logos.
