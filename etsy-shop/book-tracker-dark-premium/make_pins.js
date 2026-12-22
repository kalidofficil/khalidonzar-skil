/*
 * make_pins.js: Pinterest pins (1000 x 1500, 2:3) for the Moonlit Library Book Tracker.
 *
 *   node make_pins.js          all pins  -> pins/NN-name.jpg (2000 x 3000 at dsf 2)
 *   node make_pins.js 01 05    only some
 *
 * Reuses the photo kit in make_photos.js. Every screen is the real spreadsheet (shots/). The blurred room behind,
 * the sharp room on pin 04 and the stickers were made with AI; each pin says so in small print.
 * Copy, boards and keywords: pins/PINS.md.
 */
'use strict';
process.env.PHOTO_W = '1000';
process.env.PHOTO_H = '1500';
const path = require('path');
const K = require('./make_photos.js');
const { W, H, INK, CREAM, MUTED, GOLD, MOONB, night, moon, shot, laptop, phone, frame, stk, room, monitor, render } = K;

const AIP = `<div class="abs" style="left:0;right:0;bottom:14px;text-align:center;z-index:20;font-size:12px;color:rgba(200,200,215,.6)">Real spreadsheet on screen · background and stickers made with AI · example covers are illustrations</div>`;
// big centred title block
const title = (y, kick, t, size = 92, sub = '') => `<div class="abs" style="left:50px;right:50px;top:${y}px;text-align:center;z-index:9">
  <div style="display:inline-block;padding:9px 24px;border-radius:99px;background:#FFE09A;color:${INK};font-weight:800;font-size:19px;letter-spacing:4px;text-transform:uppercase">${kick}</div>
  <h1 style="font-size:${size}px;margin-top:22px;line-height:.98;text-shadow:0 6px 30px rgba(0,0,0,.55)">${t}</h1>
  ${sub ? `<div style="margin-top:20px;font-size:27px;line-height:1.35;color:${CREAM};opacity:.9">${sub}</div>` : ''}</div>`;
// bottom band: what it is + brand
const band = (t = 'Book tracker spreadsheet · Google Sheets + Excel') => `<div class="abs" style="left:60px;right:60px;bottom:52px;z-index:12;text-align:center;padding:22px 20px;border-radius:24px;
  background:rgba(17,22,42,.82);border:1.5px solid rgba(255,158,196,.45);box-shadow:0 20px 50px rgba(0,0,0,.45)">
  <div style="font-family:Corm,serif;font-weight:700;font-size:36px;color:${CREAM}">🌙 The Moonlit <em style="color:${GOLD}">Library</em></div>
  <div style="margin-top:6px;font-size:20px;letter-spacing:2.5px;text-transform:uppercase;color:#FFE09A;font-weight:700">${t}</div></div>`;
const num = (n, t, s) => `<div style="display:flex;gap:16px;align-items:center;padding:8px 16px;border-radius:14px;background:rgba(28,36,72,.72);border:1px solid rgba(195,168,255,.25)">
  <div style="flex:none;width:42px;height:42px;border-radius:50%;background:${['#FF9EC4', '#A8D4FF', '#C3A8FF', '#FFE09A', '#8FF0D4', '#FFC2AE'][n % 6]};color:${INK};display:grid;place-items:center;font-weight:800;font-size:23px">${n}</div>
  <div><div style="font-size:24px;font-weight:700;color:${CREAM}">${t}</div><div style="font-size:17px;color:${MUTED};margin-top:2px">${s}</div></div></div>`;

const PINS = [
  ['01-shelves-fill-up', () => night(3) +
    title(70, 'Dark mode book tracker', 'Watch your <em>bookshelf</em> fill up', 80, 'Log a book once. The spines appear on your shelves in your genre colors.') +
    frame(55, 470, shot('m-shelves', 0, 0.08, 1, 0.6, 870), 5, -1.5) +
    stk('cat-books', 40, 1060, 190, -6) + stk('tea', 790, 1100, 140, 4) + stk('sparkles', 860, 400, 80) + band() + AIP],

  ['02-track-every-book-2027', () => night(2, 0.5) + moon(860, 380, 90, 0.95) +
    title(80, 'Reading journal 2027', 'Track every book you read in <em>2027</em>', 88) +
    laptop(60, 520, 880, 'm-dashboard', 0, 0, 1) +
    stk('open-book', 30, 1050, 170, -5) + stk('candle', 820, 1040, 140, 3) + band('Books · pages · audiobook hours · goals · charts') + AIP],

  ['03-cover-gallery', () => night(4, 0.2) +
    title(70, 'Cover gallery', 'Every book you read, <em>beautifully displayed</em>', 84, 'Type the ISBN and the cover appears.') +
    frame(80, 520, shot('m-gallery', 0, 0.1, 1, 0.62, 840), 5, 1.5) +
    stk('star-lamp', 830, 440, 140, 6) + stk('bouquet', 30, 1120, 150, -6) + band() + AIP],

  ['04-reading-aesthetic-desk', () => room('a5-library-desk.jpg', 0, 1000) +
    title(60, 'Cozy reading aesthetic', 'Your library, <em>after dark</em>', 100, 'A dark mode book tracker for Google Sheets.') +
    monitor(70, 450, 860, 'm-shelves', 0, 0.06, 1, 5) +
    stk('tulips', 40, 1000, 150, -4) + stk('mug', 830, 1040, 120, 4) + band() + AIP],

  ['05-12-things-to-track', () => night(11, 0.5) +
    title(60, 'For book lovers', '12 things to <em>track</em> as a reader', 84) +
    `<div class="abs" style="left:60px;top:270px;width:560px;z-index:9;display:grid;gap:9px">` +
    [['Books read', 'and your yearly goal'], ['Pages', 'per day and per month'], ['Audiobook hours', 'next to pages'], ['Ratings', 'with half stars'],
      ['Spice level', '0 to 5 🌶️'], ['Tropes & moods', 'your top one each month'], ['Series', 'and the next book to read'], ['TBR pile', 'with covers'],
      ['Wishlist', 'prices + release dates'], ['Monthly goals', 'books and pages'], ['Reading streaks', 'a color map of your year'], ['Favorite quotes', 'one per book']]
      .map(([t, s], i) => num(i + 1, t, s)).join('') + '</div>' +
    phone(660, 380, 300, 'm-dashboard', 0, 0, 0.5, 8, 4) + stk('cat-books', 700, 990, 150, 3) +
    `<div class="abs" style="left:640px;top:1150px;width:340px;text-align:center;z-index:9" class="note"><div class="note" style="font-size:30px">all 12 in one spreadsheet</div></div>` + band() + AIP],

  ['06-monthly-reading-goals', () => night(5, 0.9) + moon(870, 40, 90) +
    title(80, 'Monthly reading goals', 'Watch the <em>moon</em> fill up as you read', 80) +
    frame(40, 520, shot('m-goals', 0, 0.13, 0.62, 0.5, 920), 5) +
    `<div class="abs" style="left:0;right:0;top:1140px;text-align:center;z-index:9;font-size:60px;letter-spacing:22px">🌑🌒🌓🌔🌕</div>` + band('A book goal and a page goal for every month') + AIP],

  ['07-reading-month-mood-board', () => night(15, 0.7) +
    title(60, 'Reading mood board', 'Your reading month, <em>on one page</em>', 86, 'Book of the month · top trope · mood · a note to yourself') +
    frame(80, 480, shot('m-mood', 0, 0, 1, 0.72, 840), 5, -1.5) +
    stk('mood-sleepy', 820, 420, 140, 8) + stk('bow', 40, 1140, 120, -8) + band() + AIP],

  ['08-tbr-jar-next-read', () => night(7, 0.1) +
    title(60, 'TBR & wishlist', 'Can\'t choose? Let the <em>jar</em> pick your next read', 80, 'Filter by genre and pages. Your TBR pile shows with covers.') +
    frame(70, 540, shot('m-tbr', 0, 0, 1, 0.62, 860), 5, 1.5) +
    stk('cookie', 820, 470, 130, 8) + stk('letter', 40, 1130, 130, -6) + band() + AIP],
];

render(PINS, path.join(__dirname, 'pins'), process.argv.slice(2));
