# Pinterest video prompts: "reading journal with me" (Dark Edition)

Format of the example we studied: 9:16, about 20-30 s, UGC style, camera above an iPad, hands with dark nails
and an Apple Pencil, a cut every 1-2 s to a new page, one small text line at the top the whole time.

## How we make it real
The AI makes every clip with the tablet screen in **solid chroma green**. Then code keys out the green frame by
frame and puts the **real journal pages** on the screen (hands and pencil stay on top, because only green pixels
are replaced). Handwriting is added in code so it looks written. So every page in the video is a real page.
Keep the AI disclosure in the pin description.

Rules for every clip:
- 9:16 (1080x1920), 5 s, **static or very slow camera**, no fast moves.
- The screen is flat and evenly green, fully in frame, not cut by the edge.
- No readable book titles or brand logos anywhere (no real covers).
- Same scene in every clip so the cuts feel like one session.

Steps: 1) make the start image of each clip (image model), 2) animate it (image-to-video), 3) send the clips to me.
Use the image of clip 1 as a reference for the other start images so hands, nails and desk match.

---

## Shared scene (paste at the start of every image prompt)
> Cozy night reading scene, dark walnut wooden desk, warm brass desk lamp light from the left, a lit candle, a cup of
> tea with soft steam, dried eucalyptus and dried flowers, a stack of old leather-bound books with blank worn spines,
> a round woven rattan placemat. A woman's hands with dark burgundy nail polish and a cream knit sweater sleeve.
> A silver iPad Pro with an Apple Pencil. The iPad screen is ON and shows a perfectly flat, solid chroma green
> (#00FF00) color filling the whole screen edge to edge, no reflections, no glare, no UI, no text on the screen.
> Photorealistic, shot on iPhone, natural film grain, shallow depth of field, moody warm tones, vertical 9:16.

## Clip 1 · Hook: the cover (0-2 s)
**Image:** [shared scene] Close POV shot, the woman holds the iPad up in both hands toward the camera, landscape
orientation, tilted slightly, the desk and lamp blurred behind it.
**Motion:** The hands slowly bring the iPad closer to the camera and tilt it a little. Camera still. Subtle candle flicker.

## Clip 2 · Tablet down, first tap (2-4 s)
**Image:** [shared scene] Top-down shot, the iPad lies flat in landscape on the rattan placemat in the centre of the
frame, the Apple Pencil next to it, tea and candle at the edges.
**Motion:** A hand comes in from the right, picks up the Apple Pencil and taps the upper part of the screen once.
Camera static.

## Clip 3 · Writing a review (4-7 s)
**Image:** [shared scene] Close top-down shot, the iPad fills most of the frame, the right hand holds the Apple
Pencil on the left half of the screen as if writing.
**Motion:** The hand writes slowly in short lines across the left half of the screen, small natural movements.
Camera static.

## Clip 4 · Bookshelf tap (7-9 s)
**Image:** [shared scene] Top-down at a slight angle, iPad flat on the placemat, the hand holds the pencil above the
lower left part of the screen.
**Motion:** The pencil taps three times along the lower left of the screen, moving left to right. Camera static.

## Clip 5 · Stars and spice (9-12 s)
**Image:** [shared scene] 30-degree side angle, close on the iPad lying on the desk, the hand holding the pencil near
the top right of the screen, lamp glow on the knit sleeve.
**Motion:** The hand makes five small quick taps in a row from left to right, then lifts the pencil. Slow push-in.

## Clip 6 · Turning the page (12-14 s)
**Image:** [shared scene] Top-down, iPad flat, the left hand's fingers rest near the right edge of the screen.
**Motion:** The fingers swipe from right to left across the screen once, like turning a page. Camera static.

## Clip 7 · Cozy wide (14-17 s)
**Image:** [shared scene] Wider top-down shot, iPad in the middle, tea with steam on the right, candle top left,
the hand resting with the pencil beside the iPad.
**Motion:** Steam rises from the tea, the candle flickers, the hand picks up the cup and moves out of frame. Camera static.

## Clip 8 · Ending (17-20 s)
**Image:** [shared scene] The iPad stands in landscape on a small stand on the desk, next to the stack of old
leather-bound books with blank spines and the cup of tea, lamp on.
**Motion:** Very slow push-in towards the iPad, steam rises, candle flickers.

---

## What I add in code (after you send the clips)
- Real pages on the screen per clip: 1 cover (Midnight Ink) · 2 start page · 3 book review with handwriting
  appearing · 4 bookshelf, spines filling in · 5 stars and spice level filling in · 6 moodboard · 7 monthly log ·
  8 bookshelf full.
- Top text line the whole time: "reading journal with me 🌙" (small, white, like the example).
- Cuts on the taps, 20 s total, 1080x1920, no music (you add a trending sound in the Pinterest app).
- Exports: `pin-videos/dark-reading-journal-with-me.mp4` + a cover frame.
