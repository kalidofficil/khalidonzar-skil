// Writes listing/ETSY-TEXT.txt with the counted numbers of the kit. node listing-text.mjs
import fs from 'fs'; import { HERE } from './design.mjs'; import { SETS } from './build.mjs'; import { PICTURES, PHRASES, CARDS, PHOTO_ST, STICKERS, TOTAL } from './counts.mjs'; import { BADGES } from './content.mjs';
const PAGES = Object.values(SETS).flat().length, FILES = [...Object.keys(SETS).map((n) => n + '.pdf'), 'extras.zip'];
const TITLE = `Black Men Vision Board Kit 2027, Mens Vision Board Images, ${PICTURES} Pictures, Words, Affirmation Cards, Stickers, Gift for Black Men, Printable`;
const TAGS = ['mens vision board', 'vision board for men', '2027 vision board', 'vision board kit', 'black men vision', 'black vision board', 'vision board images', 'vision board photos', 'vision board sticker', 'vision board party', 'vision board words', 'affirmation cards', 'gifts for black men'];
const DESC = `Black men vision board kit 2027, ready to print: ${PICTURES} pictures of Black men and the life they are building, ${PHRASES} words and phrases, ${CARDS} affirmation cards and ${STICKERS} stickers.

Most vision board kits were not made with him in mind. This one was. It is for the man with his name on the door, the dad who learned to braid hair, the brother who checks on his friends and the one who is finally resting on purpose.

Short on time? Print one of the 3 finished boards. Six sheets, some tape, and it is on the wall tonight.

WHAT YOU GET
${TOTAL} pictures, words, cards and stickers on ${PAGES} printable pages:
• ${PICTURES} vision board pictures in 16 themes: 16 large (7.4 x 5.3 in) and 128 medium (3.6 x 2.6 in)
• ${PHRASES} words and phrases in forest green, cognac, brass and espresso
• ${CARDS} affirmation cards
• ${STICKERS} stickers: ${PHOTO_ST} photo stickers and ${BADGES.length} badges, on pages to print and as PNG files with a clear background
• 3 finished boards, 21.9 x 20 in each: The Builder, Dad, Out There
• 5 plan pages: a letter from December, nine parts of your life, twelve months and twelve wins, 12 question cards and 4 vision checks
• All ${PICTURES} pictures again in a small size for a planner or a journal

THE 16 THEMES
The Builder (career and business), Made by Hand (skilled trades), Dad, On My Knees (faith), Brotherhood, Strong (gym), Out There (sport and outdoors), Her and Me (Black love), Boarding (travel), The House, Sharp (style and grooming), Paid (money), At Ease (rest and peace of mind), Student of Life, Good Fuel (health and food) and Legacy.

You will see men from their twenties to seventy, with fades, locs, waves, cornrows and bald heads, in many shades and sizes. Some of them use a wheelchair, at work, at the gym and on stage. No brand logos and no swear words.

WORDS A REAL MAN WOULD SAY
"My name on the door." "Present, not perfect." "I braid hair now." "Therapy is a power move." "No excuses, some stretches." "Retire my mother."

WHO IT IS FOR
For yourself, for your husband, your son, your dad or your brother. Nice for a new year night with the boys, a men's group at church or a vision board party. National Vision Board Day is Saturday, January 9, 2027.

PRINTING
Every page fits US Letter and A4. Print at 100% (actual size). Matte photo paper or thick paper looks best, plain paper works too. A finished board fits on a 22 x 28 in poster board. No printer? A copy shop can print the files for you.

DIGITAL VISION BOARD
Place the PNG stickers and the 3 boards (JPG) in any app that opens pictures. The ${PICTURES} pictures are on the PDF pages, not in separate picture files.

HOW YOU GET IT
Instant download from Etsy: 4 PDF files and 1 ZIP. Nothing is shipped. On a phone, open Etsy in your browser, not in the app, to download.

GOOD TO KNOW
For personal use. Print as often as you like for yourself, but please do not share or sell the files or the pictures.
We made this kit at The QuietWins Studio with a little help from AI. The men in the pictures are not real people, but every page you see here is exactly the page you download.

Something not right with a file? Send us a message and we will fix it.`;
const ALT = [
  `Black men vision board kit 2027 printable: dark wall of pictures with a man in a green suit, a dad with his baby, a graduate, gym, travel, watch and house, ${TOTAL} pieces`,
  'Finished 2027 vision board for men in a wooden frame on a dark green wall, with pictures of Black men, words like Homeowner and Six figures',
  `What is inside the mens vision board kit: ${PICTURES} pictures, ${PHRASES} words and phrases, ${CARDS} affirmation cards, ${STICKERS} stickers, 3 finished boards and 5 plan pages`,
  `All ${PICTURES} vision board pictures of Black men on one page, from career and fatherhood to faith, gym, travel and legacy`,
  'Three ready made 2027 vision boards for Black men: The Builder, Dad and Out There, six sheets each to print',
  `${STICKERS} vision board stickers for men: photo cutouts of Black men, hard hat, boxing gloves, guitar, watch, and badges like Debt Free and Dad`,
  'Vision board words for men in green, cognac and brass: Debt free, Dad, Homeowner, Black love, Six figures, Protect my peace, Passport ready',
  'Vision board pictures of Black men for career and business, skilled trades, fatherhood and faith',
  'Vision board pictures of Black men for brotherhood, gym and strength, sport and outdoors, and Black love',
  'Vision board pictures of Black men for travel, first home, style and grooming, and money',
  'Vision board pictures of Black men for rest and peace of mind, learning and creativity, healthy food, and legacy with grandfather, son and grandson',
  'Affirmation cards for Black men in forest green, brown and brass, printable, eight of 32 cards',
  'Vision board picture sizes in inches: 7.4 x 5.3, 3.6 x 2.6 and 1.8 x 1, shown with a Black dad lifting his toddler in a field',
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
Primary color: green. Secondary color: brown. Holiday: New Year's, if Etsy shows the field.
Shop section: the same one as the Black Girl Vision Board Kit.
Upload the 5 files: ${FILES.join(', ')}

5) DESCRIPTION
${DESC}

6) PHOTOS
Upload them in the order of the numbers, 01 first.

7) ALT TEXT, in the order of the photos
${ALT.map((a, i) => `${String(i + 1).padStart(2, '0')}. ${a}`).join('\n')}

8) VIDEO
Upload video-black-men-kit.mp4

9) AFTER JANUARY 9
Delete the sentence "National Vision Board Day is Saturday, January 9, 2027." from the description.
`); console.log(TITLE.length, TITLE, '|', TOTAL, 'pieces', PAGES, 'pages', DESC.length);
