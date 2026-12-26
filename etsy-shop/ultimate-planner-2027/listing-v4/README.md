# Listing v4: photos and videos in one 3D world (Dec 26, 2026)

20 photos (`../listing-photos-v4/`) and two 15 s videos (`../listing-video/`) for the Ultimate 2027 Planner.
The room is built and lit in Blender from code. No AI images were made for it, no stock scenes, no credits spent.
What you see on the tablets and cards is the real planner, page by page, filled in with sample handwriting and the planner's own stickers.
The only AI art in the pictures is the art that is in the product itself: the bonus photo stickers and the 10 bonus covers.

| File | What it does |
|---|---|
| `fill.mjs`, `sample.mjs` | real pages from `../build.mjs`, filled in by an invented person (Patrick Hand font, OFL) |
| `stickers3d.mjs`, `outlines.py` | export the stickers large and find their cut line, so they become thick 3D vinyl |
| `world.py`, `scenes.py` | the room, tablets, cards, lamp, vase, and one function per photo |
| `video/plates.py`, `video/pack.py` | the same room for film, rendered in layers |
| `video/screen.mjs` | plays the real pages: taps on real links, writes, ticks, drops stickers |
| `video/film.js`, `video/shots.js`, `video/film.mjs` | camera, light, flying stickers, room colours, and the final frames |

## Rebuild
```
A=<assets-dir>                      # any empty folder
node fill.mjs $A/pages 3
node stickers3d.mjs $A/stk && python3 outlines.py $A/stk
cp fonts/DMSerifDisplay-Regular.ttf $A/dm.ttf; cp fonts/Quicksand-Bold.ttf $A/qs.ttf
python world.py $A thumb_a out.png 3000 36                # Blender's own Python (bpy); any scene name from scenes.py
python video/plates.py $A <plates> 3456 26 && python video/pack.py <plates>
node video/screen.mjs plan <screens> && node video/film.mjs plan <plates> <screens> out.mp4 1440 12 3
```
`covers/` in the assets folder holds the 10 bonus covers, `crop-cal.png` is the top of `pages/lilac-P-d20270316.png` (1130 × 905 at 40, 60).
Blender needs `libegl1` and `libgl1-mesa-dri` on a machine without a screen.
