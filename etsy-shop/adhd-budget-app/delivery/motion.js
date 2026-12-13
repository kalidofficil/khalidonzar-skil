// A tiny keyframe engine for listing videos. Every moving part is a full-canvas layer with
// keyframes; the page renders any time t exactly, so each frame is a screenshot piped to ffmpeg.
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';

const { chromium } = createRequire(import.meta.url)('playwright');

/**
 * Wrap HTML in an animated layer.
 * frames: [{ t, o, x, y, s, r, b, e }] — opacity, translate x/y (px), scale, rotate (deg), blur (px),
 * e = easing into this frame: 'out' (default), 'in', 'io', 'lin', 'back'.
 */
export function layer(frames, html, { origin = '50% 50%', z = 1 } = {}) {
  return `<div class="kf" data-k='${JSON.stringify(frames)}' style="position:absolute;left:0;top:0;width:100%;height:100%;transform-origin:${origin};z-index:${z};will-change:transform,opacity">${html}</div>`;
}

// Common timings.
/** Visible from t0 to t1, sliding/fading in and out. */
export function span(t0, t1, { dy = 26, dx = 0, s = 1, inDur = 0.5, outDur = 0.4, e = 'out', keep = false } = {}) {
  const f = [{ t: t0, o: 0, x: dx, y: dy, s }, { t: t0 + inDur, o: 1, x: 0, y: 0, s: 1, e }];
  if (!keep) f.push({ t: t1 - outDur, o: 1 }, { t: t1, o: 0, y: -dy * 0.6, e: 'in' });
  return f;
}
/** Pop in (scale from 0.85 with a little overshoot). */
export const pop = (t0, t1, o = {}) => span(t0, t1, { dy: 10, s: 0.86, inDur: 0.45, e: 'back', ...o });
/** A tap: a ring that grows and fades. */
export function tap(p, t, color = '#fff') {
  const html = `<div style="position:absolute;left:${p.x - 36}px;top:${p.y - 36}px;width:72px;height:72px;border-radius:50%;border:4px solid ${color};background:rgba(255,255,255,.35);box-shadow:0 0 0 4px rgba(23,33,28,.25)"></div>`;
  return layer([{ t: t - 0.02, o: 0, s: 0.4 }, { t, o: 1, s: 0.55 }, { t: t + 0.45, o: 0, s: 1.35, e: 'out' }], html, { origin: `${p.x}px ${p.y}px`, z: 40 });
}

const RUNTIME = `<script>
(() => {
  const E = { out: (k) => 1 - Math.pow(1 - k, 3), in: (k) => k * k * k, io: (k) => (k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2), lin: (k) => k,
    back: (k) => { const c1 = 1.5, c3 = c1 + 1; return 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2); } };
  const D = { o: 1, x: 0, y: 0, s: 1, r: 0, b: 0 };
  let items = null;
  const val = (frames, key, t) => {
    const fs = frames.filter((f) => key in f);
    if (!fs.length) return D[key];
    if (t <= fs[0].t) return fs[0][key];
    for (let i = 1; i < fs.length; i++) {
      if (t <= fs[i].t) {
        const a = fs[i - 1], b = fs[i], k = (t - a.t) / Math.max(1e-6, b.t - a.t);
        return a[key] + (b[key] - a[key]) * (E[b.e || 'out'] || E.out)(Math.min(1, Math.max(0, k)));
      }
    }
    return fs[fs.length - 1][key];
  };
  window.renderAt = (t) => {
    items = items || [...document.querySelectorAll('.kf')].map((el) => [el, JSON.parse(el.dataset.k)]);
    for (const [el, f] of items) {
      const o = val(f, 'o', t);
      el.style.opacity = o.toFixed(4);
      el.style.visibility = o < 0.002 ? 'hidden' : 'visible';
      el.style.transform = 'translate(' + val(f, 'x', t).toFixed(2) + 'px,' + val(f, 'y', t).toFixed(2) + 'px) scale(' + val(f, 's', t).toFixed(4) + ') rotate(' + val(f, 'r', t).toFixed(3) + 'deg)';
      const b = val(f, 'b', t);
      el.style.filter = b > 0.05 ? 'blur(' + b.toFixed(2) + 'px)' : 'none';
    }
  };
})();
</script>`;

/** Renders html (a full page from brand.page) to an mp4. */
export async function renderVideo(html, out, { w, h, dsf = 1, fps = 30, dur, quality = 92 }) {
  const doc = html.replace('</body>', RUNTIME + '</body>');
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: dsf });
  await page.setContent(doc, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(() => Promise.all([...document.images].map((i) => i.decode().catch(() => {}))));
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-i', '-',
    '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-preset', 'slow', '-movflags', '+faststart', '-an',
    '-vf', `scale=${Math.round(w * dsf / 2) * 2}:${Math.round(h * dsf / 2) * 2}`, out], { stdio: ['pipe', 'inherit', 'inherit'] });
  const done = new Promise((res, rej) => ff.on('close', (c) => (c ? rej(new Error('ffmpeg exited ' + c)) : res())));
  const n = Math.round(dur * fps);
  for (let i = 0; i < n; i++) {
    await page.evaluate((t) => window.renderAt(t), i / fps);
    const buf = await page.screenshot({ type: 'jpeg', quality });
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
  }
  ff.stdin.end();
  await done;
  await browser.close();
}

/** Saves single frames (for checking the storyboard without making the whole video). */
export async function renderStills(html, times, outPrefix, { w, h, dsf = 0.5 }) {
  const doc = html.replace('</body>', RUNTIME + '</body>');
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: dsf });
  await page.setContent(doc, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  for (const t of times) {
    await page.evaluate((x) => window.renderAt(x), t);
    await page.screenshot({ path: `${outPrefix}-${String(t).replace('.', '_')}.jpg`, type: 'jpeg', quality: 80 });
  }
  await browser.close();
}
