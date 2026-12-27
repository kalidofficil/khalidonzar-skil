# Shop film: "The cabinet of small wins"

43 seconds, 1920 x 1080, 30 frames a second, with original music. For the About section of the Etsy shop.

One evening, one cabinet, six rooms. A gold tick lands in a room, its light goes on and the real product starts to work: a day page is written, a year fills with dots,
a vision board is pinned, a coffee is typed in and a coin drops in the pig, five payments are ticked, a shelf fills with books. At the end the whole cabinet is lit.

Everything is made by code: the cabinet is modelled in Blender, the screens are recordings of our own products with their example data, the music and every sound are
made from sine waves and noise. No AI video, no stock footage, no borrowed music.

| Second | Room | Headline | What the shop sells |
|---|---|---|---|
| 0 to 4 | the whole cabinet, then the lights go out | A calmer 2027 | |
| 4.8 | rose | Pick one thing. | ADHD-friendly and 2027 planners |
| 9.6 | lilac | See your year. | Vision planner app |
| 14.4 | caramel | Cut, pin, dream. | Printable vision board kit |
| 19.2 | mint | Know what's left. | Budget apps and spreadsheets |
| 24.0 | marigold | Shrink the debt. | Debt payoff planners |
| 28.8 | plum | Fill your shelf. | Reading journals and book trackers |
| 33.6 to 43.2 | the whole cabinet again | The QuietWins Studio | Pay once. Download today. Start small. |

The last picture is the first picture, so it also works as a loop.

## Make it again

1. `python plates.py <assets> <plates> 2496 24 geo 1:env 2:env 3:env 4:env 5:env 6:env wide:env wide: 1: 2: 3: 4: 5: 6:` (Blender as a Python module, about 40 minutes)
2. `python pack.py <plates>` (needs OpenEXR)
3. `node film.mjs <plates> <screens> film.mp4 1920 8 3`
4. `python music.py music.wav`
5. put both together with ffmpeg

- `world.py`: the cabinet, its rooms and lights
- `plates.py`: every layer, painted with real light
- `film.js`, `shots.js`: camera, lights, gold ticks and everything that moves; `shots.js` holds the clock
- `music.py`: the song and the sounds, in step with `shots.js`
