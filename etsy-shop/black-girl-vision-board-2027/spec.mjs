// Writes PAGE-SPEC.md from the real pages: sizes are measured on the rendered page, not typed by hand.
import fs from 'fs';
import path from 'path';
import { open, render, make, SETS } from './build.mjs';
import { C, HERE, PAGE } from './design.mjs';
import { ROOMS } from './rooms.mjs';
const WHY = [
  [/ROOM \d+ OF 12|· Room/i, 'Door', 'Opens the month and says which part of life it is. Can be framed; the same picture becomes the phone wallpaper'],
  [/VISION BOARD KIT/i, 'Cover', 'Says at once what the kit is and shows the house idea'],
  [/big picture/i, 'Big picture', 'The anchor of a home-made board. One large picture does more than twenty small ones'],
  [/Already true/i, 'Lines to cut', 'Eight sentences said from December 2027. They replace the usual quotes'],
  [/3 pictures/i, 'Pictures', 'One wide and two tall pictures, so a board gets more than one shape'],
  [/4 pictures/i, 'Pictures', 'Four medium pictures that tell the story of the room'],
  [/9 small/i, 'Pictures', 'Objects and close-ups that fill the gaps between big pictures'],
  [/words 1 of 2|words 2 of 2/i, 'Words', 'Seventeen words in seven type styles and three sizes, so the board does not look like one font'],
  [/affirmation cards/i, 'Cards', 'Ten cards for the board, a mirror, a wallet or a planner'],
  [/Month page/i, 'Month page', 'Keeps the kit in use after the first evening: one question, four steps, three habits'],
  [/START HERE/i, 'Guide', 'Three ways to use the kit, what is in a room, how to print. Nobody should have to guess'],
  [/floor plan/i, 'Floor plan', 'One sentence for each part of life on one page. It decides which rooms to print'],
  [/Before you glue/i, 'Guide', 'Three layouts for a board that looks designed, not messy'],
  [/Goals/i, 'Goal page', 'Turns a picture into a next step'],
  [/House rules/i, 'Print to hang', 'Five rules and three of her own. Works alone in a frame'],
  [/Invitations/i, 'Party', 'Two invitations to fill in by hand'],
  [/Hosting plan/i, 'Party', 'Two-hour plan with a shopping list, so the party runs itself'],
  [/Talk cards/i, 'Party', 'Questions that start a real conversation before the scissors come out'],
  [/bingo/i, 'Party', 'Two different cards per page, eight in all'],
  [/Ready-made board \d/i, 'Board guide', 'Shows the finished board and the order of its six sheets'],
  [/sheet \d of 6/i, 'Board sheet', 'One of six sheets. No picture is split between two sheets, so taping does not have to be perfect'],
  [/twelve keys/i, 'Keys', 'The idea nobody else has: a dated key goes on the board when a dream happens'],
  [/Put yourself in it/i, 'Photo frames', 'Her own face belongs on her own board'],
  [/Board titles/i, 'Words', 'Titles for the middle of the board'],
  [/Letters/i, 'Letters', 'For her name and the words the kit does not have'],
  [/photo stickers/i, 'Photo stickers', 'Real-looking objects and women with a white border, sorted by theme, so she finds a sticker for every dream'],
  [/Drawn stickers/i, 'Drawn stickers', '126 designs in three colour ways, so the board stays in one palette'],
  [/words and phrases to cut/i, 'Word Book', '36 pieces for one theme: short words, phrases and full sentences in different shapes'],
  [/Planner minis/i, 'Minis', 'Every picture again in a small size for planners and journals'],
  [/tape/i, 'Paper tape', 'Hides joins and ties the pictures together'],
  [/Vision checks/i, 'Checks', 'A number written by hand is stronger than a printed one'],
  [/Boarding passes/i, 'Passes', 'For trips, but also for leaving a job or an old address'],
];
const b = await open(); const out = []; let total = 0;
const names = Object.keys(SETS);
const all = await Promise.all(names.map(async (n) => { const { pg, bad } = await render(b, make(n, n.includes('ink-saver')), n.includes('ink-saver')); if (bad.length) console.log(n, bad);
  const rows = await pg.evaluate(() => [...document.querySelectorAll('.page')].map((p) => { const t = p.querySelector('.top'); const inch = (e) => { const r = e.getBoundingClientRect(); return `${(r.width / 96).toFixed(1)} × ${(r.height / 96).toFixed(1)}`; };
    const uniq = (a) => Object.entries(a.reduce((o, x) => (o[x] = (o[x] || 0) + 1, o), {})).map(([k, n]) => `${n > 1 ? n + ' × ' : ''}${k}`).slice(0, 9).join(', ');
    return { txt: (t ? t.innerText : '') + ' ' + (p.querySelector('.foot')?.innerText || '') + ' ' + p.innerText.slice(0, 120), title: t ? t.querySelector('b').textContent : (p.querySelector('.foot span')?.innerText.replace(' · cut on the dashed line', '') || p.innerText.split('\n').find((x) => /ROOM|KIT/.test(x)) + ' · door'), tag: t ? t.querySelector('span').textContent : '', ids: [...p.querySelectorAll('.ph')].map((e) => ((e.matches('img') ? e.src : e.querySelector('img')?.src || e.style.backgroundImage || '').match(/(\d\d-\d{1,2})\.(jpg|png|webp)/) || e.textContent.match(/(\d\d-\d{1,2})$/) || [])[1]).filter(Boolean), pics: uniq([...p.querySelectorAll('.ph')].map(inch)), cuts: uniq([...p.querySelectorAll('.cut')].map(inch)) }; }));
  await pg.close(); return [n, rows]; }));
await b.close();
for (const [n, rows] of all) { if (/^\d/.test(n)) total += rows.length; out.push('', `## ${n}.pdf (${rows.length} pages)`, '', '| Page | What | Type | Why it is there | Pictures | Picture sizes (in) | Pieces to cut (in) |', '|---|---|---|---|---|---|---|');
  rows.forEach((r, i) => { const w = WHY.find(([re]) => re.test(r.tag) || re.test(r.title)) || WHY.find(([re]) => re.test(r.txt)) || [0, n.includes('minis') ? 'Minis' : '?', n.includes('minis') ? 'All pictures again in planner size' : '?']; if (w[1] === '?') console.log('no purpose', n, i + 1, r.txt.slice(0, 80)); out.push(`| ${i + 1} | ${r.title}${r.tag ? ` · ${r.tag}` : ''} | ${w[1]} | ${w[2]} | ${r.ids.join(', ') || '-'} | ${r.pics || '-'} | ${r.cuts || '-'} |`); }); }
const sw = (n, h, u) => `| ${n} | ${h} | ${u} |`;
const head = ['# Page by page: Twelve Rooms', '', `${total} pages in the four main files, plus the minis and the ink-saver file. This page is made by \`node spec.mjs\` from the real pages.`, '', '## Design system', '',
  `- **Page:** ${PAGE.w} × ${PAGE.h} in, one size that prints at 100% on both US Letter and A4.`, '- **Motif:** a door arch and a key. The arch frames the door picture, the keys carry a different bow for each room.', '- **Dashed line** = cut here. White paper everywhere else, to save ink.', '',
  '| Colour | Code | Use |', '|---|---|---|', sw('Bordeaux', C.wine, 'the lead: titles, doors, strongest cards'), sw('Cocoa', C.cocoa, 'second dark, body accents'), sw('Cream', C.cream, 'paper tint and text on dark'), sw('Champagne', C.champ, 'keys and thin lines only, never small text'), sw('Blush / pink', `${C.blush} / ${C.pink}`, 'light cards'), sw('Sand', C.sand, 'light cards'), sw('Caramel', C.caramel, 'one accent per page'), sw('Olive', C.olive, 'only in The Garden Room'), '',
  '| Type | Role |', '|---|---|', '| Bodoni Moda 900 | titles and the loudest words |', '| Bodoni Moda italic | room names, soft words |', '| League Gothic | tall words, boarding passes |', '| Italiana | thin elegant words |', '| Mrs Saint Delafield | one handwritten line per page, never small |', '| Courier Prime | a typed note, for the funny lines |', '| Jost | labels and reading text |', '',
  '## The twelve rooms', '', '| Month | Room | Part of life | The question | First colour |', '|---|---|---|---|---|', ...ROOMS.map((o) => `| ${o.m} | ${o.room} | ${o.theme} | ${o.q} | ${o.bg} |`)];
fs.writeFileSync(path.join(HERE, 'PAGE-SPEC.md'), [...head, ...out, ''].join('\n')); console.log(total, 'pages written');
