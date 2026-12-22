# Ultimate 2027 Planner v3: creative redesign

## 1. What the research says

**Measured (eRank, Etsy USA, 2026-12-22):**

| Keyword | Avg monthly searches | Competing listings |
|---|---|---|
| goodnotes stickers | 253 (Google 480) | 80,284 |
| cute planner stickers | 124 | 126,175 |
| cute digital planner | 51 (Google 90) | 60,491 |
| coquette planner | under 20 | 5,413 |
| aesthetic digital planner | under 20 | 37,884 |
| pink digital planner | under 20 | 77,290 |
| that girl planner | under 20 | 86,669 |
| feminine planner | under 20 | 5,357 |
| girly / pastel / purple / luxury digital planner | under 20 | – |

Few buyers type the style words. They search "digital planner 2027", "goodnotes planner",
"cute digital planner", then choose by the thumbnail. **So the look sells through the photos, not
the tags.** "cute digital planner" is worth a tag.

**Earlier Pinterest study (78 public pins, measured in our research report):** how-to and value pins
averaged 1,524 saves; Etsy listing pins 170. Top pins use one big title, often a number, the product
on a tablet, and pastel or cream backgrounds.

**Honest note:** Pinterest search pages now load by script only, so this session could not read new
live pins. The style direction below comes from the earlier measured study and the 4 reference
images you sent (lilac marble cover, pink budget pin, stacked colour tabs, burgundy velvet scene).
We took the mood only: no layouts, words or art were copied.

What the references share: a bright pastel base, coloured tabs that read as "many sections", lots of
cute small art, a clear big title, a number that proves value (pages, stickers).

## 2. Colour identity

| Role | Name | Hex |
|---|---|---|
| Ink and deep accents | Deep navy | `#26315A` |
| Paper | Warm ivory | `#FFFCF8` |
| Main accent | Dusty lavender | `#8B78C4` (deep) · `#C9B9EC` (mid) · `#F1ECFA` (soft) |
| Days, stickers | Baby pink | `#C8728F` · `#F5BFCF` · `#FCEAF0` |
| Weeks, notes | Powder blue | `#5F8BBD` · `#B4D0EE` · `#EAF2FB` |
| Life pages | Soft mauve | `#A8698C` · `#DDB0CB` · `#F8EBF3` |
| Year pages | Champagne gold | `#B38A4E` · `#E6CC96` · `#FAF2E2` |

**Section system:** every page knows its section and uses that section's three tones for the
kicker line, the title accent, the underline, the washi tape, the box title pills and the selected
chip. The tab rail is a stack of pastel tabs (lavender, pink, blue, mauve, gold) so the planner reads
as "colour-coded" at a glance, while navy text and ivory paper keep it calm.

**Colourways:** Lavender Dream (lavender lead), Blush Ribbon (pink lead), Midnight Navy (dark mode
with lavender, pink and gold lights).

## 3. Typography

| Use | Font | Why |
|---|---|---|
| Titles | Cormorant Garamond 500–700, italic for the accent word | editorial, premium |
| Kickers, tabs, chips, box titles | Quicksand 600–700 (new) | modern, rounded, cute |
| Body and writing lines | Jost 300–500 | clean, readable |
| Little quotes, sticker words | Pinyon Script | handwritten accent |
| Cover year | Italiana | elegant numerals |

Marketing photos only: Playfair Display (big titles) and Dancing Script (brush script), used on the main thumbnail.

All fonts are open licence (SIL OFL); licence files are in `fonts/`.

## 4. Cute details (functional first)

- **54 drawn illustrations** in one style (`illus.mjs`): pastel fill, navy outline, white shine.
  Coffee, books, stationery, study, money, self-care, seasons, bows, hearts, stars.
- **Header illustration on every page:** coffee on day pages, calendar on weeks, a seasonal art on
  each month (snowflake, heart, tulip, umbrella, flower, sun, ice cream, shell, books, leaf,
  pumpkin, tree), piggy bank on finance, candle on wellness, plant on home, and so on.
- **Washi tape** on the top of each page, in the section colour.
- **60 original mini quotes** in script on every day and week page, e.g. "Small steps still count".
- **Soft pill box titles** and rounded boxes. Writing space is the same size as v2.

## 5. Sticker collection

302 stickers in 24 packs (v2: 236 in 16). New in v3, all drawn in the same illustrated style with a
white die-cut border:

| Pack | Stickers |
|---|---|
| Cozy coffee & books | 6 |
| Cute stationery | 8 |
| Study & work cuties | 6 |
| Shopping & money | 7 |
| Pamper cuties | 6 |
| Holiday cuties | 12 |
| Hearts, bows & sparkles | 9 |
| Sweet words (illustration + script word) | 12 |

Plus the 5 AI luxe covers and 8 AI photo stickers in the Bonus-Luxe folder.

## 6. v2 → v3

| | v2 | v3 |
|---|---|---|
| Palette | lilac + navy, one accent per theme | 5 pastel section colours on ivory + navy |
| Tabs | one colour, selected tab darker | pastel stacked tabs, selected tab lavender |
| Headings | serif + Jost caps | serif + rounded Quicksand caps |
| Decoration | small line art (bow, sprig, moon) | 54 colour illustrations, washi tape, seasonal art |
| Quotes | none | 60 original quotes on 489 day and week pages |
| Box titles | plain caps | coloured pill per section |
| Stickers | 236 / 16 packs | 302 / 24 packs |
| File size (one PDF) | 6.7 MB | 5.7 MB (new two-layer rendering) |
| Pages, links, calendar buttons | same | same, all checked |

## 7. Technical

- Rendering now uses two shared layers per page: the page body (one per template and section) and
  the tab rail (one per open tab). Only dates, titles, quotes and links are drawn per page. This made
  each file smaller even with all the new art.
- `verify_links.py` checks every link in all 12 PDFs.
