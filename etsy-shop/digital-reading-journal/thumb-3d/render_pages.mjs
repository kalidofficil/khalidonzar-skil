// Real "My shelf" page (same HTML as the PDF) with all 50 spines filled in, for the 3D thumbnail.
//   node thumb-3d/render_pages.mjs <out-dir>
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
import { initShots, spread } from '../make_photos.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const OUT = process.argv[2];
// Public-domain classics only. Short names, the way a reader writes them on a spine.
const T = ['Pride and Prejudice', 'Jane Eyre', 'Little Women', 'Emma', 'Dracula', 'The Secret Garden', 'Persuasion', 'Frankenstein', 'Anne of Green Gables', 'Heidi', 'Peter Pan', 'Middlemarch', 'Treasure Island',
  'Wuthering Heights', 'Black Beauty', 'Sherlock Holmes', 'The Odyssey', 'North and South', 'Moby Dick', 'Little Princess', 'Kidnapped', 'Walden', 'Cranford', 'Ivanhoe', 'Rebecca',
  'Great Expectations', 'Northanger Abbey', 'The Moonstone', 'Villette', 'Alice in Wonderland', 'Dorian Gray', 'Mansfield Park', 'The Time Machine', 'Agnes Grey', 'Oliver Twist', 'Pinocchio', 'Ulysses', 'The Jungle Book',
  'Sense & Sensibility', 'Candide', 'Don Quixote', 'Shirley', 'Les Miserables', 'The Iliad', 'Silas Marner', 'War and Peace', 'Bleak House', 'White Fang', 'My Antonia', 'Evelina'];
T[24] = 'Daisy Miller'; // keep it public domain
const C = ['#B8336F', '#F08FB2', '#5E8A6E', '#F2B45A', '#7A1E4E', '#F7BFD0', '#8FBF9F', '#D9577F', '#4A1838', '#F6D6A0'];
const DARK = new Set(['#B8336F', '#5E8A6E', '#7A1E4E', '#D9577F', '#4A1838']);
const seq = [0, 5, 2, 8, 1, 3, 4, 6, 7, 9, 0, 2, 5, 8, 1, 6, 0, 3, 4, 5, 7, 2, 9, 8, 1, 4, 3, 0, 6, 5, 7, 8, 1, 2, 9, 0, 4, 5, 3, 7, 6, 8, 1, 0, 2, 5, 4, 3, 7, 1];
const fill = `document.querySelectorAll('#shelf1 a.sp').forEach((s, k) => { const n = +s.getAttribute('href').slice(3); const T = ${JSON.stringify(T)}, C = ${JSON.stringify(C)}, S = ${JSON.stringify(seq)}, D = ${JSON.stringify([...DARK])};
  const c = C[S[n - 1]]; s.style.background = c; s.style.borderColor = 'rgba(60,15,40,.28)';
  const h = Object.assign(document.createElement('span'), { className: 'hw', textContent: T[n - 1] }); h.style.color = D.includes(c) ? '#FFF1F6' : '#3A1530'; h.style.lineHeight='1.35'; h.style.fontSize='23px'; h.style.paddingInlineEnd='9px'; h.style.marginTop='0'; s.insertBefore(h, s.querySelector('span')); });`;
const b = await chromium.launch(); await initShots(b);
for (const th of ['blush', 'rose', 'berry', 'plum']) {
  const s = await spread(th, 'shelf1', { fill });
  writeFileSync(`${OUT}/shelf-${th}.jpg`, Buffer.from(s.src.split(',')[1], 'base64'));
}
await b.close();
