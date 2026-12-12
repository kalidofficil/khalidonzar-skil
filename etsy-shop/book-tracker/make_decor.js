/*
 * make_decor.js: draws the little shelf decorations (plants, cat, candle...) as transparent PNGs.
 *
 *   node make_decor.js          -> decor/<name>.png (240 x 300, object standing on the bottom edge)
 *
 * All drawings are our own simple SVG shapes in the shop's pastel colours (no stock art).
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const OUT = path.join(__dirname, 'decor');

const leaf = '#8DBF9F', leaf2 = '#6FA98A', leaf3 = '#B5D9BF';
const pink = '#E8A0B4', rose = '#C76B8A', plum = '#8E6CC0', lav = '#C9B6E8', cream = '#FBF1E4', gold = '#E3B76B', peach = '#F4B9A0';

const D = {
  // snake plant in a pink pot
  plant: `
    <path d="M120 205 C 112 150 100 95 108 40 C 120 90 126 150 128 205Z" fill="${leaf2}"/>
    <path d="M120 205 C 120 160 140 110 160 70 C 158 120 146 165 134 205Z" fill="${leaf}"/>
    <path d="M118 205 C 110 165 86 125 66 95 C 74 140 92 175 108 205Z" fill="${leaf}"/>
    <path d="M124 205 C 132 170 160 150 182 128 C 172 165 152 190 138 205Z" fill="${leaf3}"/>
    <path d="M115 205 C 104 180 80 165 58 160 C 74 182 92 198 106 205Z" fill="${leaf3}"/>
    <path d="M72 200 H168 L156 296 H84Z" fill="${pink}"/>
    <rect x="66" y="196" width="108" height="18" rx="6" fill="${rose}"/>
    <path d="M90 240 q15 -12 30 0 t30 0" stroke="#fff" stroke-width="4" fill="none" opacity=".7"/>`,
  // trailing plant in a hanging-style lavender pot
  trailing: `
    <path d="M70 150 H170 L160 235 H80Z" fill="${lav}"/>
    <rect x="64" y="144" width="112" height="16" rx="6" fill="${plum}"/>
    <g fill="${leaf}">
      <ellipse cx="90" cy="140" rx="22" ry="12" transform="rotate(-25 90 140)"/>
      <ellipse cx="120" cy="128" rx="24" ry="13"/>
      <ellipse cx="150" cy="138" rx="22" ry="12" transform="rotate(25 150 138)"/>
    </g>
    <path d="M76 160 C 60 200 70 240 58 290" stroke="${leaf2}" stroke-width="4" fill="none"/>
    <path d="M164 160 C 182 200 172 240 186 286" stroke="${leaf2}" stroke-width="4" fill="none"/>
    <g fill="${leaf3}">
      <ellipse cx="66" cy="190" rx="10" ry="6" transform="rotate(-40 66 190)"/><ellipse cx="60" cy="225" rx="10" ry="6" transform="rotate(30 60 225)"/>
      <ellipse cx="64" cy="262" rx="10" ry="6" transform="rotate(-35 64 262)"/><ellipse cx="176" cy="192" rx="10" ry="6" transform="rotate(40 176 192)"/>
      <ellipse cx="180" cy="232" rx="10" ry="6" transform="rotate(-30 180 232)"/><ellipse cx="182" cy="268" rx="10" ry="6" transform="rotate(35 182 268)"/>
    </g>
    <rect x="96" y="236" width="48" height="64" rx="4" fill="#D9C2A8"/><rect x="92" y="232" width="56" height="10" rx="3" fill="#C9A98A"/>`,
  // sitting cat, seen from the back-side, tail curled
  cat: `
    <path d="M168 288 C 210 288 214 250 196 240" stroke="#E9A46A" stroke-width="14" fill="none" stroke-linecap="round"/>
    <ellipse cx="120" cy="246" rx="58" ry="52" fill="#F3B57A"/>
    <ellipse transform="translate(0 30)" cx="120" cy="150" rx="44" ry="40" fill="#F3B57A"/>
    <path transform="translate(0 30)" d="M82 132 L86 90 L112 116Z" fill="#F3B57A"/><path transform="translate(0 30)" d="M158 132 L154 90 L128 116Z" fill="#F3B57A"/>
    <path transform="translate(0 30)" d="M89 125 L91 102 L105 116Z" fill="${pink}"/><path transform="translate(0 30)" d="M151 125 L149 102 L135 116Z" fill="${pink}"/>
    <path transform="translate(0 30)" d="M100 150 q6 -6 12 0" stroke="#5A3A2E" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path transform="translate(0 30)" d="M128 150 q6 -6 12 0" stroke="#5A3A2E" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path transform="translate(0 30)" d="M116 162 h8 l-4 5z" fill="${rose}"/>
    <ellipse transform="translate(0 30)" cx="98" cy="166" rx="8" ry="4" fill="${pink}" opacity=".7"/><ellipse transform="translate(0 30)" cx="142" cy="166" rx="8" ry="4" fill="${pink}" opacity=".7"/>
    <path d="M96 200 q24 14 48 0" stroke="#E9A46A" stroke-width="6" fill="none"/>
    <ellipse cx="100" cy="294" rx="16" ry="8" fill="#F7C99B"/><ellipse cx="140" cy="294" rx="16" ry="8" fill="#F7C99B"/>`,
  // two candles on a little dish
  candle: `
    <ellipse cx="120" cy="290" rx="78" ry="10" fill="${gold}"/>
    <rect x="70" y="170" width="44" height="116" rx="6" fill="${cream}"/>
    <rect x="124" y="205" width="44" height="81" rx="6" fill="${pink}"/>
    <path d="M70 182 q22 10 44 0" stroke="#EADBC8" stroke-width="4" fill="none"/>
    <line x1="92" y1="170" x2="92" y2="156" stroke="#5A3A2E" stroke-width="3"/>
    <line x1="146" y1="205" x2="146" y2="191" stroke="#5A3A2E" stroke-width="3"/>
    <path d="M92 156 C 78 140 88 118 92 108 C 96 118 106 140 92 156Z" fill="#F7C25A"/>
    <path d="M92 152 C 86 142 90 130 92 124 C 94 130 98 142 92 152Z" fill="#FFF1C2"/>
    <path d="M146 191 C 132 175 142 153 146 143 C 150 153 160 175 146 191Z" fill="#F7C25A"/>
    <path d="M146 187 C 140 177 144 165 146 159 C 148 165 152 177 146 187Z" fill="#FFF1C2"/>
    <circle cx="92" cy="138" r="34" fill="#FFE6A0" opacity=".25"/><circle cx="146" cy="173" r="34" fill="#FFE6A0" opacity=".25"/>`,
  // vase with tulips
  vase: `
    <g stroke="${leaf2}" stroke-width="5" fill="none"><path d="M120 200 C 118 150 98 120 86 92"/><path d="M120 200 C 122 140 130 110 124 70"/><path d="M120 200 C 126 160 150 130 162 104"/></g>
    <ellipse cx="100" cy="160" rx="9" ry="22" fill="${leaf}" transform="rotate(-30 100 160)"/>
    <ellipse cx="142" cy="158" rx="9" ry="22" fill="${leaf}" transform="rotate(30 142 158)"/>
    <path d="M70 96 C 70 70 84 62 86 62 C 88 70 92 66 96 62 C 100 66 104 72 102 96 C 98 108 74 108 70 96Z" fill="${pink}"/>
    <path d="M108 72 C 108 46 122 38 124 38 C 126 46 130 42 134 38 C 138 42 142 48 140 72 C 136 84 112 84 108 72Z" fill="${rose}"/>
    <path d="M146 106 C 146 80 160 72 162 72 C 164 80 168 76 172 72 C 176 76 180 82 178 106 C 174 118 150 118 146 106Z" fill="${lav}"/>
    <path d="M96 198 C 70 220 72 280 96 296 H144 C 168 280 170 220 144 198Z" fill="${plum}"/>
    <rect x="94" y="190" width="52" height="14" rx="5" fill="#7656AA"/>
    <path d="M84 246 h72" stroke="#fff" stroke-width="5" opacity=".35"/>`,
  // a stack of three books lying flat
  stack: `
    <rect x="40" y="250" width="160" height="40" rx="5" fill="${rose}"/><rect x="48" y="256" width="146" height="28" fill="${cream}"/>
    <rect x="40" y="250" width="22" height="40" fill="${rose}"/>
    <rect x="56" y="214" width="136" height="36" rx="5" fill="${lav}"/><rect x="62" y="219" width="124" height="26" fill="#fff"/>
    <rect x="56" y="214" width="20" height="36" fill="${plum}"/>
    <rect x="48" y="180" width="150" height="34" rx="5" fill="${gold}"/><rect x="54" y="185" width="140" height="24" fill="${cream}"/>
    <rect x="48" y="180" width="20" height="34" fill="#D9A24F"/>
    <path d="M110 180 C 104 150 126 132 140 140 C 150 146 146 170 124 178Z" fill="${leaf}"/>
    <rect x="90" y="160" width="50" height="22" rx="10" fill="${pink}" opacity="0"/>`,
  // mug with steam and a book bookmark
  mug: `
    <path d="M100 150 C 88 130 112 120 100 100" stroke="#D9C8E8" stroke-width="6" fill="none" stroke-linecap="round"/>
    <path d="M130 150 C 118 130 142 120 130 100" stroke="#D9C8E8" stroke-width="6" fill="none" stroke-linecap="round"/>
    <path d="M172 196 c 34 0 34 52 0 52" stroke="${pink}" stroke-width="14" fill="none"/>
    <rect x="66" y="166" width="112" height="126" rx="18" fill="${pink}"/>
    <ellipse cx="122" cy="170" rx="56" ry="10" fill="#8A5A44"/>
    <path d="M102 222 c0 -12 18 -12 20 0 c2 -12 20 -12 20 0 c0 16 -20 26 -20 30 c0 -4 -20 -14 -20 -30Z" fill="#fff"/>
    <ellipse cx="122" cy="294" rx="70" ry="6" fill="#000" opacity=".08"/>`,
  // small table lamp
  lamp: `
    <path d="M70 160 L96 80 H144 L170 160Z" fill="${pink}"/>
    <path d="M70 160 H170" stroke="${rose}" stroke-width="8" stroke-linecap="round"/>
    <path d="M86 140 L104 92" stroke="#fff" stroke-width="5" opacity=".5"/>
    <rect x="114" y="164" width="12" height="90" fill="${gold}"/>
    <ellipse cx="120" cy="286" rx="50" ry="12" fill="${gold}"/>
    <rect x="100" y="250" width="40" height="34" rx="8" fill="#D9A24F"/>
`,
  // picture frame with a little heart
  frame: `
    <rect x="58" y="120" width="124" height="166" rx="6" fill="${gold}"/>
    <rect x="72" y="134" width="96" height="138" fill="${cream}"/>
    <path d="M72 272 L104 222 L126 250 L142 232 L168 272Z" fill="${lav}"/>
    <circle cx="142" cy="170" r="12" fill="${pink}"/>
    <path d="M100 176 c0 -10 14 -10 16 0 c2 -10 16 -10 16 0 c0 12 -16 20 -16 24 c0 -4 -16 -12 -16 -24Z" fill="${rose}"/>
    <rect x="52" y="286" width="136" height="10" rx="4" fill="#C9A060"/>`,
  // teddy bear
  teddy: `
    <circle cx="80" cy="128" r="22" fill="#C99B7A"/><circle cx="160" cy="128" r="22" fill="#C99B7A"/>
    <circle cx="80" cy="128" r="11" fill="${pink}"/><circle cx="160" cy="128" r="11" fill="${pink}"/>
    <ellipse cx="120" cy="240" rx="60" ry="56" fill="#D9AE8E"/>
    <circle cx="120" cy="160" r="48" fill="#D9AE8E"/>
    <ellipse cx="120" cy="176" rx="20" ry="15" fill="#F1D9C4"/>
    <ellipse cx="120" cy="168" rx="7" ry="5" fill="#5A3A2E"/>
    <circle cx="102" cy="150" r="5" fill="#5A3A2E"/><circle cx="138" cy="150" r="5" fill="#5A3A2E"/>
    <path d="M96 202 L120 214 L144 202 L144 222 L120 212 L96 222Z" fill="${plum}"/>
    <ellipse cx="80" cy="288" rx="24" ry="14" fill="#C99B7A"/><ellipse cx="160" cy="288" rx="24" ry="14" fill="#C99B7A"/>
    <ellipse cx="66" cy="236" rx="16" ry="26" fill="#C99B7A" transform="rotate(20 66 236)"/>
    <ellipse cx="174" cy="236" rx="16" ry="26" fill="#C99B7A" transform="rotate(-20 174 236)"/>`,
  // fairy-light jar
  jar: `
    <rect x="76" y="120" width="88" height="20" rx="6" fill="${gold}"/>
    <path d="M78 140 H162 C 176 150 176 170 172 190 V 276 C 172 290 162 296 150 296 H90 C 78 296 68 290 68 276 V190 C 64 170 64 150 78 140Z" fill="#E9F0F7" opacity=".85"/>
    <path d="M80 270 C 110 240 140 290 160 250 C 150 220 100 230 90 200 C 120 180 150 210 156 170" stroke="#B8A48A" stroke-width="2" fill="none"/>
    <g fill="#FFD66B"><circle cx="80" cy="270" r="7"/><circle cx="120" cy="262" r="7"/><circle cx="160" cy="250" r="7"/><circle cx="122" cy="226" r="7"/><circle cx="90" cy="200" r="7"/><circle cx="130" cy="194" r="7"/><circle cx="156" cy="170" r="7"/></g>
    <g fill="#FFE6A0" opacity=".35"><circle cx="80" cy="270" r="16"/><circle cx="120" cy="262" r="16"/><circle cx="160" cy="250" r="16"/><circle cx="122" cy="226" r="16"/><circle cx="90" cy="200" r="16"/><circle cx="130" cy="194" r="16"/><circle cx="156" cy="170" r="16"/></g>`,
  // tiny globe
  globe: `
    <circle cx="120" cy="170" r="70" fill="#A9CBE0"/>
    <path d="M80 130 C 100 120 110 140 100 160 C 90 175 70 170 62 160 C 64 148 70 136 80 130Z" fill="${leaf}"/>
    <path d="M130 120 C 150 110 176 130 182 160 C 170 170 150 160 140 172 C 128 190 140 210 130 232 C 118 220 112 200 120 182 C 128 160 118 140 130 120Z" fill="${leaf3}"/>
    <path d="M50 170 A 70 70 0 0 0 190 170" stroke="${gold}" stroke-width="7" fill="none"/>
    <rect x="114" y="240" width="12" height="36" fill="${gold}"/>
    <ellipse cx="120" cy="286" rx="44" ry="12" fill="${rose}"/>`,
};

module.exports = { D };

if (require.main === module) (async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 240, height: 300 }, deviceScaleFactor: 1 });
  for (const [name, body] of Object.entries(D)) {
    await page.setContent(`<html><body style="margin:0;background:transparent">
      <svg xmlns="http://www.w3.org/2000/svg" width="240" height="300" viewBox="0 0 240 300">${body}</svg></body></html>`);
    await page.locator('svg').screenshot({ path: path.join(OUT, name + '.png'), omitBackground: true });
  }
  await browser.close();
  console.log('wrote', Object.keys(D).length, 'decor images to', OUT);
})();
