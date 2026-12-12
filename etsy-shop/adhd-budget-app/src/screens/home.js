// Home: the one number, the battery, payday countdown, next bills, the daily check-in, goals at a glance.
import { S, put, setKV, setSettings, replaceState, emptyState } from '../core/store.js';
import { refresh, go, today } from '../core/bus.js';
import { safeToSpend, previousLeftover, ledgerFor } from '../engine/safeToSpend.js';
import { dueBetween } from '../engine/bills.js';
import { addDays, daysBetween, startOfWeek, parts } from '../engine/dates.js';
import { noSpendStreak, taxForMonth } from '../engine/adhd.js';
import { gentleLine } from '../engine/insights.js';
import { progress, perPaycheck, isActivePot } from '../engine/pots.js';
import { icon, esc, money, moneyBig, dateLabel, ring, bar, plural, ART, weekdayShort, monthName } from '../ui/kit.js';
import { openSheet, closeSheet, toast } from '../ui/overlay.js';
import { billRow, actions as sharedActions } from './shared.js';

export const title = 'Home';
export const cols = true;

const greeting = (name) => {
  const h = S.shots ? 9 : new Date().getHours();
  const g = h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
  return name ? `${g}, ${name}` : g;
};
const longDate = (d) => `${['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][new Date(d + 'T12:00').getDay()]}, ${monthName(parts(d).m)} ${parts(d).d}`;

function hero(r, day) {
  const p = r.period;
  const daysPct = 1 - (r.daysLeft - 1) / Math.max(1, p.length);
  const unpaid = r.billItems.filter((b) => !b.paid);
  if (r.overBy > 0) {
    return `<section class="hero hero--over">
      <div class="hero__top"><div class="hero__label">${icon('heart', { size: 18 })} This paycheck</div>${ring(daysPct, `<span class="num">${r.daysLeft}</span><span class="xs">${r.daysLeft === 1 ? 'day' : 'days'}</span>`, { size: 62, stroke: 10, color: 'var(--attention)' })}</div>
      <div class="hero__num">${money(r.overBy)}<span class="hero__over"> over</span></div>
      <div class="hero__sub">That happens. One easy fix gets you back to zero.</div>
      <div class="hero__foot"><button class="btn btn--primary btn--sm" data-act="cover">${icon('sparkle')} Fix it in one tap</button><button class="chip" data-act="how-number">How is this worked out?</button></div>
    </section>`;
  }
  return `<section class="hero">
    <div class="hero__top">
      <div><div class="hero__label">${icon('wallet', { size: 18 })} Safe to spend until payday</div>
      <button class="hero__num hero__tap" data-act="how-number" aria-label="Safe to spend ${money(r.safe)}. How is this worked out?">${moneyBig(r.safe)}</button></div>
      ${ring(daysPct, `<span class="num">${r.daysLeft}</span><span class="xs">${r.daysLeft === 1 ? 'day' : 'days'}</span>`, { size: 62, stroke: 10 })}
    </div>
    <div class="hero__sub">About <b>${money(r.perDay)} a day</b> · payday ${r.daysLeft === 1 ? 'tomorrow' : dateLabel(p.nextPayday)}</div>
    <div class="battery"><div class="battery__track"><div class="battery__fill${r.battery < 0.2 ? ' is-low' : ''}" style="width:${(r.battery * 100).toFixed(1)}%"></div></div>
      <div class="battery__meta"><span>${Math.round(r.battery * 100)}% of this paycheck left</span><span>${money(r.income + r.rolloverIn, { whole: true })} in${r.incomeExpected ? ' (expected)' : ''}</span></div></div>
    <div class="hero__foot">
      <span class="chip">${icon('bill')} ${unpaid.length ? `${plural(unpaid.length, 'bill')} left · ${money(unpaid.reduce((t, b) => t + b.amount, 0), { whole: true })}` : 'All bills paid'}</span>
      ${r.savings ? `<span class="chip">${icon('leaf')} ${money(r.savings, { whole: true })} to savings</span>` : ''}
      ${r.rolloverIn ? `<span class="chip">${icon('repeat')} ${money(r.rolloverIn, { whole: true })} carried over</span>` : ''}
    </div>
  </section>`;
}

function checkin(st, day) {
  const answer = st.checkins[day];
  const ws = st.settings.weekStart || 0;
  const start = startOfWeek(day, ws);
  const streak = noSpendStreak(st.checkins, day, ws);
  const dots = Array.from({ length: 7 }, (_, i) => {
    const d = addDays(start, i);
    const a = st.checkins[d];
    const cls = d === day ? (a === 'nope' ? 'is-yes is-today' : 'is-today') : a === 'nope' ? 'is-yes' : a === 'logged' ? 'is-logged' : '';
    return `<div class="week__day"><div class="week__dot ${cls}">${a === 'nope' ? '✓' : a === 'logged' ? '•' : ''}</div>${weekdayShort(d)[0]}</div>`;
  }).join('');
  const ask = answer ? `<div class="spread"><p class="small"><b>${answer === 'nope' ? 'No-spend day. Lovely.' : 'Spends logged for today.'}</b> <span class="muted">See you tomorrow.</span></p><button class="btn btn--quiet btn--sm" data-act="checkin-undo">Change</button></div>`
    : `<p class="checkin__q">Did you spend anything today?</p><div class="grid2"><button class="btn btn--soft" data-act="checkin" data-answer="nope">🌱 Nope</button><button class="btn btn--ghost" data-act="checkin" data-answer="logged">${icon('plus')} Yes, log it</button></div>`;
  return `<section class="card checkin">
    <div class="card__head"><div class="card__title">Daily check-in</div>${streak.days ? `<span class="chip chip--accent">${icon('sparkle')} ${plural(streak.days, 'no-spend day')}</span>` : '<span class="chip">10 seconds</span>'}</div>
    ${ask}<div class="week" style="margin-top:var(--s3)">${dots}</div></section>`;
}

function billsCard(st, r, day) {
  const upcoming = dueBetween(st.bills, st.billPays, addDays(day, -3), addDays(day, 10))
    .filter((b) => !b.paid || b.date >= addDays(day, -1)).slice(0, 4);
  if (!st.bills.length) {
    return `<section class="card"><div class="card__head"><div class="card__title">Coming up</div></div>${'<div class="empty">' + ART.calendar + '<h3>No bills yet</h3><p class="small muted">Add rent, phone and subscriptions once. They repeat on their own.</p><a class="btn btn--soft btn--sm" href="#/plan/bills">' + icon('plus') + ' Add a bill</a></div>'}</section>`;
  }
  return `<section class="card"><div class="card__head"><div class="card__title">Coming up</div><a class="card__link" href="#/plan/bills">All bills</a></div>
    <div class="list">${upcoming.length ? upcoming.map((b) => billRow(b, day)).join('') : '<p class="small muted">Nothing due in the next 10 days. Breathe out.</p>'}</div></section>`;
}

function goalsCard(st, day) {
  const pots = st.pots.filter((p) => !p.archivedAt).slice(0, 3);
  const debt = st.debts.filter((d) => d.balance > 0);
  if (!pots.length && !debt.length) return '';
  const potHtml = pots.map((p) => `<a class="goal" href="#/goals">${ring(progress(p), `<span>${esc(p.emoji || '🌱')}</span>`, { size: 58, stroke: 10 })}<b>${esc(p.name)}</b><span class="small muted">${money(p.saved, { whole: true })} of ${money(p.target, { whole: true })}</span></a>`).join('');
  return `<section class="card"><div class="card__head"><div class="card__title">Goals</div><a class="card__link" href="#/goals">Open</a></div>
    <div class="goals-row">${potHtml}${debt.length ? `<a class="goal goal--debt" href="#/goals/debt">${ring(debtPaidPct(st), `<span>💳</span>`, { size: 58, stroke: 10, color: 'var(--accent-ink)' })}<b>Debt</b><span class="small muted">${money(debt.reduce((t, d) => t + d.balance, 0), { whole: true })} left</span></a>` : ''}</div></section>`;
}
function debtPaidPct(st) {
  const paid = st.debts.reduce((t, d) => t + (d.payments || []).reduce((a, p) => a + p.amount, 0), 0);
  const left = st.debts.reduce((t, d) => t + d.balance, 0);
  return paid + left > 0 ? Math.max(0.04, paid / (paid + left)) : 0;
}

function jarCard(st) {
  const goal = (st.settings.rewardGoal && st.settings.rewardGoal.coins) || 20;
  const coins = (st.jar && st.jar.coins) || 0;
  return `<a class="card jar-card" href="#/more/jar"><div class="jar">${ART.jar(coins, goal)}</div><div class="grow"><div class="card__title">Reward jar</div><div class="small muted">${coins} of ${goal} coins · then: ${esc(st.settings.rewardGoal.label || 'a treat')}</div>${bar(coins / goal, 'accent')}</div></a>`;
}

function gentle(st, day) {
  const g = gentleLine(st, day);
  if (!g) return '';
  return g.tone === 'good'
    ? `<div class="note note--good">${icon('heart')}<div>You've spent <b>${money(g.amount)} less</b> than this time last paycheck.</div></div>`
    : `<div class="note">${icon('info')}<div>${money(g.amount)} more than this time last paycheck. Just so you know, no stress.</div></div>`;
}

function wrapUp(st, day, r) {
  const led = ledgerFor(st, r.period.start);
  if (led.wrapDone || st.meta.sampleData) return '';
  const installed = st.meta.installedAt || day;
  if (daysBetween(installed, r.period.start) < 1) return '';
  const prev = previousLeftover(st, day);
  if (!prev.leftover) return '';
  return `<section class="card wrap"><div class="wrap__emoji">🎉</div><div class="grow"><div class="card__title">Last paycheck you had ${money(prev.leftover)} left</div><p class="small muted">What should it do?</p>
    <div class="cluster" style="margin-top:var(--s2)"><button class="btn btn--primary btn--sm" data-act="wrap" data-do="carry" data-amt="${prev.leftover}">Carry it over</button><a class="btn btn--soft btn--sm" href="#/goals">Move to a pot</a><button class="btn btn--quiet btn--sm" data-act="wrap" data-do="let">Let it go</button></div></div></section>`;
}

function gettingStarted(st) {
  if (st.meta.sampleData || st.meta.gettingStartedDone) return '';
  const items = [
    ['Add your bills', st.bills.length > 0, 'plan/bills'],
    ['Log your first spend', st.tx.length > 0, null],
    ['Make a savings pot', st.pots.length > 0, 'goals'],
    ['Make your first backup', !!st.meta.lastBackupAt, 'more/settings']
  ];
  const done = items.filter((i) => i[1]).length;
  if (done === items.length) return '';
  return `<section class="card"><div class="card__head"><div class="card__title">Getting started</div><span class="chip chip--primary">${done} of ${items.length}</span></div>
    ${bar(done / items.length, 'good')}
    <div class="list" style="margin-top:var(--s2)">${items.map(([t, ok, to]) => `<${to ? `a href="#/${to}"` : 'button data-act="quick-log"'} class="row row--link${ok ? ' is-done' : ''}"><div class="check" aria-hidden="true" ${ok ? 'aria-pressed="true"' : ''} style="${ok ? 'background:var(--good);border-color:var(--good);color:var(--surface)' : ''}">${icon('check')}</div><div class="row__main"><div class="row__title">${t}</div></div>${icon('next', { size: 20 })}</${to ? 'a' : 'button'}>`).join('')}</div></section>`;
}

function catchUp(day) {
  if (!S.awayDays || S.awayDays < 3 || S.catchUpSeen) return '';
  return `<section class="card catchup"><div class="grow"><div class="card__title">Welcome back 👋</div><p class="small muted">You were away ${S.awayDays} days. No need to fix everything. Want a 2-minute catch-up?</p>
    <div class="cluster" style="margin-top:var(--s2)"><button class="btn btn--primary btn--sm" data-act="catchup">Catch me up</button><button class="btn btn--quiet btn--sm" data-act="catchup-skip">Start fresh from today</button></div></div></section>`;
}

function sampleBanner(st) {
  if (!st.meta.sampleData || S.shots) return '';
  return `<div class="note">${icon('info')}<div class="grow">You're looking at sample data. <button class="link-btn" data-act="start-fresh">Start fresh with mine</button></div></div>`;
}

function backupNudge(st, day) {
  if (st.meta.sampleData) return '';
  const last = st.meta.lastBackupAt;
  if (!st.tx.length && !st.bills.length) return '';
  if (last && daysBetween(last, day) < 14) return '';
  return `<div class="note note--attention">${icon('download')}<div class="grow">${last ? `Last backup ${daysBetween(last, day)} days ago.` : 'No backup yet.'} One tap keeps your data safe. <a href="#/more/settings">Back up now</a></div></div>`;
}

function focusHome(st, day, r) {
  const next = r.billItems.find((b) => !b.paid);
  return `<header class="topbar span-all"><div class="topbar__title"><div class="topbar__hello">Focus mode</div><h1>Just the one number</h1></div><button class="icon-btn" data-act="focus-off" aria-label="Turn off focus mode">${icon('close')}</button></header>
  <div class="col span-all focus">${hero(r, day)}
    <button class="btn btn--primary btn--block" data-act="quick-log">${icon('plus')} Log a spend</button>
    ${next ? `<section class="card"><div class="card__title" style="margin-bottom:var(--s2)">Next bill</div><div class="list">${billRow(next, day)}</div></section>` : ''}
  </div>`;
}

export function render({ st, day, shots }) {
  S.shots = shots;
  const r = safeToSpend(st, day);
  if (st.settings.focusMode) return focusHome(st, day, r);
  const simple = st.settings.simpleMode;
  const tax = taxForMonth(st.adhdTax, day);
  return `
  <header class="topbar span-all">
    <span class="brand__mark brand__mark--lg">${icon('sprout')}</span>
    <div class="topbar__title"><div class="topbar__hello">${longDate(day)}</div><h1>${esc(greeting(st.settings.name))}</h1></div>
    <button class="icon-btn" data-act="focus-on" aria-label="Focus mode: show only the number">${icon('focus')}</button>
    <a class="icon-btn" href="#/more/settings" aria-label="Settings">${icon('settings')}</a>
  </header>
  ${sampleBanner(st) ? `<div class="span-all">${sampleBanner(st)}</div>` : ''}
  <div class="col">
    ${catchUp(day)}
    ${hero(r, day)}
    ${wrapUp(st, day, r)}
    ${gentle(st, day)}
    ${billsCard(st, r, day)}
    ${gettingStarted(st)}
  </div>
  <div class="col">
    ${checkin(st, day)}
    ${simple ? '' : goalsCard(st, day)}
    ${simple ? '' : jarCard(st)}
    ${!simple && tax.total ? `<a class="card tax-mini" href="#/more/tax"><span class="row__icon">🧾</span><div class="grow"><div class="card__title">ADHD tax this month</div><div class="small muted">Mostly ${esc({ 'late-fee': 'late fees', 'forgotten-sub': 'forgotten subscriptions', impulse: 'impulse buys', lost: 'lost things', other: 'other things' }[tax.top] || 'other')}. No shame, just data.</div></div><b class="num attention">${money(tax.total)}</b></a>` : ''}
    ${backupNudge(st, day)}
    ${simple ? `<button class="btn btn--quiet btn--block" data-act="simple-off">${icon('sparkle')} Show everything (goals, jar, insights)</button>` : ''}
  </div>`;
}

export const actions = {
  ...sharedActions,
  'focus-on': async () => { await setSettings({ focusMode: true }); refresh(); },
  'focus-off': async () => { await setSettings({ focusMode: false }); refresh(); },
  'simple-off': async () => { await setSettings({ simpleMode: false }); refresh(); toast('Everything is showing. You can switch back in Settings.'); },
  'wrap': async (el) => {
    const r = safeToSpend(S.state, today());
    const led = { start: r.period.start, ...ledgerFor(S.state, r.period.start), wrapDone: true };
    if (el.dataset.do === 'carry') led.rolloverIn = (led.rolloverIn || 0) + Number(el.dataset.amt);
    await put('periods', led);
    refresh();
    toast(el.dataset.do === 'carry' ? 'Carried over. Your number just grew.' : 'Let go. Fresh start.');
  },
  'catchup': () => {
    S.catchUpSeen = true;
    openSheet(`<h2>Quick catch-up</h2><p class="muted">Three small things. Skip any of them.</p>
      <div class="stack-sm">
        <a class="choice" href="#/plan/bills" data-act="close-sheet-go" data-to="plan/bills"><span class="choice__emoji">🧾</span><span class="grow"><b>Tick off bills you paid</b><span class="small muted">Just the ones you remember</span></span>${icon('next')}</a>
        <button class="choice" data-act="close-and-log"><span class="choice__emoji">✍️</span><span class="grow"><b>Log one big spend</b><span class="small muted">Close enough is good enough</span></span>${icon('next')}</button>
        <button class="choice" data-act="catchup-skip"><span class="choice__emoji">🌅</span><span class="grow"><b>Start fresh from today</b><span class="small muted">The past days stay as they are</span></span>${icon('next')}</button>
      </div>`, { label: 'Catch-up' });
  },
  'catchup-skip': () => { S.catchUpSeen = true; closeSheet(); refresh(); toast('Fresh start from today. Welcome back.'); },
  'close-sheet-go': (el) => { closeSheet(true); go(el.dataset.to); },
  'close-and-log': () => { closeSheet(true); setTimeout(() => document.querySelector('.fab')?.click(), 50); },
  'start-fresh': async () => {
    if (!confirm('Remove the sample data and set up your own? This cannot be undone.')) return;
    const st = emptyState();
    st.meta = { installedAt: today() };
    await replaceState(st);
    go('onboarding');
  }
};
