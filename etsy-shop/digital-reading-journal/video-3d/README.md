# 3D listing videos (Dec 26, 2026)

Two 15 s videos, 1440 × 1080, 30 fps, no sound, in the same 3D world as the thumbnail. No AI images, no stock footage, no credits.
The tablet always shows the real journal pages from `../build.mjs`; the pen writes sample notes about a public-domain classic.

| File | What happens |
|---|---|
| `../listing-video/1-fill-your-shelf.mp4` | Cloth books fly off the wooden shelf and become spines on the digital one → tap a spine → rate it → write your thoughts → evening falls, dark mode |
| `../listing-video/2-look-inside.mp4` | Cover → TBR → moodboard → monthly log → goals and bingo → the 5 colours |

Video 1 goes first in the listing. Every caption is a fact from `../description.txt`.

## How it works
1. `plates.py` renders each layer once in Blender Cycles (wall, tablet, candle, every book, every wall text), with the light split into sun, room, candle, screen and lamp.
2. `screen.mjs` plays the real pages in the browser and saves what the tablet shows, plus the path of the pen.
3. `film.js` puts the layers back on the real 3D shapes, moves the camera, flies the books, sways the leaf shadows and turns day into evening. Each frame is the average of many renders, which gives real motion blur and depth of field.
4. `shots.js` holds the storyboard: camera, light, books, captions and pen, second by second.

## Rebuild
```
# <assets> is the folder from ../thumb-3d/README.md (Blender, fonts, foil masks)
python plates.py <assets> <plates>/shelf 3456 26 shelf && python pack.py <plates>/shelf
node screen.mjs shelf <screens>/shelf
node film.mjs shelf <plates>/shelf <screens>/shelf ../listing-video/1-fill-your-shelf.mp4 1440 12
# same with "inside" for video 2; still frames: node film.mjs shelf <plates> <screens> <folder> 720 6 1.5 8.4 14.9
```
Blender needs `libegl1` and `libgl1-mesa-dri` on a machine without a screen.
