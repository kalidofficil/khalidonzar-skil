# Ultimate 2027 Planner v3: image prompts (Higgsfield · Nano Banana)

You make the images yourself on the Higgsfield website. This file gives each prompt, the aspect ratio
and the pixel size to ask for, and the file name to upload back here.

## How to keep the real planner in every photo

There are two ways. Use **A** for every Etsy photo.

**A. Green screen (recommended).** The prompt asks for a tablet whose screen is flat chroma green
`#00FF00`. Our script `composite.py` finds the green area and puts a REAL planner page on it, pixel
for pixel. The interface can never change, and every Etsy photo shows the real product.

**B. Reference image.** Upload one of our real page screenshots (folder `refs/` in
`QuietWins-Ultimate-2027-v3-References.zip`) as the reference, and add this line to the prompt:
> Show the uploaded planner page on the tablet screen exactly as it is. Do not redraw, translate,
> restyle or change any text, colour, tab or layout on the screen.

AI models still change small text, so check every result. Use B only for Pinterest mood images, and
if any text on the screen changed, put it back through A.

## Brand look (paste at the end of any prompt if a result drifts)
> Colour palette: dusty lavender #B9A8E0, soft baby pink #F6C3D2, powder blue #BCD6EF, soft mauve
> #D7A9C4, warm ivory #FFFCF8, champagne gold #D2AF74, deep navy accents #26315A. Bright, airy,
> feminine and premium. Soft daylight. Not dark, not heavy, not cluttered.

## Rules for every prompt
- No logos, brand names, or readable text unless the prompt asks for it.
- No apple logo or real product on the tablet.
- No real books with readable titles, no copyrighted characters.
- Nothing covers the green screen: no hands, stylus tips, petals or ribbons on it.
- Make 2 or 3 tries and keep the best. Use the highest resolution offered.

## Sizes at a glance

| Use | Aspect | Ask for | Final size we export |
|---|---|---|---|
| Etsy listing photo / thumbnail | 4:3 | 2048 × 1536 or larger | 3000 × 2250 |
| Etsy square (also good for Instagram) | 1:1 | 2048 × 2048 | 2000 × 2000 |
| Pinterest pin | 2:3 | 1536 × 2304 | 1000 × 1500 |
| Video scene (Etsy, 5–15 s) | 4:3 | 2048 × 1536 | 1440 × 1080 |
| Reels / TikTok / Pinterest video | 9:16 | 1152 × 2048 | 1080 × 1920 |
| Portrait cover | 3:4 | 1620 × 2160 | 1620 × 2160 |
| Landscape cover | 4:3 | 2160 × 1620 | 2160 × 1620 |
| Sticker or icon sheet | 1:1 | 2048 × 2048 | cut into PNGs |
| Texture / paper | 1:1 | 2048 × 2048, seamless | 2048 × 2048 |

---

## 1. Covers (5 images) → `v3-cover-01..05.jpg`, 3:4, 1620 × 2160
We add our own "2027 digital planner" label on top, so ask for art with an empty centre.

**v3-cover-01, lavender bow toile**
> Flat illustrated planner cover background, 3:4. Pale lavender background with a delicate
> repeating pattern of small pink satin bows, tiny pearls and sprigs of white blossom, drawn in a
> soft hand-painted watercolour style. A calm empty ivory oval in the centre, about 55% of the width,
> with a thin champagne-gold double border. Even, flat, front-on view. No text.

**v3-cover-02, baby pink quilted**
> Close-up photo of soft baby pink quilted satin with a diamond stitch pattern, filling the frame,
> front-on, evenly lit. A large ivory satin bow is tied at the top centre. Champagne-gold tiny studs
> where the stitches cross. Leave the middle 60% calm for a label. 3:4, no text.

**v3-cover-03, powder blue florals**
> Watercolour illustration, 3:4: powder blue background, loose bouquets of white and pale pink
> hydrangeas and forget-me-nots growing in from the corners, leaving a large calm centre. Delicate,
> airy, premium stationery style. No text.

**v3-cover-04, mauve marble and gold**
> Flat lay photo, front-on, 3:4: soft mauve and ivory marble with thin champagne-gold veins, a
> narrow lavender satin ribbon running vertically down the left third. Bright and soft, not dark.
> Calm centre. No text.

**v3-cover-05, navy starry night (for the dark edition)**
> Illustrated cover, 3:4: deep navy background with tiny champagne-gold stars, small pink bows and
> a thin crescent moon in the top right corner, scattered sparsely. Soft and cute, not busy. Calm
> centre. No text.

## 2. iPad mockups, green screen (6 images) → `v3-mock-01..06.jpg`, 4:3, 2048 × 1536+

**v3-mock-01-hero (main thumbnail)**
> Bright premium product photo, 4:3. A modern tablet with a thin white bezel stands upright in
> portrait on a soft lavender linen surface, angled 10 degrees toward the camera, in the right 55% of
> the frame. The screen is completely filled with flat solid pure chroma green #00FF00, evenly lit,
> with no reflections, no glare, no icons and sharp straight edges. Around the base: baby pink
> peonies, a large pale pink satin bow, a champagne-gold pen lying flat, two pearl hair clips and a
> small ivory candle. The left 40% is calm, soft lavender, empty for a headline. Soft morning
> daylight, airy, feminine, luxury stationery brand, photorealistic.

**v3-mock-02-desk**
> Top-down flat lay, 4:3, on warm ivory linen. A tablet in landscape in the centre, screen completely
> filled with flat solid pure chroma green #00FF00, evenly lit, crisp edges, nothing on it. Around it,
> not touching the screen: an iced latte with pink milk foam, a lavender notebook, a champagne-gold
> paperclip tray, a pink washi tape roll, a small vase of sweet peas and a powder blue satin ribbon.
> Clean, bright, airy, photorealistic.

**v3-mock-03-duo**
> Elegant bright desk on white marble with thin gold veins, 4:3. Two tablets: one in portrait on a
> small gold stand on the left, one lying in landscape on the right. Both screens completely filled
> with flat solid pure chroma green #00FF00, evenly lit, crisp edges. Between them a crystal vase of
> pink tulips and a small stack of blank pastel notebooks (no text). Nothing covers the screens.
> Soft daylight, premium, photorealistic, empty band at the top.

**v3-mock-04-cozy**
> Cozy bright bedroom morning scene, 4:3. A tablet in portrait leans on a soft cream knit pillow on
> a white duvet. Screen completely filled with flat solid pure chroma green #00FF00, evenly lit, no
> glare, crisp edges. Beside it: a ceramic mug of coffee with steam, a croissant on a pink plate, a
> lavender satin sleep mask, sunlight through sheer curtains. Calm, airy, photorealistic.

**v3-mock-05-vanity (dark edition, still bright)**
> Soft evening vanity scene, 4:3. A tablet in portrait on a gold easel, screen completely filled
> with flat solid pure chroma green #00FF00, evenly lit, crisp edges. Around it: a pink glass candle
> holder with a lit candle, pearl necklace, unbranded glass perfume bottle, powder blue silk. Warm
> golden fairy-light bokeh behind, but the scene stays light and pretty, not dark. Photorealistic.

**v3-mock-06-hand-free-angle**
> Side angle close-up, 4:3. A tablet in landscape lies on a pale pink velvet cushion, seen from 30
> degrees above. Screen completely filled with flat solid pure chroma green #00FF00, evenly lit, no
> reflections, crisp edges. A champagne-gold pen lies next to it, a scatter of tiny pearls and a
> lavender bow in the front corner. Shallow depth of field on the background only; the screen edges
> stay sharp. Photorealistic.

## 3. Stationery photography (3 images) → `v3-still-01..03.jpg`, 4:3
Used as backgrounds for info photos (sticker photo, "what's inside" photo).
> Bright flat lay on warm ivory paper, 4:3: pastel stationery in lavender, baby pink and powder blue
> (blank notebooks, washi tape rolls, a gold pen, paper clips, a small bow), arranged around the
> edges only. The middle 60% is empty and evenly lit. No text, no logos. Photorealistic.

Variations: (02) the same on lavender linen; (03) the same on pale pink satin.

## 4. Flowers & illustrations (2 sheets) → `v3-floral-01..02.jpg`, 1:1, 2048 × 2048
> Sticker sheet, 1:1: 12 separate watercolour flower illustrations (peony, sweet pea, tulip, rose,
> hydrangea sprig, forget-me-not, cherry blossom branch, lavender sprig, daisy, small bouquet with a
> bow, single leaf, tiny flower crown). Pastel lavender, baby pink, powder blue, mauve and ivory
> with champagne-gold accents. Each one well apart from the others, on a flat solid pure chroma
> green #00FF00 background. No shadows on the green, no text.

Sheet 02: the same with "seasonal illustrations: snowy branch, Easter tulips, summer lemons, seashell,
autumn leaves, pumpkin, cocoa mug, small gift box, Ramadan lantern, crescent moon with stars, heart
balloon, birthday cake".

## 5. Transparent stickers (4 sheets) → `v3-stickers-01..04.jpg`, 1:1, 2048 × 2048
Nano Banana cannot make true transparency, so we ask for a green background and our script
`cut_stickers.py` cuts each sticker out with a white die-cut border.
> Sheet of 12 cute die-cut stickers, 1:1, kawaii flat illustration style with a thin navy outline
> and a thick white border around each sticker: [THEME]. Pastel lavender, baby pink, powder blue,
> soft mauve and champagne gold. Each sticker well apart, on a flat solid pure chroma green #00FF00
> background, no shadow on the green, no text.

Themes, one per sheet:
- 01: coffee cups, iced latte, croissant, cake slice, open book, stack of books, reading glasses
- 02: notebooks, pencils, gold pen, scissors, paper clips, washi tape, envelope, calendar page
- 03: piggy bank, coin stack, wallet, shopping bag, gift box, receipt, credit card (no numbers)
- 04: candle, bath tub with bubbles, face mask, plant, water bottle, sleep mask, yoga mat

## 6. Bows, hearts & sparkles (1 sheet) → `v3-bows-01.jpg`, 1:1, 2048 × 2048
> Sheet of 16 separate 3D-looking glossy decorations, 1:1: satin bows in pink, lavender and powder
> blue, puffy hearts, champagne-gold sparkles and four-point stars, a pearl string, small ribbons.
> Soft studio light, each item well apart, on flat solid pure chroma green #00FF00, no shadow on the
> green, no text.

## 7. Icons (1 sheet) → `v3-icons-01.jpg`, 1:1, 2048 × 2048
> Set of 20 simple rounded line icons in a 4 x 5 grid, 1:1: home, calendar, target, heart, wallet,
> house, plane, book, fork and knife, sticky note, star, moon, sun, drop, checklist, clock, gift,
> leaf, bow, sparkle. Deep navy 2 px rounded line with soft lavender fill accents. Each icon well
> apart, on flat solid pure chroma green #00FF00, no text.

(The planner already has its own drawn icons. Use these for Pinterest pins and Canva graphics.)

## 8. Textures (4 images) → `v3-tex-01..04.jpg`, 1:1, 2048 × 2048, seamless
> Seamless tileable texture, 1:1, front-on and evenly lit: [THEME]. Very soft, bright, low contrast,
> suitable as a background behind text.
- 01: lavender linen weave
- 02: baby pink satin with soft folds (low contrast)
- 03: ivory watercolour paper with faint champagne-gold flecks
- 04: powder blue gingham, small check

## 9. Etsy thumbnails (3 backgrounds) → `v3-thumb-01..03.jpg`, 4:3, 2048 × 1536+
We add the title, badges and the real pages ourselves. These are the photo backgrounds only.

**v3-thumb-01, "pastel stage"**
> Bright pastel product stage, 4:3: a soft lavender backdrop meeting a baby pink floor, a low round
> ivory pedestal in the right half, large pink and lavender satin bows and peonies at both edges,
> champagne-gold confetti sparkles. On the pedestal stands a tablet in portrait whose screen is
> completely filled with flat solid pure chroma green #00FF00, evenly lit, crisp edges. Left 40% calm
> for a headline. Soft studio light, premium, photorealistic.

**v3-thumb-02, "fanned tablets"** (note: in the first try the tablets overlapped, so the back screens could not be filled exactly. Ask for "three tablets side by side, slightly apart, not overlapping".)
> Top-down, 4:3, on pale pink satin: three tablets fanned out like cards, each screen completely
> filled with flat solid pure chroma green #00FF00, evenly lit, crisp edges, nothing on the screens.
> A lavender satin bow and baby's breath flowers along the bottom edge. Calm top band for a title.
> Photorealistic.

**v3-thumb-03, "window light"**
> Bright desk by a window, 4:3, sheer curtains, warm ivory wall. A tablet in landscape on a white
> desk, screen completely filled with flat solid pure chroma green #00FF00, evenly lit, crisp edges.
> A vase of pink garden roses and a lavender candle on the left. Soft shadows from the window.
> Photorealistic, premium.

## 10. Pinterest images (3) → `v3-pin-01..03.jpg`, 2:3, 1536 × 2304
> Vertical lifestyle photo, 2:3: [SCENE]. A tablet whose screen is completely filled with flat solid
> pure chroma green #00FF00, evenly lit, crisp edges, nothing covering it. Calm empty top 30% for a
> title. Bright, airy, feminine, photorealistic.
- 01: on a café table with a pink latte and a croissant, lavender tablecloth
- 02: on a bed with a cream knit blanket, a pink bow and a mug of tea
- 03: on a vanity with pearls, pink tulips and a gold mirror edge

## 11. Lifestyle photos (3) → `v3-life-01..03.jpg`, 4:3
> Lifestyle photo, 4:3: [SCENE], a tablet with a screen completely filled with flat solid pure chroma
> green #00FF00, evenly lit, crisp edges, nothing covering it. Only hands from the wrist down are
> allowed, and they must not touch or cover the screen. Bright, soft, premium, photorealistic.
- 01: a woman's hands holding a lavender mug next to the tablet on a white desk
- 02: a picnic blanket in pastel gingham with strawberries and the tablet
- 03: a study desk with a pastel lamp, notebooks and the tablet in landscape

## 12. Video scenes (4) → `v3-vid-01..04`, 4:3 (2048 × 1536) and 9:16 (1152 × 2048)
Make the still first, then animate it with a short, slow camera move (5 s). Keep the screen green
during the whole clip; we put the real page on it, frame by frame.
> Slow 5-second push-in toward [SCENE from section 2]. Only the camera moves; the tablet and the
> objects stay still. The tablet screen stays completely flat solid pure chroma green #00FF00 for
> the whole clip, evenly lit, crisp edges, nothing passes in front of it. Soft daylight, no flicker.

Suggested clips: (01) hero push-in, (02) desk flat lay slow rotate, (03) cozy bed tilt-down,
(04) vanity candle flicker with a static camera.

---

## Canva Business: what helps

- **Brand Kit:** save the palette above, our fonts (Cormorant Garamond, Quicksand, Pinyon Script,
  Jost) and the shop logo, so every pin and photo uses the same look.
- **Mockups app:** quick device mockups from our real page screenshots (refs zip). Good for extra
  Pinterest pins.
- **Background Remover:** clean up a sticker or flower if `cut_stickers.py` leaves a green edge.
- **Magic Resize:** turn one finished 4:3 Etsy photo into a 2:3 pin, a 1:1 post and a 9:16 story.
- **Bulk Create:** make 12 pins at once from a spreadsheet of headlines ("12 months", "300+
  stickers"...).
- **Magic Expand:** widen a photo to make room for a headline.

**Licence warning:** Canva's content licence does not allow selling Canva elements, photos or
stickers on their own or inside a product file people download (for example as PNG stickers in our
zip). Use Canva elements only on marketing images (pins, Etsy photos), never inside the planner or
the sticker files. Everything inside our product is drawn by us or made by us with AI tools.

## AI disclosure (keep in the listing)
> Made by The QuietWins Studio with the help of AI tools for design and production. Every photo
> shows the real planner pages. The luxe covers, photo stickers and photo scenes were made with AI
> image tools.
