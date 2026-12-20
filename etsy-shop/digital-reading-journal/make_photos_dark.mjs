// Etsy listing photos for the Reading Journal DARK EDITION (a separate listing: 4 dark colours).
//   node make_photos_dark.mjs        all photos -> listing-photos-dark/
//   node make_photos_dark.mjs 01 10  only some
// Same real pages and the same photo layouts as make_photos.mjs, with the dark colours swapped in.
import { E, runPhotos } from './make_photos.mjs';

E.out = 'listing-photos-dark/';
E.th = {
  '01-shelf1': 'espresso', '01-mb-1': 'midnight', '01-q-1': 'forest',
  '02-index': 'midnight',
  '03-shelf1': 'midnight', '03-b-1': 'midnight',
  '04-b-1': 'espresso',
  '05-mb-1': 'forest', '05-b-1': 'forest',
  '06-q-1': 'plumnight',
  '07-m-1': 'midnight', '07-year': 'espresso',
  '08-lists': 'forest',
  '09-goals': 'espresso', '09-challenge': 'espresso', '09-classics': 'espresso',
  '11-stickers': 'midnight', '11-stickers2': 'plumnight'
};
E.text = {
  '01-kick': 'Book tracker · Reading journal · Dark mode',
  '01-sub': 'Dark Edition',
  '01-pill': '4 dark colours',
  '01-badge': '4', '01-badge2': 'DARK<br>COLOURS',
  '02-tile': ['4', 'dark colours: Plum Night, Midnight Ink, Forest Night, Espresso'],
  '10-keys': ['plumnight', 'midnight', 'forest', 'espresso'],
  '10-pos': [[210, 225, 520], [770, 225, 520], [210, 665, 520], [770, 665, 520]],
  '10-kick': 'All 4 dark colours included',
  '10-title': 'Easy on your eyes, <em style="font-style:italic;color:#B24B79">day or night.</em>',
  '11-label': 'Plum Night stickers',
  '12-files': '4 PDFs, one per colour (Plum Night, Midnight Ink, Forest Night, Espresso). Each is the full 256-page journal.'
};
await runPhotos(process.argv.slice(2));
