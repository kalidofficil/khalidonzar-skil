// App entry: storage, theme, router, one delegated event handler for every screen.
import { EDITION, APP_NAME, ANGLE, LINKS, VERSION } from './config.js';
import { openStorage } from './core/db.js';
import { S, loadState, replaceState, setKV, emptyState } from './core/store.js';
import { sampleState } from './core/sample.js';
import { today as realToday, daysBetween } from './engine/dates.js';
import { icon } from './ui/icons.js';
import { closeSheet, runToastUndo, sheetOpen } from './ui/overlay.js';
import { SCREENS, NAV, resolve } from './screens/index.js';
import { bus } from './core/bus.js';

const q = new URLSearchParams(location.search);
const SHOTS = q.has('shots');
const DEMO = EDITION === 'demo';
const frozen = q.get('today') || (SHOTS ? '2027-01-13' : null);
export const today = () => frozen || realToday();

// ---------- theme ----------
const media = matchMedia('(prefers-color-scheme: dark)');
export function applyTheme() {
  const s = S.state.settings, root = document.documentElement;
  root.dataset.theme = q.get('theme') || s.theme || ANGLE.theme || 'sage';
  const mode = q.get('mode') || s.mode || 'auto';
  root.dataset.mode = mode === 'auto' ? (media.matches ? 'dark' : 'light') : mode;
  root.dataset.font = s.easyRead ? 'easy' : '';
  root.dataset.size = s.textSize || 'm';
  root.dataset.lowstim = s.lowStim ? 'on' : '';
  root.dataset.motion = s.reduceMotion ? 'off' : '';
  root.dataset.edition = EDITION;
  const bg = getComputedStyle(root).getPropertyValue('--bg').trim();
  document.querySelector('meta[name="theme-color"]').setAttribute('content', bg || '#F7F4EE');
}
media.addEventListener('change', () => S.state && applyTheme());

// ---------- render ----------
let current = null;
export function ctx() {
  return { st: S.state, day: today(), edition: EDITION, shots: SHOTS, demo: DEMO };
}

function navHtml(active, rail) {
  const items = NAV.filter((n) => !n.hide || !n.hide(S.state));
  const link = (n) => `<a class="tab" href="#/${n.id}" ${n.id === active ? 'aria-current="page"' : ''}>${icon(n.icon)}<span>${n.label}</span></a>`;
  if (rail) {
    return `<div class="brand rail__brand"><span class="brand__mark">${icon('sprout')}</span><span class="brand__name">${APP_NAME}</span></div>
      <button class="btn btn--primary" data-act="quick-log">${icon('plus')} Log a spend</button>${items.map(link).join('')}
      <div class="rail__foot small muted">${EDITION === 'demo' ? 'Demo: changes are not saved' : 'Private · works offline'}</div>`;
  }
  return items.slice(0, 5).map(link).join('');
}

export function render({ keepScroll = true } = {}) {
  const route = resolve(location.hash, S.state);
  if (route.redirect) { location.replace('#/' + route.redirect); return; }
  const screen = SCREENS[route.name];
  const view = document.getElementById('view');
  const sameScreen = current === route.key;
  const y = window.scrollY;
  const c = { ...ctx(), route };
  view.className = 'page' + (screen.cols ? ' page--cols' : '') + (screen.bare ? ' page--bare' : '');
  view.innerHTML = screen.render(c);
  const tab = screen.tab || route.name.split('/')[0];
  const hideNav = !!screen.bare;
  document.getElementById('tabbar').innerHTML = hideNav ? '' : navHtml(tab, false);
  document.getElementById('fab-root').innerHTML = hideNav || screen.noFab ? '' : `<button class="fab" data-act="quick-log" aria-label="Log a spend">${icon('plus')}<span>Spent</span></button>`;
  document.getElementById('tabbar').hidden = hideNav;
  document.getElementById('rail').innerHTML = hideNav ? '' : navHtml(tab, true);
  document.getElementById('rail').hidden = hideNav;
  document.getElementById('app').classList.toggle('app--bare', hideNav);
  document.title = `${screen.title ? screen.title + ' · ' : ''}${APP_NAME}`;
  if (screen.after) screen.after(view, c);
  if (keepScroll && sameScreen) window.scrollTo(0, y);
  else { window.scrollTo(0, 0); if (current) view.focus({ preventScroll: true }); }
  current = route.key;
  renderBanner();
}
export const refresh = () => render({ keepScroll: true });

function renderBanner() {
  const root = document.getElementById('banner-root');
  if (DEMO && !SHOTS) root.innerHTML = `<div class="demo-banner">${icon('info', { size: 16 })} Demo · changes are not saved${LINKS.full ? ` · <a href="${LINKS.full}" target="_blank" rel="noopener">Get the app</a>` : ''}</div>`;
}

// ---------- events: one handler for the whole app ----------
const ACTIONS = {
  'close-sheet': () => closeSheet(),
  'toast-undo': () => runToastUndo()
};
const FORMS = {};
const CHANGES = {};
for (const s of Object.values(SCREENS)) {
  Object.assign(ACTIONS, s.actions || {});
  Object.assign(FORMS, s.forms || {});
  Object.assign(CHANGES, s.changes || {});
}

document.addEventListener('click', async (e) => {
  const el = e.target.closest('[data-act]');
  if (!el) return;
  const fn = ACTIONS[el.dataset.act];
  if (!fn) return;
  e.preventDefault();
  await fn(el, e, ctx());
});
document.addEventListener('submit', async (e) => {
  const form = e.target.closest('form[data-form]');
  if (!form) return;
  e.preventDefault();
  const fn = FORMS[form.dataset.form];
  if (fn) await fn(Object.fromEntries(new FormData(form)), form, ctx());
});
document.addEventListener('change', async (e) => {
  const el = e.target.closest('[data-change]');
  if (!el) return;
  const fn = CHANGES[el.dataset.change];
  if (fn) await fn(el, e, ctx());
});
window.addEventListener('hashchange', () => { if (sheetOpen()) closeSheet(true); render({ keepScroll: false }); });

bus.render = render;
bus.today = today;
bus.applyTheme = applyTheme;

// ---------- boot ----------
async function boot() {
  const db = await openStorage(DEMO ? 'memory' : (q.get('storage') || undefined));
  await loadState(db);
  if (DEMO || SHOTS || q.has('sample')) {
    const st = sampleState(today(), { theme: q.get('theme') || ANGLE.theme || 'sage', mode: q.get('mode') || ANGLE.mode || 'light' });
    await replaceState(st);
  } else if (!S.state.meta.installedAt) {
    const st = emptyState();
    st.meta = { ...S.state.meta, installedAt: today() };
    st.settings = { ...st.settings, ...S.state.settings, theme: ANGLE.theme || S.state.settings.theme, mode: ANGLE.mode || S.state.settings.mode };
    await replaceState(st);
  }
  S.shots = SHOTS;
  const lastOpen = S.state.meta.lastOpenAt;
  S.awayDays = lastOpen ? Math.max(0, daysBetween(lastOpen, today()) - 1) : 0;
  if (!SHOTS && !DEMO) await setKV('meta', { ...S.state.meta, lastOpenAt: today() });
  applyTheme();
  if (q.get('screen')) location.replace('#/' + q.get('screen'));
  else if (!location.hash && ANGLE.start && S.state.meta.onboarded) location.replace('#/' + ANGLE.start);
  render({ keepScroll: false });
  document.documentElement.dataset.ready = '1';
  const secure = location.protocol === 'https:' || location.hostname === 'localhost';
  if ('serviceWorker' in navigator && secure && VERSION !== 'dev' && !DEMO && !SHOTS) navigator.serviceWorker.register('sw.js').catch(() => {});
}

boot().catch((err) => {
  console.error(err);
  document.getElementById('view').innerHTML = `<div class="card"><h2>Something went wrong while opening</h2><p class="muted">Your data is still on this device. Try reloading. If it keeps happening, open Settings → Backup on another browser.</p></div>`;
});
