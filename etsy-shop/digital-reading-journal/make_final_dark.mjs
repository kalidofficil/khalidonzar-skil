// Final upload order for the Dark Edition (20 photos, Etsy's maximum): listing-photos-dark-final/NN-name.jpg
// Photos 19-22 in listing-photos-dark/ are the realistic ones: AI-made backgrounds with the real pages
// composited on the tablet screens (thumb-scenes/). Old night-sky cover and book club photo are left out.
//   node make_final_dark.mjs            (after make_photos_dark.mjs and thumb-scenes/make_thumb.mjs)
import { copyFileSync, mkdirSync, readdirSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const HERE = fileURLToPath(new URL('./', import.meta.url));
const SRC = HERE + 'listing-photos-dark/', FIN = HERE + 'listing-photos-dark-final/';
for (const [f, n] of [['1-emerald-midnight-shelf', '19-cover-real'], ['2-amber-espresso-review', '20-real-bed-review'],
  ['3-burgundy-plumnight-mood', '21-real-desk-moodboard'], ['4-window-midnight-review', '22-real-window-night']])
  if (n !== '19-cover-real') copyFileSync(HERE + 'thumb-scenes/comp/' + f + '.jpg', SRC + n + '.jpg');
export const ORDER = [
  ['19-cover-real', 'thumbnail'], ['10-colours', 'colours'], ['02-whats-inside', 'whats-inside'], ['03-bookshelf', 'bookshelf'],
  ['20-real-bed-review', 'in-bed-review'], ['04-review', 'review'], ['21-real-desk-moodboard', 'desk-moodboard'], ['05-moodboard', 'moodboard'],
  ['13-night', 'night'], ['22-real-window-night', 'window-night'], ['06-quick-log', 'quick-log'], ['07-month-year', 'month-year'],
  ['08-lists', 'lists'], ['09-challenges', 'challenges'], ['15-tbr', 'tbr'], ['14-covers', 'covers'],
  ['16-wrap', 'wrap'], ['11-stickers', 'stickers'], ['17-devices', 'devices'], ['12-how-it-works', 'how-it-works'],
];
mkdirSync(FIN, { recursive: true });
for (const f of readdirSync(FIN)) if (f.endsWith('.jpg')) rmSync(FIN + f);
ORDER.forEach(([src, name], i) => copyFileSync(SRC + src + '.jpg', FIN + String(i + 1).padStart(2, '0') + '-' + name + '.jpg'));
console.log(readdirSync(FIN).join('\n'));
