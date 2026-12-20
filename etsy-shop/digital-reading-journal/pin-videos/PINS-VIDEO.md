# Pin video: "reading journal with me · dark mode"

`dark-reading-journal-with-me.mp4` (9.7 s, 1080 × 1920, no sound) + cover frame `dark-reading-journal-with-me-cover.jpg`.

Made from 2 Higgsfield clips (Seedance 2.5, green screen, `src/`). The green screen was keyed out frame by frame
and the **real** Midnight Ink pages were put on it (`comp_video.py`): clip 1 = cover, clip 2 = bookshelf.
Rebuild: `node pin-videos/render.mjs` (from the journal folder), then
`python3 -I comp_video.py src/v1.mp4 pages/midnight-cover.jpg clip1.mp4`,
`python3 -I comp_video.py src/v2.mp4 pages/midnight-shelf.jpg clip2.mp4 static`, then `./make_final.sh`.

The clips came out 16:9 (854 × 480), so the video sits in the middle of a 9:16 frame with a blurred fill.
Next clips: pick **9:16** in Higgsfield so the tablet fills the whole pin.

## Pin listing
**Link:** the Dark Edition listing once it's live. Until then: https://www.etsy.com/listing/4639988726 (original Reading Journal; Plum Night dark colour is in it).
**Board:** Reading Journal / Book Tracker

**Title (≤100)**
Dark Mode Reading Journal With Me: Digital Book Tracker for GoodNotes

**Description (≤500)**
Reading journal with me, in dark mode 🌙 A hyperlinked digital reading journal for night readers: write a title on a spine and tap it to open its book review page. Room for 200 books, a book moodboard for every read, TBR list, monthly reading log and reading challenges. Four dark colours, made for GoodNotes, iPad and Android tablets. Video scene made with AI; the journal pages on the screen are the real pages you download.

**Alt text**
Hands holding an iPad at a cozy candlelit desk showing the Midnight Ink digital reading journal cover, then the tablet on a rattan placemat showing the hyperlinked bookshelf page while a hand taps with a stylus.

**Tips:** add a trending sound in the Pinterest app, use the cover frame as the pin cover, keep the link in the link field.
