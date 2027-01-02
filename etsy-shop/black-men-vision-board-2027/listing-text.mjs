// Writes listing/ETSY-TEXT.txt with the counted numbers of the kit. node listing-text.mjs
import fs from 'fs'; import { HERE } from './design.mjs'; import { SETS } from './build.mjs'; import { PICTURES, LUXURY, PHRASES, CARDS, PHOTO_ST, STICKERS, TOTAL } from './counts.mjs'; import { BADGES } from './content.mjs';
const PAGES = Object.values(SETS).flat().length, FILES = [...Object.keys(SETS).map((n) => n + '.pdf'), '5-stickers-png-boards-jpg.zip'];
const TITLE = `Black Men Vision Board Kit 2027, Mens Vision Board Pictures, ${PICTURES} Images, Luxury Cars, Watches, Money, Affirmation Cards, Stickers, Printable`;
const TAGS = ['mens vision board', 'vision board for men', '2027 vision board', 'vision board kit', 'black men vision', 'black vision board', 'vision board images', 'vision board photos', 'vision board sticker', 'vision board party', 'vision board cutouts', 'affirmation cards', 'luxury vision board'];
const LIFE = PICTURES - LUXURY;
const DESC = `Black men vision board kit 2027, ready to print: ${PICTURES} vision board pictures of Black men and the life they are building, ${PHRASES} words and phrases, ${CARDS} affirmation cards and ${STICKERS} stickers.

${LUXURY} pictures are pure luxury: the red car, the watch, the gold, the jet, the yacht, the good suit and the big house on the hill. The other ${LIFE} are what it is all for: his kids, his faith, his brothers, his health and the woman he loves.

Short on time? Print one of the 4 finished boards. Six sheets, some tape, and it is on the wall tonight.

WHAT YOU GET
${TOTAL} pictures, words, cards and stickers on ${PAGES} printable pages:
• ${LUXURY} luxury pictures: 10 that fill a page (7.4 x 9.6 in), 2 that fill half a page and 96 medium ones (3.6 x 4.4 in)
• ${LIFE} life pictures in 16 themes: 16 large (7.4 x 5.3 in) and 128 medium (3.6 x 2.6 in)
• ${PHRASES} words and phrases in forest green, cognac, brass and espresso
• ${CARDS} affirmation cards
• ${STICKERS} stickers: ${PHOTO_ST} photo stickers and ${BADGES.length} badges, on pages to print and as PNG files with a clear background
• 4 finished boards, 21.9 x 20 in each: The Good Life, The Builder, Dad, Out There
• 5 plan pages: a letter from December, nine parts of your life, twelve months and twelve wins, 12 question cards and 4 vision checks
• All ${PICTURES} pictures again in a small size for a planner or a journal

THE LUXURY COLLECTION
Dream cars, motorcycles, watches, gold and jewelry, cash, closing the deal, the corner office, private jets, first class, yachts, villas by the sea, the city at night, the penthouse, the estate, the library and the home cinema, tailored suits, the dressing room, training before sunrise, dinner for two, golf and chess with friends, family money and a cabin in the snow.

THE 16 THEMES
The Builder (career and business), Made by Hand (skilled trades), Dad, On My Knees (faith), Brotherhood, Strong (gym), Out There (sport and outdoors), Her and Me (Black love), Boarding (travel), The House, Sharp (style and grooming), Paid (money), At Ease (rest and peace of mind), Student of Life, Good Fuel (health and food) and Legacy.

You will see men from their twenties to seventy, with fades, locs, waves, cornrows and bald heads, in many shades and sizes. Some of them use a wheelchair, at work, at the gym and on stage. No brand logos and no swear words.

WORDS A REAL MAN WOULD SAY
"Own the building." "Multiple streams of income." "My name on the door." "Present, not perfect." "I braid hair now." "Therapy is a power move." "No excuses, some stretches." "Retire my mother."

WHO IT IS FOR
For yourself, for your husband, your son, your dad or your brother. Nice for a new year night with the boys, a men's group at church or a vision board party. National Vision Board Day is Saturday, January 9, 2027.

PRINTING
Every page fits US Letter and A4. Print at 100% (actual size). Matte photo paper or thick paper looks best, plain paper works too. A finished board fits on a 22 x 28 in poster board. No printer? A copy shop can print the files for you.

DIGITAL VISION BOARD
Place the PNG stickers and the 4 boards (JPG) in any app that opens pictures. The ${PICTURES} pictures are on the PDF pages, not in separate picture files.

HOW YOU GET IT
Instant download from Etsy: 4 PDF files and 1 ZIP. Nothing is shipped. On a phone, open Etsy in your browser, not in the app, to download.

GOOD TO KNOW
For personal use. Print as often as you like for yourself, but please do not share or sell the files or the pictures.
We made this kit at The QuietWins Studio. The pictures came to life with AI tools, so these men are not real people. We picked every one, checked hands, faces and watches, and laid out each page ourselves.

Something not right with a file? Send us a message and we will fix it.`;
const ALT = [
  `Black men vision board kit 2027, printable, ${PICTURES} pictures: bearded man in a dark suit with a red sports car, green watch, private jet, yacht, villa and boxer around him`,
  `Dark hall with vision board pictures of Black men on both walls, a big gold ${PICTURES} on the floor and a finished 2027 vision board at the end`,
  'Finished 2027 luxury vision board for men in a dark frame on a green wall, with a private jet, watches, a red sports car and words like The good life',
  `What is inside the mens vision board kit: ${PICTURES} pictures, ${PHRASES} words and phrases, ${CARDS} affirmation cards, ${STICKERS} stickers, 4 finished boards and 5 plan pages on a walnut table`,
  'Luxury vision board pictures for Black men: private jet, red supercar, watch box, couple on hotel stairs, yacht, gold chain, overwater villa and tailored suit',
  `All ${LUXURY} luxury vision board images in the kit on one page: cars, watches, money, jets, yachts, suits, penthouse and estate`,
  `${LIFE} vision board pictures of Black men in real life, from career and fatherhood to faith, gym, travel and legacy`,
  'Four ready made 2027 vision boards for Black men in frames on a green wall: The Good Life, The Builder, Dad and Out There',
  'Making a vision board for men at a walnut table with cut out pictures of cars, watches and a yacht, scissors and black coffee',
  `All ${STICKERS} vision board stickers for men: photo cutouts of a red sports car, gold bars, watch, yacht, Black men in suits, and badges like Debt Free and Dad`,
  'Printable stickers for men on a brown leather notebook: man in a black tuxedo, red sports car, gold bars, green watch, private jet and boxing gloves',
  'Vision board words for men in green, cognac and brass: Millionaire, Own the building, Debt free, Dad, Black love, Multiple streams of income',
  `Affirmation cards for Black men in forest green, brown and brass, printable, eight of ${CARDS} cards`,
  'Vision board pictures of Black men for career and business, skilled trades, fatherhood and faith',
  'Vision board pictures of Black men for brotherhood, gym and strength, sport and outdoors, and Black love',
  'Vision board pictures of Black men for travel, first home, style and grooming, and money',
  'Vision board pictures of Black men for rest and peace of mind, learning and creativity, healthy food, and legacy with grandfather, son and grandson',
  'Vision board picture sizes in inches: 7.4 x 9.6, 7.4 x 5.3, 3.6 x 4.4 and 3.6 x 2.6, plus small copies for a planner',
  'Plan pages of the 2027 vision board kit for men: letter from December, nine parts of my life, twelve monthly wins and twelve question cards',
  'How the printable vision board kit for men works: download the PDF files, print on US Letter or A4, cut, hang it'];
if (TITLE.length > 140 || TAGS.length !== 13 || TAGS.some((t) => t.length > 20) || new Set(TAGS).size !== 13 || ALT.some((a) => a.length > 250)) throw new Error('over an Etsy limit: ' + [TITLE.length, TAGS.filter((t) => t.length > 20), ALT.map((a) => a.length)].join(' | '));
fs.writeFileSync(`${HERE}/listing/ETSY-TEXT.txt`, `BLACK MEN VISION BOARD KIT 2027: COPY AND PASTE

1) TITLE
${TITLE}

2) TAGS (paste this line, Etsy splits it at the commas)
${TAGS.join(', ')}

3) PRICE
4.90 USD, quantity 999

4) TYPE AND CATEGORY
Digital files. Category: Art & Collectibles > Prints > Digital Prints
Who made it: I did. Creation: with the help of AI tools, the same answer as on our other listings.
Primary color: green. Secondary color: brown. Holiday: New Year's, if Etsy shows the field.
Shop section: the same one as the Black Girl Vision Board Kit.
Upload the 5 files: ${FILES.join(', ')}

5) DESCRIPTION
${DESC}

6) PHOTOS
Upload all 20 in the order of the numbers, 01 first. 01 is the thumbnail.

7) ALT TEXT, in the order of the photos
${ALT.map((a, i) => `${String(i + 1).padStart(2, '0')}. ${a}`).join('\n')}

8) VIDEO (Etsy takes one per listing)
Upload video-1-the-hall.mp4. Keep video-2-from-file-to-wall.mp4 for Pinterest, or change to it after two weeks and compare.

9) AFTER JANUARY 9
Delete the sentence "National Vision Board Day is Saturday, January 9, 2027." from the description.
`); console.log(TITLE.length, TITLE, '|', TOTAL, 'pieces', PAGES, 'pages', DESC.length);
