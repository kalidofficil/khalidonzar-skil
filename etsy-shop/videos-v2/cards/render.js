// Render 12-month savings cards (real card HTML from 12-month-savings/build.js) as images for the video:
// blank, and the same card with every cell coloured in (cells.py finds the cells from the pair).
// node videos-v2/cards/render.js <set> <index,...>   ->  src/<set>-<i>.png and src/<set>-<i>-c.png
'use strict';
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const M12 = require('../../12-month-savings/make_photos.js');
const { cards } = require('../../12-month-savings/build.js');
const [set, list] = process.argv.slice(2);
const OUT = path.join(__dirname, 'src'); fs.mkdirSync(OUT, { recursive: true });
const FILL = `for(const sv of document.querySelectorAll('div[style*="display:grid"] > div > svg')){sv.setAttribute('fill',sv.getAttribute('stroke'));sv.setAttribute('fill-opacity','.75')}`;
(async () => {
  const C = cards(set);
  const b = await chromium.launch();
  const pg = await (await b.newContext({ viewport: { width: 397, height: 559 }, deviceScaleFactor: 3 })).newPage();
  for (const i of list.split(',').map(Number)) {
    for (const fill of [0, 1]) {
      await pg.setContent(`<!doctype html><html><head><meta charset="utf-8"><style>${M12.CSS}body{margin:0;width:105mm;height:148mm;overflow:hidden;background:#fff}</style></head><body><div style="width:105mm;height:148mm;position:relative">${C[i]}</div>${fill ? `<script>${FILL}</script>` : ''}</body></html>`);
      await pg.evaluate(() => document.fonts.ready);
      await pg.screenshot({ path: path.join(OUT, `${set}-${i}${fill ? '-c' : ''}.png`) });
    }
  }
  await b.close(); console.log('done', set, list);
})();
