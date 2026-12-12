// Onboarding: 6 short steps, under 2 minutes, then Home with the number already worked out.
import { S, put, setKV, replaceState } from '../core/store.js';
import { refresh, go, today, bus } from '../core/bus.js';
import { sampleState } from '../core/sample.js';
import { fromV1 } from '../core/migrations.js';
import { emptyState } from '../core/store.js';
import { addDays, parts, weekday } from '../engine/dates.js';
import { toCents, currencySymbol } from '../engine/money.js';
import { DEFAULT_CATEGORIES } from '../engine/categories.js';
import { icon, esc, money, dateLabel, ART, weekdayShort, monthShort } from '../ui/kit.js';
import { toast } from '../ui/overlay.js';
import { APP_NAME } from '../config.js';

export const title = 'Welcome';
export const bare = true;

const CURRENCIES = [['USD', 'US dollar'], ['CAD', 'Canadian dollar'], ['GBP', 'British pound'], ['EUR', 'Euro'], ['AUD', 'Australian dollar'],
  ['NZD', 'NZ dollar'], ['AED', 'UAE dirham'], ['SAR', 'Saudi riyal'], ['MAD', 'Moroccan dirham'], ['ZAR', 'South African rand'], ['INR', 'Indian rupee'], ['MXN', 'Mexican peso']];
const LOCALE_FOR = { USD: 'en-US', CAD: 'en-CA', GBP: 'en-GB', EUR: 'en-IE', AUD: 'en-AU', NZD: 'en-NZ', AED: 'en-AE', SAR: 'en-SA', MAD: 'fr-MA', ZAR: 'en-ZA', INR: 'en-IN', MXN: 'es-MX' };
const RHYTHMS = [
  ['weekly', 'Every week', 'Same day each week', '🗓️'],
  ['biweekly', 'Every 2 weeks', 'The most common in the US', '🔁'],
  ['semimonthly', 'Twice a month', 'Like the 1st and 15th', '✌️'],
  ['monthly', 'Once a month', 'Same date each month', '📅'],
  ['irregular', 'It changes', 'Freelance, tips, gigs, shifts', '🌊']
];
const QUICK_BILLS = [['Rent', '🏠'], ['Phone', '📱'], ['Internet', '🛜'], ['Electric', '💡'], ['Car payment', '🚗'], ['Insurance', '🛡️'],
  ['Streaming', '🎬', true], ['Music', '🎧', true], ['Gym', '🏋️', true], ['Card payment', '💳'], ['Childcare', '🧸'], ['Other', '🧾']];
const THEMES = [['sage', 'Sage Linen', 'Soft green and linen'], ['peach', 'Peach Sorbet', 'Warm peach and lilac'],
  ['lavender', 'Lavender Haze', 'Violet and mint'], ['midnight', 'Midnight Calm', 'Deep teal, easy at night']];

const guessCurrency = () => {
  const loc = navigator.language || 'en-US';
  const reg = (loc.split('-')[1] || 'US').toUpperCase();
  return { US: 'USD', CA: 'CAD', GB: 'GBP', AU: 'AUD', NZ: 'NZD', AE: 'AED', SA: 'SAR', MA: 'MAD', ZA: 'ZAR', IN: 'INR', MX: 'MXN', IE: 'EUR', DE: 'EUR', FR: 'EUR', ES: 'EUR', IT: 'EUR', NL: 'EUR' }[reg] || 'USD';
};

let ob = null;
const fresh = () => ({ step: 0, currency: guessCurrency(), rhythm: null, payday: null, usual: '', semi: '1-15', monthlyDay: null,
  bills: [], adding: null, theme: S.state.settings.theme || 'sage', mode: S.state.settings.mode || 'auto', easyRead: false });

const STEPS = 6;
const dots = () => `<div class="ob__dots" aria-label="Step ${ob.step} of ${STEPS - 1}">${Array.from({ length: STEPS - 1 }, (_, i) => `<i class="${i < ob.step ? 'is-on' : ''}"></i>`).join('')}</div>`;
const head = (t, sub) => `<div class="ob__head">${ob.step > 0 ? `<button class="icon-btn" data-act="ob-back" aria-label="Back">${icon('back')}</button>` : '<span></span>'}${dots()}<span class="ob__count small muted">${ob.step}/${STEPS - 1}</span></div><h1 class="ob__title">${t}</h1>${sub ? `<p class="ob__sub muted">${sub}</p>` : ''}`;
const foot = (label, enabled = true, extra = '') => `<div class="ob__foot">${extra}<button class="btn btn--primary btn--block" data-act="ob-next" ${enabled ? '' : 'disabled'}>${label} ${icon('next')}</button></div>`;

// Money Planner v1 kept its data in localStorage on the same site. Offer to bring it in.
const V1_KEY = 'qwm-money-planner-v1';
function v1Data() {
  try {
    const raw = JSON.parse(localStorage.getItem(V1_KEY) || 'null');
    return raw && raw.settings && (raw.expenses || raw.bills) ? raw : null;
  } catch { return null; }
}

function welcome() {
  const v1 = v1Data();
  const back = v1 ? `<div class="card ob__v1"><b>${icon('sparkle', { size: 18 })} Welcome back</b><p class="small muted">We found your Money Planner data on this device: ${(v1.bills || []).length} bills, ${(v1.expenses || []).length} spends, ${(v1.goals || []).length} goals. Bring it into the new app?</p><button class="btn btn--primary btn--block" data-act="ob-v1">Bring my data in</button></div>` : '';
  return `<section class="ob ob--welcome">${back}
    <div class="ob__art">${ART.coins}</div>
    <div class="brand ob__brand"><span class="brand__mark">${icon('sprout')}</span><span class="brand__name">${APP_NAME}</span></div>
    <h1 class="ob__hero">Budgeting for ADHD brains.<br><span>One number. No guilt.</span></h1>
    <p class="ob__sub muted">See what's safe to spend until payday. Set up in about 2 minutes.</p>
    <div class="ob__foot stack-sm">
      <button class="btn btn--primary btn--block" data-act="ob-next">Set up mine ${icon('next')}</button>
      <button class="btn btn--ghost btn--block" data-act="ob-sample">Explore with sample data</button>
    </div>
    <ul class="ob__promise small">
      <li>${icon('lock')} Private. Your money stays on this device.</li>
      <li>${icon('heart')} No account, no bank login, no ads.</li>
      <li>${icon('check')} Works offline, on phone and laptop.</li>
    </ul>
  </section>`;
}

function stepCurrency() {
  return `<section class="ob">${head('Which money do you use?', 'You can change this later in Settings.')}
    <div class="choice-grid">${CURRENCIES.map(([c, n]) => `<button class="choice choice--sm" data-act="ob-set" data-k="currency" data-v="${c}" aria-pressed="${ob.currency === c}"><span class="choice__big">${esc(currencySymbol(c, LOCALE_FOR[c]))}</span><span><b>${c}</b><span class="small muted">${n}</span></span></button>`).join('')}</div>
    ${foot('Next')}</section>`;
}

function stepRhythm() {
  return `<section class="ob">${head('How often do you get paid?', 'Your plan works paycheck to paycheck, so we start here.')}
    <div class="stack-sm">${RHYTHMS.map(([v, t, s, e]) => `<button class="choice" data-act="ob-set" data-k="rhythm" data-v="${v}" aria-pressed="${ob.rhythm === v}"><span class="choice__emoji">${e}</span><span class="grow"><b>${t}</b><span class="small muted">${s}</span></span><span class="choice__tick">${icon('check')}</span></button>`).join('')}</div>
    ${foot('Next', !!ob.rhythm)}</section>`;
}

function dayChips(count, value, key = 'payday') {
  const d0 = today();
  return `<div class="daychips" role="group" aria-label="Pick a date">${Array.from({ length: count }, (_, i) => {
    const d = addDays(d0, i);
    return `<button class="daychip" data-act="ob-set" data-k="${key}" data-v="${d}" aria-pressed="${value === d}"><span>${i === 0 ? 'Today' : weekdayShort(d)}</span><b>${parts(d).d}</b><span>${monthShort(parts(d).m)}</span></button>`;
  }).join('')}</div>`;
}

function stepPayday() {
  const sym = currencySymbol(ob.currency, LOCALE_FOR[ob.currency]);
  const irregular = ob.rhythm === 'irregular';
  let when = '';
  if (ob.rhythm === 'semimonthly') {
    when = `<div class="label">Which days?</div><div class="cluster">${[['1-15', '1st and 15th'], ['15-31', '15th and last day'], ['5-20', '5th and 20th']].map(([v, l]) => `<button class="chip${ob.semi === v ? ' is-on' : ''}" data-act="ob-set" data-k="semi" data-v="${v}">${l}</button>`).join('')}</div>`;
  } else {
    when = `<div class="label">${irregular ? 'When do you expect money next? (a guess is fine)' : 'When is your next payday?'}</div>${dayChips(ob.rhythm === 'monthly' ? 31 : ob.rhythm === 'weekly' ? 7 : 14, ob.payday)}`;
  }
  const ok = irregular || ob.rhythm === 'semimonthly' || ob.payday;
  return `<section class="ob">${head(irregular ? 'Money in, your way' : 'Payday and paycheck', irregular ? 'Log money when it lands. Your number grows with each one.' : 'Use the amount that lands in your account, after tax.')}
    <div class="stack">${when}
    ${irregular ? '' : `<label class="field"><span class="label">Usual paycheck (after tax)</span><div class="money-input"><span>${esc(sym)}</span><input class="input" id="ob-usual" inputmode="decimal" autocomplete="off" placeholder="0.00" value="${esc(ob.usual)}" data-change="ob-usual"></div><span class="hint">Not sure? A rough number is fine. You can change it anytime.</span></label>`}
    </div>${foot('Next', ok)}</section>`;
}

function stepBills() {
  const sym = currencySymbol(ob.currency, LOCALE_FOR[ob.currency]);
  const added = ob.bills.map((b, i) => `<div class="row"><div class="row__icon">${b.emoji}</div><div class="row__main"><div class="row__title">${esc(b.name)}</div><div class="row__sub">Due on the ${ordinal(b.dueDay)}${b.isSubscription ? ' · subscription' : ''}</div></div><div class="row__end num">${money(b.amount)}</div><button class="icon-btn" data-act="ob-bill-del" data-i="${i}" aria-label="Remove ${esc(b.name)}">${icon('close')}</button></div>`).join('');
  const form = ob.adding ? `<form class="card card--soft stack-sm ob__billform" data-form="ob-bill">
      <div class="spread"><b>${ob.adding.emoji} ${esc(ob.adding.name)}</b><button type="button" class="btn btn--quiet btn--sm" data-act="ob-bill-cancel">Cancel</button></div>
      ${ob.adding.name === 'Other' ? '<input class="input" name="name" placeholder="Name, like Water" required>' : ''}
      <div class="grid2"><label class="field"><span class="label">Amount</span><div class="money-input"><span>${esc(sym)}</span><input class="input" name="amount" inputmode="decimal" placeholder="0.00" required autofocus></div></label>
      <label class="field"><span class="label">Due day</span><input class="input" name="day" type="number" min="1" max="31" inputmode="numeric" placeholder="1–31" required></label></div>
      <button class="btn btn--soft btn--block">${icon('plus')} Add ${esc(ob.adding.name === 'Other' ? 'bill' : ob.adding.name)}</button></form>` : '';
  return `<section class="ob">${head('Your bills', 'Tap the ones you have. Add the amount and the day it is due. They repeat on their own.')}
    <div class="cluster">${QUICK_BILLS.map(([n, e, sub]) => `<button class="chip" data-act="ob-bill-add" data-name="${n}" data-emoji="${e}" data-sub="${sub ? 1 : ''}">${e} ${n}</button>`).join('')}</div>
    ${form}
    ${added ? `<div class="card"><div class="card__head"><div class="card__title">Added</div><span class="chip chip--good">${money(ob.bills.reduce((t, b) => t + b.amount, 0))} a month</span></div><div class="list">${added}</div></div>` : ''}
    ${foot(ob.bills.length ? 'Next' : 'Skip, I\'ll add them later', true)}</section>`;
}

function mini(theme, mode) {
  return `<div class="mini" data-theme="${theme}" data-mode="${mode}"><div class="mini__hero"><span>Safe to spend</span><b>$310<small>.64</small></b><i><em style="width:58%"></em></i></div><div class="mini__row"><span></span><span></span></div></div>`;
}

function stepLook() {
  const m = ob.mode === 'auto' ? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') : ob.mode;
  return `<section class="ob">${head('Pick your look', 'Calm colours, made for long days. Change it anytime.')}
    <div class="theme-grid">${THEMES.map(([id, n, s]) => `<button class="theme-card" data-act="ob-set" data-k="theme" data-v="${id}" aria-pressed="${ob.theme === id}">${mini(id, m)}<b>${n}</b><span class="small muted">${s}</span></button>`).join('')}</div>
    <div class="seg" role="group" aria-label="Light or dark">${[['light', 'Light', 'sun'], ['dark', 'Dark', 'moon'], ['auto', 'Auto', 'focus']].map(([v, l, i]) => `<button data-act="ob-set" data-k="mode" data-v="${v}" aria-pressed="${ob.mode === v}">${icon(i, { size: 16 })} ${l}</button>`).join('')}</div>
    <label class="spread card card--flat"><span><b>Easy-read font</b><br><span class="small muted">Wider letters that are easier to tell apart</span></span><span class="toggle"><input type="checkbox" data-change="ob-easy" ${ob.easyRead ? 'checked' : ''}><span></span></span></label>
    ${foot('Show me my number')}</section>`;
}

const ordinal = (n) => n + (n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th');

export function render() {
  if (!ob) ob = fresh();
  return [welcome, stepCurrency, stepRhythm, stepPayday, stepBills, stepLook][ob.step]();
}
export function after() {
  // Preview the theme live while picking it.
  if (ob && ob.step === 5) {
    const root = document.documentElement;
    root.dataset.theme = ob.theme;
    root.dataset.mode = ob.mode === 'auto' ? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') : ob.mode;
    root.dataset.font = ob.easyRead ? 'easy' : '';
  }
}

function buildPay() {
  const d0 = today();
  if (ob.rhythm === 'irregular') return { rhythm: 'irregular', nextExpected: ob.payday || addDays(d0, 7), usualAmount: 0 };
  const usualAmount = Math.max(0, toCents(ob.usual) || 0);
  if (ob.rhythm === 'semimonthly') {
    const semiDays = ob.semi.split('-').map(Number);
    return { rhythm: 'semimonthly', semiDays, anchorDate: d0, usualAmount, weekendRule: 'before' };
  }
  const anchor = ob.payday || d0;
  if (ob.rhythm === 'monthly') return { rhythm: 'monthly', monthlyDay: parts(anchor).d, anchorDate: anchor, usualAmount, weekendRule: 'before' };
  return { rhythm: ob.rhythm, anchorDate: anchor, usualAmount };
}

async function finish() {
  const d0 = today();
  await setKV('pay', buildPay());
  await setKV('settings', { ...S.state.settings, currency: ob.currency, locale: LOCALE_FOR[ob.currency] || navigator.language || 'en-US', theme: ob.theme, mode: ob.mode, easyRead: ob.easyRead, simpleMode: true, weekStart: 0 });
  for (const b of ob.bills) {
    const { y, m } = parts(d0);
    const dim = new Date(y, m, 0).getDate();
    const anchor = `${y}-${String(m).padStart(2, '0')}-${String(Math.min(b.dueDay, dim)).padStart(2, '0')}`;
    await put('bills', { name: b.name, emoji: b.emoji, amount: b.amount, repeat: 'monthly', dueDay: b.dueDay, anchorDate: anchor, isSubscription: !!b.isSubscription, subVerdict: null, active: true });
  }
  if (!S.state.categories.length) {
    let i = 0;
    for (const c of DEFAULT_CATEGORIES) await put('categories', { ...c, budget: 0, per: 'period', rollover: false, order: i++, createdAt: d0 });
  }
  await setKV('meta', { ...S.state.meta, onboarded: true, installedAt: S.state.meta.installedAt || d0, onboardedAt: d0 });
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  ob = null;
  bus.applyTheme();
  go('home');
  toast('Your number is ready. Nice work.');
}

export const actions = {
  'ob-next': async () => {
    if (ob.step === 3) ob.usual = (document.getElementById('ob-usual') || {}).value ?? ob.usual;
    if (ob.step === 5) return finish();
    ob.step += 1; refresh(); window.scrollTo(0, 0);
  },
  'ob-back': () => { ob.step = Math.max(0, ob.step - 1); ob.adding = null; refresh(); },
  'ob-set': (el) => {
    if (ob.step === 3) ob.usual = (document.getElementById('ob-usual') || {}).value ?? ob.usual;
    ob[el.dataset.k] = el.dataset.v;
    refresh();
  },
  'ob-sample': async () => {
    await replaceState(sampleState(today(), { theme: S.state.settings.theme || 'sage', mode: 'auto' }));
    ob = null; bus.applyTheme(); go('home');
    toast('Sample data loaded. Look around, nothing is real.');
  },
  'ob-v1': async () => {
    const v1 = v1Data();
    if (!v1) return;
    const st = fromV1(v1);
    const base = emptyState();
    await replaceState({ ...base, ...st, meta: { ...base.meta, ...st.meta, installedAt: today() }, settings: { ...base.settings, ...st.settings } });
    ob = null; bus.applyTheme();
    if (S.state.meta.onboarded) { go('home'); toast('Your data is here. Your old copy stays untouched.'); }
    else { ob = fresh(); ob.currency = S.state.settings.currency || ob.currency; ob.step = 2; go('onboarding'); toast('Data brought in. Now tell us about payday.'); }
  },
  'ob-bill-add': (el) => { ob.adding = { name: el.dataset.name, emoji: el.dataset.emoji, isSubscription: !!el.dataset.sub }; refresh(); },
  'ob-bill-cancel': () => { ob.adding = null; refresh(); },
  'ob-bill-del': (el) => { ob.bills.splice(Number(el.dataset.i), 1); refresh(); }
};
export const forms = {
  'ob-bill': (data) => {
    const amount = toCents(data.amount);
    const dueDay = Math.min(31, Math.max(1, parseInt(data.day, 10) || 1));
    if (!amount || amount <= 0) return;
    ob.bills.push({ ...ob.adding, name: (data.name || ob.adding.name).trim() || 'Bill', amount, dueDay });
    ob.adding = null; refresh();
  }
};
export const changes = {
  'ob-usual': (el) => { ob.usual = el.value; },
  'ob-easy': (el) => { ob.easyRead = el.checked; refresh(); }
};
