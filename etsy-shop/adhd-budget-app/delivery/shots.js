// Real screenshots of the app for listing photos and videos.
// Screenshot mode: polished sample data, "today" frozen at 13 Jan 2027, nothing saved.
// Each shot is cached in delivery/.cache/ while you design; delete the folder to refresh.
import { createRequire } from 'node:module';
import { mkdirSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { serve } from '../scripts/serve.js';

const { chromium } = createRequire(import.meta.url)('playwright');
const CACHE = fileURLToPath(new URL('./.cache/', import.meta.url));
mkdirSync(CACHE, { recursive: true });

export const SIZES = { phone: [390, 844], tablet: [834, 1194], laptop: [1440, 900] };

// Small scripted steps that run after the screen opens.
const STEPS = {
  ql: async (p) => { await p.click('.fab'); for (const k of ['1', '2', '.', '4', '0']) await p.click(`.key[data-k="${k}"]`); await p.click('.cat >> nth=0'); },
  qlempty: async (p) => { await p.click('.fab'); },
  qlamount: async (p) => { await p.click('.fab'); for (const k of ['1', '2', '.', '4', '0']) await p.click(`.key[data-k="${k}"]`); },
  qlsaved: async (p) => { await STEPS.ql(p); await p.click('[data-act="ql-save"]'); await p.waitForSelector('.toast'); },
  qlin: async (p) => { await p.click('.fab'); await p.click('[data-act="ql-kind"][data-k="in"]'); for (const k of ['8', '5']) await p.click(`.key[data-k="${k}"]`); await p.click('.cat >> nth=1'); },
  how: async (p) => { await p.click('[data-act="how-number"] >> nth=0'); },
  cover: async (p) => { await p.click('[data-act="cover"]'); },
  focus: async (p) => { await p.click('[data-act="focus-on"]'); },
  checkin: async (p) => { await p.click('[data-act="checkin"][data-answer="nope"]'); await p.waitForTimeout(400); }
};

let server, browser, port;
async function start() {
  if (browser) return;
  port = 5400 + Math.floor(Math.random() * 60);
  server = await serve('src', port);
  browser = await chromium.launch();
}
export async function stop() { if (browser) await browser.close(); if (server) server.close(); browser = server = null; }

/**
 * shot({ screen, theme, mode, size, dsf, step, scroll, full, height, settings, rects, css })
 *  css: extra CSS added to the page (e.g. hide the tab bar for a full-page scroll shot)
 *  scroll: CSS selector to scroll to the top of the view (or a number of px)
 *  settings: extra settings for screenshot mode, e.g. { lowStim: true, easyRead: true }
 *  rects: { name: selector } → returns their boxes in CSS px, relative to the shot
 * Returns { src (data URI), w, h (CSS px), rects }.
 */
export async function shot(o) {
  const spec = { screen: 'home', theme: 'sage', mode: 'light', size: 'phone', dsf: 3, ...o };
  const key = createHash('sha1').update(JSON.stringify(spec)).digest('hex').slice(0, 16);
  const file = CACHE + key + '.json';
  if (existsSync(file)) return JSON.parse(readFileSync(file, 'utf8'));
  await start();
  const [w, h0] = SIZES[spec.size];
  const h = spec.height || h0;
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: spec.dsf });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('request', (r) => { const u = r.url(); if (!u.startsWith(`http://localhost:${port}`) && !/^(data|blob):/.test(u)) errors.push('external ' + u); });
  const ob = spec.screen.startsWith('onboarding');
  const url = ob
    ? `http://localhost:${port}/index.html?today=2027-01-13&theme=${spec.theme}&mode=${spec.mode}&storage=memory`
    : `http://localhost:${port}/index.html?shots=1&theme=${spec.theme}&mode=${spec.mode}&screen=${spec.screen}`;
  await page.goto(url);
  await page.waitForSelector('html[data-ready]', { state: 'attached', timeout: 15000 });
  if (spec.css) await page.addStyleTag({ content: spec.css });
  if (spec.settings) {
    await page.evaluate(async (s) => {
      const root = document.documentElement;
      if (s.lowStim) root.dataset.lowstim = 'on';
      if (s.easyRead) root.dataset.font = 'easy';
      if (s.size) root.dataset.size = s.size;
    }, spec.settings);
  }
  if (ob && spec.step) {
    for (let i = 1; i <= Number(spec.step); i++) {
      await page.click('[data-act="ob-next"]');
      if (i === 2) await page.click('[data-act="ob-set"][data-v="biweekly"]');
      if (i === 3) { await page.click('.daychip >> nth=4'); await page.fill('#ob-usual', '2,140'); }
      if (i === 5) await page.click(`[data-act="ob-set"][data-v="${spec.theme}"]`);
    }
  } else if (spec.step) {
    for (const st of String(spec.step).split(',')) await (STEPS[st] ? STEPS[st](page) : page.click(st));
  }
  if (typeof spec.scroll === 'number') await page.evaluate((y) => window.scrollTo(0, y), spec.scroll);
  else if (spec.scroll) await page.evaluate((sel) => { const el = document.querySelector(sel); if (el) window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 70); }, spec.scroll);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(450);
  const rects = {};
  for (const [name, sel] of Object.entries(spec.rects || {})) {
    rects[name] = await page.evaluate((s) => { const el = document.querySelector(s); if (!el) return null; const r = el.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; }, sel);
  }
  const buf = await page.screenshot({ fullPage: !!spec.full, type: 'png' });
  const size = spec.full ? await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.scrollHeight]) : [w, h];
  await page.close();
  if (errors.length) throw new Error(`shot ${spec.screen}: ${errors.join('; ')}`);
  const out = { src: 'data:image/png;base64,' + buf.toString('base64'), w: size[0], h: size[1], rects };
  writeFileSync(file, JSON.stringify(out));
  return out;
}
