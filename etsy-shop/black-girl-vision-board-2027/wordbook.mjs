// The Word Book pages: 24 themes, 36 shaped pieces each (doors, key tags, hearts, ribbons, tickets, notes ...).
import { BOOK } from './words2.mjs';
import { ROOMS } from './rooms.mjs';
import { C, DARK, tones, key } from './design.mjs';
const F = { bod: 'font-family:Bodoni;font-weight:900;letter-spacing:-.01em', bo7: 'font-family:Bodoni;font-weight:700', ital: 'font-family:Bodoni;font-style:italic;font-weight:500', lea: 'font-family:League;text-transform:uppercase;letter-spacing:.02em', scr: 'font-family:Delafield', typ: "font-family:'Courier P';font-weight:700", jos: 'font-family:Jost;font-weight:600;letter-spacing:.1em;text-transform:uppercase', thin: 'font-family:Italiana;letter-spacing:.02em' };
const LH = { bod: 1.02, bo7: 1.04, ital: 1.05, lea: 1.04, scr: .82, typ: 1.08, jos: 1.16, thin: 1.04 }, MAXPX = { bod: 46, bo7: 38, ital: 42, lea: 54, scr: 62, typ: 24, jos: 21, thin: 44 };
const heart = (x, y, w, h) => { const q = (a, b) => `${(x + a * w).toFixed(1)} ${(y + b * h).toFixed(1)}`; return `M${q(.5, 1)}C${q(.1, .68)} ${q(0, .46)} ${q(0, .28)}C${q(0, .1)} ${q(.13, 0)} ${q(.27, 0)}C${q(.38, 0)} ${q(.46, .06)} ${q(.5, .15)}C${q(.54, .06)} ${q(.62, 0)} ${q(.73, 0)}C${q(.87, 0)} ${q(1, .1)} ${q(1, .28)}C${q(1, .46)} ${q(.9, .68)} ${q(.5, 1)}Z`; };
const rr = (x, y, w, h, r) => `M${x + r} ${y}H${x + w - r}A${r} ${r} 0 0 1 ${x + w} ${y + r}V${y + h - r}A${r} ${r} 0 0 1 ${x + w - r} ${y + h}H${x + r}A${r} ${r} 0 0 1 ${x} ${y + h - r}V${y + r}A${r} ${r} 0 0 1 ${x + r} ${y}Z`;
const cc = (x, y, w, h, r) => `M${x + r} ${y}H${x + w - r}A${r} ${r} 0 0 0 ${x + w} ${y + r}V${y + h - r}A${r} ${r} 0 0 0 ${x + w - r} ${y + h}H${x + r}A${r} ${r} 0 0 0 ${x} ${y + h - r}V${y + r}A${r} ${r} 0 0 0 ${x + r} ${y}Z`;
const ell = (x, y, w, h) => `M${x} ${y + h / 2}A${w / 2} ${h / 2} 0 1 1 ${x + w} ${y + h / 2}A${w / 2} ${h / 2} 0 1 1 ${x} ${y + h / 2}Z`;
const door = (x, y, w, h) => `M${x} ${y + h}V${y + w / 2}A${w / 2} ${Math.min(w / 2, h * .5)} 0 0 1 ${x + w} ${y + w / 2}V${y + h}Z`;
const seal = (cx, cy, R, n = 16) => { let d = ''; const r = R * Math.sin(Math.PI / n) * 1.02, q = R - r * .5; for (let i = 0; i <= n; i++) { const a = i * 2 * Math.PI / n; d += i ? `A${r.toFixed(1)} ${r.toFixed(1)} 0 0 1 ${(cx + q * Math.cos(a)).toFixed(1)} ${(cy + q * Math.sin(a)).toFixed(1)}` : `M${cx + q} ${cy}`; } return d + 'Z'; };
// kind -> [outline, inner lines (drawn, not filled), text box l t r b in px]
const SHAPE = {
  arch: (w, h) => { const W = Math.min(w, h * .98), x = (w - W) / 2; return [door(x, 1, W, h - 2), door(x + 5, 6, W - 10, h - 12), [x + 11, h * .28, x + 11, 10]]; },
  heart: (w, h) => { const W = Math.min(w, h * 1.12), x = (w - W) / 2; return [heart(x, 1, W, h - 2), heart(x + 7, 7, W - 14, h - 17), [x + W * .14, h * .19, x + W * .14, h * .4]]; },
  tag: (w, h) => { const W = Math.min(w, h * 1.02), x = (w - W) / 2, c = W * .24; return [`M${x + c} 1H${x + W - c}L${x + W} ${c}V${h - 1}H${x}V${c}ZM${x + W / 2 - 5} 13a5 5 0 1 0 10 0a5 5 0 1 0 -10 0Z`, `M${x + 6} ${h - 7}H${x + W - 6}M${x + 6} ${h * .33}H${x + W - 6}`, [x + 8, h * .36, x + 8, 10]]; },
  seal: (w, h) => { const R = Math.min(w, h) / 2; return [seal(w / 2, h / 2, R), ell(w / 2 - R * .8, h / 2 - R * .8, R * 1.6, R * 1.6), [w / 2 - R * .68, h / 2 - R * .44, w / 2 - R * .68, h / 2 - R * .44]]; },
  house: (w, h) => { const W = Math.min(w, h * 1.12), x = (w - W) / 2, e = h * .36; return [`M${x + W / 2} 1L${x + W} ${e}V${h - 1}H${x}V${e}Z`, `M${x + 7} ${e + 2}H${x + W - 7}`, [x + 8, e + 5, x + 8, 7]]; },
  oval: (w, h) => [ell(1, 3, w - 2, h - 6), ell(6, 8, w - 12, h - 16), [w * .15, h * .2, w * .15, h * .2]],
  plate: (w, h) => [cc(1, 4, w - 2, h - 8, 11), cc(6, 9, w - 12, h - 18, 10), [15, 14, 15, 14]],
  round: (w, h) => [rr(1, 5, w - 2, h - 10, 15), rr(6, 10, w - 12, h - 20, 11), [13, 14, 13, 14]],
  ticket: (w, h) => { const r = 9, y = h / 2; return [`M1 5H${w - 1}V${y - r}A${r} ${r} 0 0 0 ${w - 1} ${y + r}V${h - 5}H1V${y + r}A${r} ${r} 0 0 0 1 ${y - r}Z`, `M18 11V${h - 11}M${w - 18} 11V${h - 11}`, [24, 9, 24, 9]]; },
  ribbon: (w, h) => { const t = h * .14; return [`M1 ${t}H${w - 1}L${w - 15} ${h / 2}L${w - 1} ${h - t}H1L15 ${h / 2}Z`, `M10 ${t + 5}H${w - 10}M10 ${h - t - 5}H${w - 10}`, [22, t + 7, 22, t + 7]]; },
  bubble: (w, h) => { const b = h - 14; return [`M14 2H${w - 14}A13 13 0 0 1 ${w - 1} 15V${b - 13}A13 13 0 0 1 ${w - 14} ${b}H42L27 ${h - 1}L28 ${b}H14A13 13 0 0 1 1 ${b - 13}V15A13 13 0 0 1 14 2Z`, '', [11, 7, 11, 19]]; },
  label: (w, h) => [`M1 7H${w - 1}V${h - 7}H1Z`, '', [11, 12, 11, 12]],
  stamp: (w, h) => [rr(3, 8, w - 6, h - 16, 5), rr(8, 13, w - 16, h - 26, 3), [16, 17, 16, 17]],
  bare: (w, h) => ['', '', [4, 4, 4, 4]],
  note: (w, h) => [`M1 5H${w - 1}V${h - 5}H1Z`, Array.from({ length: Math.floor((h - 26) / 13) }, (_, i) => `M8 ${18 + i * 13}H${w - 8}`).join(''), [22, 9, 11, 9]],
  key: (w, h) => [cc(1, 5, w - 2, h - 10, 9), `M${h * .47} 13V${h - 13}`, [h * .47 + 8, 12, 14, 12]],
  check: (w, h) => [rr(1, 8, w - 2, h - 16, 9), '', [38, 13, 9, 13]],
};
const KINDS = { S: ['arch', 'heart', 'tag', 'seal', 'house', 'arch', 'oval', 'tag', 'heart'], M: ['plate', 'bare', 'ticket', 'bubble', 'label', 'oval', 'stamp', 'ribbon', 'round', 'bare', 'plate', 'note', 'label', 'bubble', 'ticket', 'stamp', 'bare', 'round'], W: ['ribbon', 'note', 'key', 'bare', 'plate', 'label', 'bubble', 'bare', 'ticket'] };
const FACE = { arch: ['ital', 'bo7', 'bod'], heart: ['bo7', 'ital', 'lea'], tag: ['lea', 'jos', 'bod'], seal: ['bo7', 'lea', 'ital'], house: ['bod', 'lea', 'bo7'], oval: ['ital', 'thin', 'bo7'], plate: ['bod', 'thin', 'ital'], round: ['lea', 'jos', 'bo7'], ticket: ['typ', 'lea', 'bo7'], ribbon: ['bo7', 'lea', 'ital'], bubble: ['ital', 'bo7', 'typ'], label: ['lea', 'bod', 'ital'], stamp: ['lea', 'jos', 'bod'], bare: ['scr', 'bod', 'ital', 'lea', 'thin', 'scr'], note: ['typ', 'scr', 'ital'], key: ['bo7', 'ital', 'thin'], check: ['bo7', 'typ', 'ital', 'lea'] };
const ROWS = ['SWMM', 'MMSW', 'WMSM', 'MSMW', 'MWMS', 'WMMS', 'SMWM', 'MWSM', 'MMWS'], WID = { S: 98, M: 163, W: 254 }, GAP = 9.6;
const lum = (h) => { const n = parseInt(h.length === 4 ? h.slice(1).replace(/./g, '$&$&') : h.slice(1), 16); return (n >> 16) * .3 + (n >> 8 & 255) * .59 + (n & 255) * .11; };
export const bookPages = (ink, page, count) => { const used = {}; return BOOK.map((b, bi) => {
  const list = b.name === 'My 2027 List', out = b.name === 'Left at the Door', T = tones(b.bg), ri = Math.max(0, ROOMS.findIndex((r) => r.room === b.room)), n = { S: bi * 4, M: bi * 5, W: bi * 2 }, src = { S: [...b.tiny], M: [...b.mid], W: [...b.long] }; let c = bi, prev = '';
  const H = 100, rows = ROWS.map((_, r) => ROWS[(r + bi * 2) % 9]).map((r) => `<div style="display:flex;justify-content:space-between;flex:1;align-items:center">${r.split('').map((k) => {
    const w = WID[k]; let x = src[k].shift(), kind = KINDS[k][n[k]++ % KINDS[k].length]; if (list && k !== 'S') kind = 'check';
    if (kind === 'heart' && x.length > 9) kind = 'seal'; if (kind === 'seal' && Math.max(...x.split(' ').map((q) => q.length)) > 8) kind = 'house'; if (kind === prev) kind = kind === 'label' ? 'plate' : 'label'; if (list && k !== 'S') kind = 'check'; prev = kind;
    used[kind] = (used[kind] || 0) + 1; let f = FACE[kind][used[kind] % FACE[kind].length]; if (f === 'scr' && (x.length > 24 || /\d|:/.test(x))) f = 'ital'; if (f === 'jos' && x.length > 16) f = 'bo7'; if (f === 'typ' && x.length > 26) f = 'ital'; if (f === 'thin' && x.length > 22) f = 'ital';
    let [bg, fg] = T[c++ % T.length]; if (['bare', 'stamp', 'note'].includes(kind)) { if (DARK.has(bg)) [bg, fg] = ['#fff', bg]; else if (kind !== 'note') bg = '#fff'; }
    if (ink) { if (DARK.has(bg)) fg = bg; else if (lum(fg) > 170) fg = C.wine; bg = '#fff'; }
    const [d, inner, [l, t, rr0, bt]] = SHAPE[kind](w, H), dark = DARK.has(bg), line = ink ? fg : dark ? C.champ : fg, o = bg === '#fff';
    count('words and phrases');
    const svg = `<svg width="${w}" height="${H}" viewBox="0 0 ${w} ${H}" style="position:absolute;inset:0;overflow:visible">${d ? `<path d="${d}" fill="${bg}" fill-rule="evenodd" stroke="${kind === 'stamp' ? fg : o ? '#b3a99e' : bg}" stroke-width="${kind === 'stamp' ? 2.6 : o ? .9 : .6}" ${o && kind !== 'stamp' ? 'stroke-dasharray="4 3"' : ''}/>` : `<rect x="0" y="0" width="${w}" height="${H}" fill="none" stroke="#cfc6bc" stroke-width=".8" stroke-dasharray="4 3"/>`}${inner ? `<path d="${inner}" fill="none" stroke="${kind === 'note' ? C.pink : line}" stroke-width="${kind === 'stamp' ? 1 : .9}" opacity="${kind === 'note' ? 1 : dark ? .9 : .5}"/>` : ''}${kind === 'note' ? `<path d="M15 5V${H - 5}" stroke="${C.rose}" stroke-width=".9" opacity=".6"/>` : ''}${kind === 'check' ? `<rect x="13" y="${H / 2 - 9}" width="18" height="18" rx="3" fill="none" stroke="${fg}" stroke-width="1.8"/>` : ''}</svg>`;
    const icon = kind === 'key' ? `<div style="position:absolute;left:${H * .47 / 2 - 14}px;top:14px;height:${H - 28}px;width:32px">${key(ri, dark && !ink ? C.champ : ink ? fg : C.gold, '100%')}</div>` : '';
    return `<div style="position:relative;width:${w}px;height:${H}px;${kind === 'stamp' ? `transform:rotate(${used[kind] % 2 ? -3 : 2.5}deg)` : ''}">${svg}${icon}<div style="position:absolute;left:${l}px;top:${t}px;right:${rr0}px;bottom:${bt}px;display:flex;align-items:center;justify-content:${kind === 'check' ? 'flex-start' : 'center'};text-align:${kind === 'check' ? 'left' : 'center'}"><span class="ws" data-w="${w - l - rr0}" data-h="${H - t - bt}" data-lh="${LH[f]}" data-max="${MAXPX[f] * (k === 'S' ? .74 : 1)}" data-pad="${f === 'scr' ? 1.16 : 1}" style="${F[f]};color:${fg};white-space:nowrap;line-height:${LH[f]};${out ? `text-decoration:line-through;text-decoration-thickness:.045em;text-decoration-color:${dark && !ink ? C.champ : C.rose}` : ''}">${x}</span></div></div>`;
  }).join('')}</div>`);
  return page(b.name, `${b.room} · 36 words and phrases to cut`, rows.join(''), `Word Book ${bi + 1} of 24 · Print at 100%`);
}); };
// Runs in the page: breaks each phrase into 1 to 3 lines and makes it as large as its shape allows.
export const FIT2 = () => {
  const E = [...document.querySelectorAll('.ws')], box = document.createElement('div'); box.style.cssText = 'position:absolute;left:0;top:0;visibility:hidden;white-space:pre'; document.body.append(box);
  const M = E.map((e) => { const ws = e.textContent.split(' '); return [ws, [...ws, 'n n', 'nn'].map((x) => { const s = document.createElement('span'); s.style.cssText = e.style.cssText + ';font-size:100px;display:inline-block'; s.textContent = x; box.append(s); return s; })]; });
  const small = [];
  E.forEach((e, i) => { const [ws, sp] = M[i], W = sp.map((s) => s.getBoundingClientRect().width / 100), sc = W[ws.length] - W[ws.length + 1], w = +e.dataset.w / +e.dataset.pad, h = +e.dataset.h, lh = +e.dataset.lh; let best = [0, [], 0];
    const lineW = (a, b) => W.slice(a, b).reduce((x, y) => x + y, 0) + sc * (b - a - 1);
    const go = (from, left, lines) => { if (from === ws.length) { const m = Math.max(...lines.map(([a, b]) => lineW(a, b))), f = Math.min(w / m, h / (lines.length * lh), +e.dataset.max), q = f * (1 - lines.length * .012) * (1 - .2 * (1 - Math.min(...lines.map(([a, b]) => lineW(a, b))) / m)); if (q > best[2]) best = [f * .985, lines, q]; return; } if (!left) return; for (let b = from + 1; b <= ws.length; b++) go(b, left - 1, [...lines, [from, b]]); };
    go(0, 3, []); e.innerHTML = best[1].map(([a, b]) => ws.slice(a, b).join(' ').replace(/&/g, '&amp;')).join('<br>'); e.style.fontSize = best[0].toFixed(2) + 'px'; if (best[0] < 14.5) small.push(`${ws.join(' ')} ${best[0].toFixed(1)}`); });
  box.remove(); return small;
};
