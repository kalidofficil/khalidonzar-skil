// Settings: look and comfort, money and pay rhythm, Home, reminders (.ics), backup and restore, clear all.
import { S, setKV, setSettings, replaceState, emptyState } from '../core/store.js';
import { refresh, today, go, bus } from '../core/bus.js';
import { toBackup, fromBackup } from '../core/migrations.js';
import { RHYTHMS, nextPayday } from '../engine/payPeriods.js';
import { parts, addDays } from '../engine/dates.js';
import { icon, esc, money, topbar, field, moneyField, toggleRow, dateLabel } from '../ui/kit.js';
import { openSheet, closeSheet, toast } from '../ui/overlay.js';
import { readMoney } from './shared.js';
import { download } from './spend.js';
import { APP_NAME, EDITION, VERSION } from '../config.js';

export const title = 'Settings';
export const tab = 'more';
const THEMES = [['sage', 'Sage Linen'], ['peach', 'Peach Sorbet'], ['lavender', 'Lavender Haze'], ['midnight', 'Midnight Calm']];
const RLABEL = { weekly: 'Every week', biweekly: 'Every 2 weeks', semimonthly: 'Twice a month', monthly: 'Once a month', irregular: 'It changes' };
const CUR = ['USD', 'CAD', 'GBP', 'EUR', 'AUD', 'NZD', 'AED', 'SAR', 'MAD', 'ZAR', 'INR', 'MXN', 'CHF', 'SEK', 'NOK', 'DKK', 'PLN', 'SGD', 'JPY', 'BRL'];

const sw = (key, label, sub, on) => `<label class="spread toggle-row"><span><b>${label}</b>${sub ? `<br><span class="small muted">${sub}</span>` : ''}</span><span class="toggle"><input type="checkbox" data-change="set-bool" data-k="${key}" ${on ? 'checked' : ''}><span></span></span></label>`;

export function render({ st, day }) {
  const s = st.settings;
  const pay = st.pay || {};
  const last = st.meta.lastBackupAt;
  return `${topbar('Settings', { back: 'more', sub: 'Make it yours' })}
  <section class="card stack-sm"><div class="card__title">Look</div>
    <div class="theme-swatches">${THEMES.map(([id, n]) => `<button class="swatch" data-act="set-theme" data-v="${id}" aria-pressed="${s.theme === id}" data-theme="${id}" data-mode="${document.documentElement.dataset.mode}"><span class="swatch__dots"><i style="background:var(--primary)"></i><i style="background:var(--accent)"></i><i style="background:var(--hero-a)"></i></span><b class="small">${n}</b></button>`).join('')}</div>
    <div class="seg" role="group" aria-label="Light or dark">${[['light', 'Light', 'sun'], ['dark', 'Dark', 'moon'], ['auto', 'Auto', 'focus']].map(([v, l, i]) => `<button data-act="set-mode" data-v="${v}" aria-pressed="${s.mode === v}">${icon(i, { size: 16 })} ${l}</button>`).join('')}</div>
    ${sw('easyRead', 'Easy-read font', 'Wider letters, easier to tell apart', s.easyRead)}
    <div class="field"><span class="label">Text size</span><div class="seg" role="group">${[['m', 'Normal'], ['l', 'Large'], ['xl', 'Larger']].map(([v, l]) => `<button data-act="set-size" data-v="${v}" aria-pressed="${(s.textSize || 'm') === v}">${l}</button>`).join('')}</div></div>
    ${sw('lowStim', 'Low-stim mode', 'Flat colours, no glow, no motion', s.lowStim)}
    ${sw('reduceMotion', 'Reduce motion', 'No animations or vibration', s.reduceMotion)}
  </section>
  <section class="card stack-sm"><div class="card__title">Home</div>
    ${sw('simpleMode', 'Simple mode', 'Only the number, bills and check-in on Home', s.simpleMode)}
    ${sw('focusMode', 'Focus mode', 'Just the one number. Turn off from Home too.', s.focusMode)}
    ${field('Your first name (optional)', `<input class="input" value="${esc(s.name || '')}" maxlength="20" data-change="set-name" placeholder="For the greeting">`)}
  </section>
  <section class="card stack-sm"><div class="card__title">Money</div>
    <button class="row row--link" data-act="set-pay"><div class="row__icon">💸</div><div class="row__main"><div class="row__title">Pay rhythm</div><div class="row__sub">${RLABEL[pay.rhythm] || 'Not set'}${pay.usualAmount ? ' · ' + money(pay.usualAmount) : ''}${pay.rhythm && pay.rhythm !== 'irregular' ? ' · next ' + dateLabel(nextPayday(pay, addDays(day, -1))) : ''}</div></div>${icon('next', { size: 18 })}</button>
    ${field('Currency', `<select class="input" data-change="set-currency">${CUR.map((c) => `<option ${c === s.currency ? 'selected' : ''}>${c}</option>`).join('')}</select>`)}
    ${field('Week starts on', `<select class="input" data-change="set-week"><option value="0" ${!s.weekStart ? 'selected' : ''}>Sunday</option><option value="1" ${s.weekStart === 1 ? 'selected' : ''}>Monday</option></select>`)}
  </section>
  <section class="card stack-sm"><div class="card__title">Bill reminders</div>
    <p class="small muted">Add your bills to your phone's calendar, with a reminder the day before. Works with Apple, Google and Outlook calendars. Nothing is sent anywhere.</p>
    <button class="btn btn--soft" data-act="ics">${icon('bell')} Download calendar reminders</button>
  </section>
  <section class="card stack-sm" id="backup"><div class="card__title">Backup</div>
    <p class="small muted">Your data lives only on this device. A backup file keeps it safe and moves it to a new phone or laptop. ${last ? `Last backup: ${dateLabel(last)}.` : 'No backup yet.'}</p>
    <div class="grid2"><button class="btn btn--primary" data-act="backup">${icon('download')} Back up</button><label class="btn btn--ghost">${icon('upload')} Restore<input type="file" accept=".json,application/json" class="sr-only" data-change="restore"></label></div>
    <p class="xs muted">Restore also opens backups from the first Money Planner app.</p>
  </section>
  <section class="card stack-sm"><div class="card__title">Start over</div>
    <button class="btn btn--danger-soft" data-act="clear-all">${icon('trash')} Clear all data on this device</button></section>
  <p class="small muted" style="text-align:center">${esc(APP_NAME)} · ${EDITION === 'full' ? 'Full' : EDITION === 'lite' ? 'Lite' : 'Demo'}${VERSION === 'dev' ? '' : ` · v${esc(VERSION.split('-')[0])}`}<br>No account, no tracking, no ads. Made with care for busy brains.</p>`;
}

function icsFile() {
  const st = S.state;
  const esc2 = (s) => String(s).replace(/[,;\\]/g, (c) => '\\' + c);
  const freq = { weekly: 'FREQ=WEEKLY', biweekly: 'FREQ=WEEKLY;INTERVAL=2', monthly: 'FREQ=MONTHLY', quarterly: 'FREQ=MONTHLY;INTERVAL=3', yearly: 'FREQ=YEARLY' };
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', `PRODID:-//${APP_NAME}//Bills//EN`, 'CALSCALE:GREGORIAN', `X-WR-CALNAME:${APP_NAME} bills`];
  for (const b of st.bills.filter((x) => x.active !== false && x.subVerdict !== 'cancel')) {
    const d = (b.anchorDate || today()).replace(/-/g, '');
    const next = addDays(b.anchorDate || today(), 1).replace(/-/g, '');
    lines.push('BEGIN:VEVENT', `UID:${b.id}@quietwins-money`, `DTSTAMP:${today().replace(/-/g, '')}T090000Z`, `DTSTART;VALUE=DATE:${d}`, `DTEND;VALUE=DATE:${next}`,
      `SUMMARY:${esc2(`${b.emoji || ''} ${b.name} due · ${money(b.amount)}`.trim())}`,
      ...(freq[b.repeat] ? [`RRULE:${freq[b.repeat]}`] : []),
      'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${esc2(b.name)} is due tomorrow`, 'TRIGGER:-PT15H', 'END:VALARM', 'END:VEVENT');
  }
  lines.push('END:VCALENDAR');
  return lines.join('\r\n');
}

function paySheet() {
  const p = S.state.pay || {};
  return `<h2>Pay rhythm</h2><form class="stack-sm" data-form="set-pay">
    ${field('How often', `<select class="input" name="rhythm">${RHYTHMS.map((r) => `<option value="${r}" ${r === p.rhythm ? 'selected' : ''}>${RLABEL[r]}</option>`).join('')}</select>`)}
    ${field('A real payday (past or next)', `<input class="input" type="date" name="anchor" value="${esc(p.anchorDate || today())}">`, 'For twice a month, pick the days below.')}
    <div class="grid2">${field('Twice a month: day 1', `<input class="input" type="number" min="1" max="31" name="s1" value="${(p.semiDays || [1, 15])[0]}">`)}${field('Day 2', `<input class="input" type="number" min="1" max="31" name="s2" value="${(p.semiDays || [1, 15])[1]}">`)}</div>
    ${moneyField('usual', 'Usual paycheck (after tax)', p.usualAmount || null)}
    ${field('Payday on a weekend moves to', `<select class="input" name="weekend"><option value="before" ${p.weekendRule !== 'after' && p.weekendRule !== 'none' ? 'selected' : ''}>The Friday before</option><option value="after" ${p.weekendRule === 'after' ? 'selected' : ''}>The Monday after</option><option value="none" ${p.weekendRule === 'none' ? 'selected' : ''}>It doesn't move</option></select>`)}
    <button class="btn btn--primary btn--block">${icon('check')} Save</button></form>`;
}

export const actions = {
  'set-theme': async (el) => { await setSettings({ theme: el.dataset.v }); bus.applyTheme(); refresh(); },
  'set-mode': async (el) => { await setSettings({ mode: el.dataset.v }); bus.applyTheme(); refresh(); },
  'set-size': async (el) => { await setSettings({ textSize: el.dataset.v }); bus.applyTheme(); refresh(); },
  'set-pay': () => openSheet(paySheet(), { label: 'Pay rhythm' }),
  'ics': () => { download(`quietwins-bills-${today()}.ics`, icsFile(), 'text/calendar'); toast('Open the file to add your bills to your calendar'); },
  'backup': async () => {
    download(`quietwins-money-backup-${today()}.json`, JSON.stringify(toBackup(S.state)), 'application/json');
    await setKV('meta', { ...S.state.meta, lastBackupAt: today() });
    refresh(); toast('Backup saved. Keep it somewhere safe, like your cloud drive.');
  },
  'clear-all': async () => {
    if (!confirm('Delete everything in this app on this device? Make a backup first if you might want it back.')) return;
    const st = emptyState();
    st.meta = { installedAt: today() };
    await replaceState(st);
    bus.applyTheme(); go('onboarding');
  }
};

export const forms = {
  'set-pay': async (d) => {
    const pay = { rhythm: d.rhythm, anchorDate: d.anchor, usualAmount: readMoney(d.usual) || 0, weekendRule: d.weekend };
    if (d.rhythm === 'semimonthly') pay.semiDays = [Number(d.s1) || 1, Number(d.s2) || 15].sort((a, b) => a - b);
    if (d.rhythm === 'monthly') pay.monthlyDay = parts(d.anchor).d;
    if (d.rhythm === 'irregular') pay.nextExpected = d.anchor > today() ? d.anchor : addDays(today(), 7);
    await setKV('pay', pay);
    closeSheet(); refresh(); toast('Pay rhythm saved. Your number is updated.');
  }
};

export const changes = {
  'set-bool': async (el) => { await setSettings({ [el.dataset.k]: el.checked }); bus.applyTheme(); refresh(); },
  'set-name': async (el) => { await setSettings({ name: el.value.trim().slice(0, 20) }); toast('Saved'); },
  'set-currency': async (el) => { await setSettings({ currency: el.value }); refresh(); toast(`Showing ${el.value}. Amounts are not converted.`); },
  'set-week': async (el) => { await setSettings({ weekStart: Number(el.value) }); refresh(); },
  'restore': async (el) => {
    const file = el.files && el.files[0];
    if (!file) return;
    try {
      const st = fromBackup(JSON.parse(await file.text()));
      if (!confirm('Replace what is in the app now with this backup?')) return;
      const base = emptyState();
      await replaceState({ ...base, ...st, meta: { ...base.meta, ...(st.meta || {}), onboarded: st.pay ? true : !!(st.meta && st.meta.onboarded) }, settings: { ...base.settings, ...(st.settings || {}) } });
      bus.applyTheme(); go(S.state.meta.onboarded ? 'home' : 'onboarding');
      toast('Backup restored');
    } catch { toast('That file is not a backup from this app'); }
  }
};
