# Money Planner App: premium promo video plan

Two cuts from the same clips:
- **Etsy:** 16:9 (or 4:3), 24 s. Etsy plays it silent and on a loop, so it must work with no sound.
- **Pinterest:** 9:16, 24 s.

## 1. What the two reference videos do

**Ref 1** ("Budget Planner", pastel, 31 s)
- One laptop mockup sits in the centre and the background colour changes each slide (mint → lilac → yellow → pink).
- Each slide has a pill label, a bold 2-line headline with an italic colour second line, and one floating callout chip ("On track", "Light or dark").
- A cursor moves across the screen.
- Weak points:
  - It is a flat slideshow: 3–4 s of a blank lilac screen (frames 4–6), and no people, objects or depth.
  - The same layout repeats, so after 10 s nothing is new.

**Ref 2** ("Digital Budget Planner", bestseller, 50 s)
- One fixed photo scene: pink arch, white lilies, candle, books. The laptop stays in the middle the whole time.
- The menu tabs under the title light up as the screen changes (Budget → Bills → Paycheck → Saving → Debt). This "tab highlight" is its smartest trick: you always know which feature you are looking at.
- A phone appears later. Pop-up cards zoom out of the screen.
- Weak points:
  - The scene never moves: no camera move, no hands, no light change.
  - At 50 s it is too long for Etsy, and the laptop screen is small and hard to read on a phone.

**What we do better**
- **Real life first.** A hand, coffee, sunlight and a real camera move. The viewer imagines herself there, which neither reference does.
- **Real screens, big.** The screen fills 60–80% of the frame in the demo shots. Pop-ups zoom out like in Ref 2, but bigger.
- **Shorter and faster.** 24 s, with a new shot every 2–4 s and no blank frames.
- **Their best tricks, kept:** the tab highlight (Ref 2) and the pill + 2-line headline (Ref 1, in our own Vision-pink style).
- **One story** instead of a list of features: *coffee → open the app → add a latte → the number updates → bill paid → see the whole month → on every device → buy*.

## 2. The golden rule: the AI never draws the screen

Higgsfield and Seedance can't draw our real interface: they invent text and buttons. So:
- Every AI scene is generated with a **bright green #00FF00 screen** on the iPad, laptop or phone.
- I put our **real screen recordings** into the green with our `comp.py` pipeline (frame by frame for video). Hands and fingers that pass over the screen stay on top.
- The interface you see is 100% the real app, with no invented features.

**Real recordings (already made, in `promo-video/rec/`):** these come from the real app with the example data and a pink tap dot.

| File | What happens | Length |
|---|---|---|
| `tablet-A-add-expense.webm` / `phone-A-add-expense.webm` | Tap "Add expense" → type 6.40 → save → **$1,238.37 becomes $1,231.97** + toast "Added $6.40 to Groceries" | 7 s |
| `tablet-B-bill-paid.webm` / `phone-B-bill-paid.webm` | Bills → tick Card payments → "Card payments paid. Nice." | 6 s |
| `laptop-C-tour.webm` / `tablet-C-tour.webm` | Home → Paycheck → Budget → Savings → Debt → Reports | 22 s |
| `phone-D-scroll.webm` | Smooth scroll on the phone home screen | 7 s |

## 3. Shot list: 24 s (8 shots)

| # | Time | Shot | Source | On-screen text |
|---|---|---|---|---|
| 1 | 0.0–3.0 | Wide desk, slow push-in, morning sun | Higgsfield video | Pill: "Budget app · phone + laptop" → **Money Planner App** |
| 2 | 3.0–5.5 | Hand lifts the iPad / taps to open | Higgsfield video + real home screen in the green | *See what's safe to spend* |
| 3 | 5.5–9.5 | Close-up: finger taps "Add expense", types 6.40 | Higgsfield video + `tablet-A` | "Log a spend in 2 taps" |
| 4 | 9.5–11.5 | Full-screen real close-up: number drops to $1,231.97, card zooms out | Real recording only (zoom 130%) | "It updates everywhere" |
| 5 | 11.5–14.5 | Over-shoulder, phone in hand, tick a bill | Higgsfield video + `phone-B` | "Never miss a due date" |
| 6 | 14.5–19.0 | Laptop on the desk, slow slide left, tab highlight | Higgsfield video + `laptop-C` (cut to 4.5 s) | Tabs light up: Budget · Bills · Savings · Debt · Reports |
| 7 | 19.0–21.5 | 3 devices together, gentle orbit | Higgsfield image → video + 3 real screens | "Phone · tablet · laptop · works offline" |
| 8 | 21.5–24.0 | End card: v5-photo cover, sparkles twinkle | Our `final-v5-photo/01-cover.jpg` + small motion | **Free demo inside** · QuietWinsMoney |

**Pinterest 9:16:** the same 8 shots. The scenes are generated again in 9:16, or with Higgsfield `reframe` on the 16:9 images. Text goes in the top third, and the bottom 15% stays empty for Pinterest buttons.

## 4. Style block (paste at the end of every prompt)

```
Style: premium feminine stationery-brand commercial, bright natural morning sunlight from the left window, soft long window-frame shadows, warm ivory and candy-blush pink palette with dusty lavender and a touch of midnight navy, pink marble desk, fresh pink garden roses and eucalyptus, lavender sprigs in a glass vase, pink ribbed candle lit, satin pink bow, gold pen, pearls, latte in a ceramic cup with latte art. Photorealistic, 50mm lens, shallow depth of field, creamy bokeh, editorial lifestyle photography, clean and airy, no text, no logos, no watermark. Device screens are PURE FLAT BRIGHT GREEN #00FF00, evenly lit, no reflections, no glare, no UI.
```

Hands: *"one natural female hand, soft pink almond-shaped manicure, thin gold ring, relaxed realistic fingers, five fingers"*.

## 5. Ready-to-copy prompts

Steps on Higgsfield:
1. Make the still image with **Nano Banana** (cheap).
2. Check the image: green screen visible, hand correct.
3. Animate it with **Seedance** using the image as `start_image`.

Generate 2 variations of each still and keep the best one.

### Shot 1: hero desk (image 16:9, then video 3–5 s)
Upload: our `scenes-v4/bg/u2.jpg` (the arch desk you made) as a style reference.
```
IMAGE: Wide eye-level shot of an elegant feminine home desk in front of a candy-pink arched wall panel. In the centre an iPad Pro in a blush case stands on a small stand, and a slim silver laptop sits slightly behind it to the right, both screens bright green. Left: pink roses and eucalyptus in a white ribbed vase, two pink books with a gold pen. Right: lavender in a glass bottle, lit pink candle, latte with heart art, pink satin bow and pearls. Empty soft space in the top third for a title. [STYLE BLOCK]
```
```
VIDEO (Seedance, start_image = the image above, 5 s): Slow cinematic dolly push-in toward the iPad, steady and smooth, sunlight shadows of leaves drift gently on the wall, candle flame flickers softly, steam rises from the latte. No people, no camera shake. Screens stay flat green.
```

### Shot 2: hand opens the iPad (image + video 3 s)
```
IMAGE: Close three-quarter top-down view of the iPad lying on the pink marble desk, bright green screen, one natural female hand with pink manicure reaching in from the right with the index finger about to touch the screen centre. Latte cup and roses soft in the foreground blur. [STYLE BLOCK]
```
```
VIDEO (3 s): The hand moves in naturally and the index finger taps the screen once gently, then rests. Very slight slow push-in. The screen stays flat green, and the finger stays clearly in front of the screen.
```

### Shot 3: typing a spend (image + video 4 s)
```
IMAGE: Macro close-up over the shoulder of a woman sitting at the desk, the iPad fills 70% of the frame at a slight angle, bright green screen, her hand with pink nails hovering over the lower half of the screen. Warm cosy morning, soft knit cream sweater sleeve, latte at the edge of the frame. [STYLE BLOCK]
```
```
VIDEO (4 s): Her fingertip taps the screen three or four times slowly as if typing a number, natural small hand movements, slight handheld breathing camera. The screen stays flat green.
```

### Shot 5: phone in hand, bill paid (image + video 3 s)
```
IMAGE: Over-the-shoulder shot of a woman holding a modern smartphone vertically in her left hand above the pink desk, phone fills 45% of frame height, bright green screen, right thumb near the screen. Background is soft bokeh of roses, candle and the pink arch. [STYLE BLOCK]
```
```
VIDEO (3 s): Her thumb taps the screen once, she smiles slightly (face out of frame), the phone tilts gently toward camera. Slow push-in. Screen stays flat green.
```

### Shot 6: laptop slide (image + video 5 s)
```
IMAGE: Side three-quarter view of a slim silver laptop open on the pink marble desk, screen fills 60% of frame, bright green screen, a cup of latte and pink roses on the left, a notebook with gold pen on the right, sun shadows across the desk. [STYLE BLOCK]
```
```
VIDEO (5 s): Smooth slow lateral camera slide from left to right with a gentle parallax, roses pass in the foreground blur. No people. Screen stays flat green.
```

### Shot 7: three devices (image + video 3 s)
```
IMAGE: Front view of a laptop, an iPad standing on a stand and a smartphone leaning on a small pink book, lined up on the pink marble desk in front of the arch, all three screens bright green, roses on the left, candle and bow on the right, top 30% empty. [STYLE BLOCK]
```
```
VIDEO (3 s): Very slow orbit to the right around the devices, gentle sparkle of sunlight on the marble. Screens stay flat green.
```

**9:16 versions:** add to each image prompt *"vertical 9:16 composition, devices in the middle third, empty top third and bottom 15%"*.

## 6. What to send me after each generation

Download each clip (MP4) and each still (PNG/JPG) from Higgsfield, upload them here, and tell me the shot number. For each one I:
1. Check it: hands, green screen, light.
2. Key the green and put in the real recording (I follow the screen if it moves).
3. Add the text, the tab highlight and the end card.
4. Export `etsy-24s-16x9.mp4` (Etsy needs 5–15 s, so I also make a 15 s cut: shots 1, 3, 4, 6, 8) and `pinterest-24s-9x16.mp4`.

Note: Etsy only accepts 5–15 s video. **The Etsy cut is 15 s**, and the 24 s cut is for Pinterest, Instagram and the shop page.

**15 s Etsy cut:** 1 (2.5 s) → 3 (3.5 s) → 4 (2 s) → 5 (2.5 s) → 6 (2.5 s) → 8 (2 s).

## 7. Transitions, motion, text

- **Cuts:** hard cuts on the beat (most of them). Use a **match cut** at 2→3 (finger tap → close-up) and a **zoom-through** at 3→4 (the camera "flies into" the screen and the real recording fills the frame).
- **Pop-ups:** the stat card ("$1,231.97 left until payday") scales out of the screen to 115% with a soft shadow, like Ref 2 but bigger.
- **Text:**
  - The headline fades in over 0.4 s; the italic second line follows 0.15 s later.
  - Fonts are our v5 ones: serif headline in wine #5A0F33, italic in magenta #D6337A, pill in pink #F7A8C8.
- **Tab highlight (shot 6):** a pink pill moves under the active tab to match the screen.
- **Small stickers:** sparkles, a heart and coins from v5, very small and only 1–2 per shot.

## 8. Music and sound

Etsy plays videos silent, so sound is only for Pinterest and Instagram.
- **Music:** soft lo-fi or "morning café" piano with light finger snaps, 90–100 BPM, warm and happy, no lyrics.
  - Search terms for royalty-free libraries (Pinterest/Instagram built-in library, YouTube Audio Library, Pixabay Music): "soft lofi morning", "cozy cafe piano", "aesthetic vlog".
  - Use a track that allows commercial use.
- **SFX (very quiet):**
  - A soft **tap** on each screen tap.
  - A light **pop** when the card zooms out.
  - A **ding/sparkle** when the bill is ticked.
  - A **page whoosh** on the zoom-through.
  - A **candle crackle or café ambience** under shot 1.
- Seedance can make audio (`generate_audio`). Turn it **off** so the clips stay clean; I add music and SFX at the end.

## 9. Cost (Higgsfield)

- **Stills (Nano Banana):** about 1 credit for 2 images. 6 shots × 2 variations ≈ 6 credits. For 9:16 as well, about 12.
- **Video (Seedance 2.5):** the 480p draft is **15 credits per 5 s clip** (quoted by the API). 6 clips ≈ 90 credits, so 42 credits are not enough for all of them.
  - Make the clips on the Higgsfield website with your free/plan generations, or use fewer AI clips.
  - **Cheapest version:** AI video only for shots 1 and 2. Shots 3–7 are real recordings on still images, with motion added by me (slow push-in, parallax, hand placed in the still).
- I don't spend credits without your OK.
