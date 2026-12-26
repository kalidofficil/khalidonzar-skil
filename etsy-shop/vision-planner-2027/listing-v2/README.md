# Vision Planner listing: the 3D room (photos and videos)

Everything is made from code: no AI pictures. Every screen is the real app (`../dist/index.html`) with a sample plan.

| File | What it does |
|---|---|
| `state.mjs` | the sample plan: dreams, steps, logged days, day "today" (`2027-05-20`) |
| `shots.mjs` | photographs the app on a laptop, tablet and phone: `node shots.mjs <assets> [names]` |
| `balloons.py` | makes the foil balloon numbers and heart: `python3 balloons.py <assets>` |
| `world.py` | the room and the props (laptop, phone, tablet, tulips, prints, balloons). It reads the shared part of `../../ultimate-planner-2027/listing-v4/world.py` |
| `scenes.py` | one function for each photo |
| `video/sets.json` | where things stand in the two video rooms, and the words on the wall |
| `video/screen.mjs` | what happens on the screen, frame by frame (clicks, ticks, page turns, typing) |
| `video/plates.py`, `video/pack.py` | the room, rendered in layers with separate lights |
| `video/shots.js` | camera, flying prints, balloons, words and room colour over time |
| `video/film.js`, `video/film.mjs` | puts layers and screens together and writes the mp4 |

`<assets>` is a work folder outside the repo with the fonts (Fraunces, Nunito, Caveat), `dream/` (sample pictures), `pages/` and `bal/`.
The sample pictures `books`, `home` and `desk` are scenes from `scenes.py` too (`d_books`, `d_home`, `d_desk`); sunset, coffee, camera and tulips are the CC0 photos listed in `../CREDITS.md`.

One photo: `python world.py <assets> board out.png 2800 20` (Blender's `bpy` module, about 4 minutes on 4 cores).

A video:
1. `node video/screen.mjs dream <assets> <screens>`
2. `python video/plates.py <assets> <plates> laptop 3456 24`, then `python video/pack.py <plates>`
3. `node video/film.mjs dream <plates> <screens> out.mp4 1440 12 3`

The second video is `phone` in steps 1 to 3.

Rules for the pictures: never show the planner link (page 1 of START HERE), never claim sync, a budget or a habit tracker.
