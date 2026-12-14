// "Shop members" avatar for QuietWinsMoney: gold line art (tablet + pen, cup, book stack) on plum.
// No face, no name, no AI. 500 x 500, everything inside the centre circle (Etsy shows it round).
//   node shop-banner/make_avatar.mjs
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const HERE = fileURLToPath(new URL('./', import.meta.url));
const G = '#E2B979', P = '#F2B8CD';
const svg = `<svg width="250" height="250" viewBox="0 0 250 250" fill="none" stroke-linecap="round" stroke-linejoin="round">
 <defs><radialGradient id="g" cx="50%" cy="42%" r="70%"><stop offset="0" stop-color="#7A2E5C"/><stop offset=".55" stop-color="#4A1838"/><stop offset="1" stop-color="#2A0C22"/></radialGradient></defs>
 <circle cx="125" cy="125" r="125" fill="url(#g)"/>
 <circle cx="125" cy="125" r="112" stroke="${G}" stroke-width="1.4" opacity=".85"/>
 <circle cx="125" cy="125" r="106" stroke="${G}" stroke-width=".7" opacity=".4"/>
 <!-- book stack -->
 <g stroke="${G}" stroke-width="2.2">
  <rect x="52" y="160" width="92" height="13" rx="2.5"/><path d="M60 166.5h58"/>
  <rect x="60" y="147" width="80" height="13" rx="2.5"/><path d="M68 153.5h20"/>
 </g>
 <!-- tablet with a little planner page -->
 <g stroke="${G}" stroke-width="2.4">
  <rect x="70" y="72" width="72" height="72" rx="8" transform="rotate(-8 106 108)"/>
 </g>
 <g transform="rotate(-8 106 108)" stroke="${P}" stroke-width="1.8">
  <path d="M82 88h22"/><path d="M82 100h40"/><path d="M82 110h34"/>
  <path d="M83 122l4 4 8-9"/><path d="M100 122h20"/>
 </g>
 <!-- pen -->
 <g stroke="${G}" stroke-width="2.2"><path d="M150 70l-24 44"/><path d="M126 114l-2 8 6-5"/></g>
 <!-- cup with steam -->
 <g stroke="${G}" stroke-width="2.2">
  <path d="M156 136h32v14a12 12 0 0 1-12 12h-8a12 12 0 0 1-12-12z"/>
  <path d="M188 141h4a6 6 0 0 1 0 12h-5"/>
  <path d="M166 128c-3-4 3-6 0-10" stroke="${P}"/><path d="M177 128c-3-4 3-6 0-10" stroke="${P}"/>
 </g>
 <path d="M148 173h56" stroke="${G}" stroke-width="2.2"/>
 <!-- heart + sparkles -->
 <path d="M174 150c-2.5-3.5-7-1.5-5 2l5 4 5-4c2-3.5-2.5-5.5-5-2z" fill="${P}" stroke="none" transform="translate(-2 -4)"/>
 <path d="M60 64 62 71 69 73 62 75 60 82 58 75 51 73 58 71z" fill="${G}"/>
 <path d="M190 92 191 96 195 97 191 98 190 102 189 98 185 97 189 96z" fill="${P}"/>
 <path d="M124 44 125 48 129 49 125 50 124 54 123 50 119 49 123 48z" fill="${G}" opacity=".8"/>
 <text x="125" y="200" text-anchor="middle" font-family="Georgia,serif" font-style="italic" font-size="15" fill="${G}" stroke="none" letter-spacing=".5">QuietWins</text>
</svg>`;
const b = await chromium.launch();
const pg = await b.newPage({ viewport: { width: 250, height: 250 }, deviceScaleFactor: 2 });
await pg.setContent(`<html><body style="margin:0;background:#2A0C22">${svg}</body></html>`);
await pg.screenshot({ path: HERE + 'etsy-shop-member-avatar-500.png' });
await b.close(); console.log('ok');
