// Bottom sheets (centred dialogs on desktop) and the undo toast.
import { icon } from './icons.js';

let sheetState = null;

export function openSheet(html, { label = 'Dialog', onClose, wide = false } = {}) {
  closeSheet(true);
  const root = document.getElementById('sheet-root');
  const before = document.activeElement;
  root.innerHTML = `<div class="scrim" data-act="close-sheet"></div><section class="sheet${wide ? ' sheet--wide' : ''}" role="dialog" aria-modal="true" aria-label="${label}" tabindex="-1"><div class="sheet__grip"></div><button class="icon-btn sheet__close" data-act="close-sheet" aria-label="Close">${icon('close')}</button><div class="sheet__body">${html}</div></section>`;
  const sheet = root.querySelector('.sheet');
  sheetState = { onClose, before };
  const first = sheet.querySelector('[autofocus]') || sheet;
  requestAnimationFrame(() => first.focus({ preventScroll: true }));
  document.body.style.overflow = 'hidden';
  return sheet;
}

export function updateSheet(html) {
  const body = document.querySelector('#sheet-root .sheet__body');
  if (body) body.innerHTML = html;
}

export function closeSheet(silent = false) {
  const root = document.getElementById('sheet-root');
  if (!root || !root.innerHTML) return;
  root.innerHTML = '';
  document.body.style.overflow = '';
  const st = sheetState;
  sheetState = null;
  if (st) {
    if (st.before && st.before.focus) st.before.focus({ preventScroll: true });
    if (!silent && st.onClose) st.onClose();
  }
}
export const sheetOpen = () => !!(document.getElementById('sheet-root') || {}).innerHTML;

let toastTimer;
export function toast(msg, { undo, ms = 4500 } = {}) {
  const root = document.getElementById('toast-root');
  clearTimeout(toastTimer);
  root.innerHTML = `<div class="toast" role="status">${icon('check', { size: 18 })}<span>${msg}</span>${undo ? '<button data-act="toast-undo">Undo</button>' : ''}</div>`;
  root._undo = undo || null;
  toastTimer = setTimeout(() => { root.innerHTML = ''; root._undo = null; }, ms);
}
export function runToastUndo() {
  const root = document.getElementById('toast-root');
  const fn = root._undo;
  root.innerHTML = ''; root._undo = null;
  if (fn) fn();
}

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && sheetOpen()) closeSheet();
  if (e.key === 'Tab' && sheetOpen()) {
    const f = [...document.querySelectorAll('#sheet-root .sheet button, #sheet-root .sheet input, #sheet-root .sheet select, #sheet-root .sheet a[href], #sheet-root .sheet textarea')].filter((x) => !x.disabled);
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }
});
