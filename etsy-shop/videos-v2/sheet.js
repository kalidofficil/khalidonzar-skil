// Spreadsheet helpers for the laptop "in use" videos: a neutral sheet chrome (no brand logos),
// word lookup from mockup-shots/shots.json, and scroll events in pixels.
'use strict';
const fs = require('fs');
const path = require('path');
const TOP = 92, BOT = 40, SH = 900;
function sheet(dir, shotsJson) {
  const meta = JSON.parse(fs.readFileSync(path.join(dir, 'pages.json')));
  const shots = JSON.parse(fs.readFileSync(shotsJson));
  const off = {}; // current scroll offset per page (px), tracked while building events
  const pct = (k, y) => (y / Math.max(1, meta[k].H - SH)) * 100;
  return {
    meta, file: (k) => path.join(dir, k + '.jpg'),
    // screen coords of a word in a page's source shot (nth match), using the page's scroll offset at that time
    at(k, word, nth = 0, dx = 0, dy = 0) {
      const m = meta[k]; const key = path.basename(m.src, '.png');
      const ws = shots[key].words.filter((w) => w[0] === word); const w = ws[nth];
      if (!w) throw new Error(`no word ${word} in ${key}`);
      return [Math.round((w[1] - m.x0 + w[3] / 2) * m.s + dx), Math.round((w[2] + w[4] / 2) * m.s + TOP - (off[k] || 0) + dy)];
    },
    scroll(t, k, y, d = 1) { off[k] = y; return { t, scroll: k, to: pct(k, y), d }; },
  };
}
function chrome({ title, tabs, active, accent = '#2F7D5B', sub = 'Sheet' }) {
  const menu = ['File', 'Edit', 'View', 'Insert', 'Format', 'Data', 'Tools', 'Help'].map((m) => `<span style="margin-right:20px">${m}</span>`).join('');
  const tb = tabs.map((n) => `<span style="padding:9px 18px;margin-right:4px;border-radius:8px 8px 0 0;${n === active ? `background:#fff;color:${accent};font-weight:700;box-shadow:0 -2px 0 ${accent} inset` : 'color:#55606A'}">${n}</span>`).join('');
  return `<div style="position:absolute;left:0;top:0;width:1440px;height:${TOP}px;background:#F8FAFB;border-bottom:1px solid #DADFE3;font:500 17px Inter;color:#333">
   <div style="position:absolute;left:22px;top:12px;width:30px;height:38px;border-radius:5px;background:${accent};box-shadow:inset 0 -12px 0 rgba(255,255,255,.25)"></div>
   <div style="position:absolute;left:68px;top:10px;font:600 20px Inter;color:#202124">${title}</div>
   <div style="position:absolute;left:68px;top:38px;font:500 15px Inter;color:#5F6368">${menu}</div>
   <div style="position:absolute;left:22px;top:64px;right:22px;height:22px;border-radius:11px;background:#EDF1F4;font:500 13px Inter;color:#8A939B;padding-left:14px;line-height:22px">fx</div></div>
  <div style="position:absolute;left:0;bottom:0;width:1440px;height:${BOT}px;background:#F1F3F4;border-top:1px solid #DADFE3;font:500 15px Inter;display:flex;align-items:flex-end;padding-left:60px;white-space:nowrap;overflow:hidden">${tb}</div>`;
}
const tabAt = (tabs, name) => { // approx x centre of a tab in the chrome
  let x = 60; for (const n of tabs) { const w = n.length * 8.6 + 36 + 4; if (n === name) return [Math.round(x + w / 2), SH - 18]; x += w; } return [700, SH - 18];
};
module.exports = { sheet, chrome, tabAt, TOP, BOT };
