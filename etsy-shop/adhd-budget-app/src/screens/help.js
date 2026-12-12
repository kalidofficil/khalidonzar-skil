// Help: FAQ and the Add to Home Screen guide with simple drawings.
import { icon, esc, topbar } from '../ui/kit.js';
import { APP_NAME } from '../config.js';

export const title = 'Help';
export const tab = 'more';

const FAQ = [
  ['What is "safe to spend"?', 'It is your money in this paycheck, minus bills, savings and extra debt payments, minus what you already spent. Whatever is left is safe to spend until payday. Tap the number on Home to see the sum.'],
  ['What if it goes below zero?', 'That happens. Home shows how much you are over and offers two easy fixes: move money from a savings pot, or save a little less this paycheck. No red alarms, no guilt.'],
  ['Where is my data?', 'Only on this device, in your browser. There is no account and no server, and nothing is sent anywhere. Make a backup file in Settings now and then.'],
  ['How do I move to a new phone or laptop?', 'Settings → Back up. Send the file to yourself (email, cloud drive), open the app on the new device, then Settings → Restore.'],
  ['Does it connect to my bank?', 'No, on purpose. You log spends in 3 taps, or import your bank\'s CSV file in Spend. Many people find typing it in helps them notice their money.'],
  ['I get paid at different times. Does it work?', 'Yes. Pick "It changes" as your pay rhythm and log money when it lands. Your number grows with each one.'],
  ['What are rollover and Cover it?', 'Rollover carries what is left in a category into the next paycheck. Cover it moves money from a category with room to one that went over.'],
  ['Snowball or avalanche?', 'Snowball pays the smallest debt first for quick wins. Avalanche pays the highest interest first and costs the least. Both work. Pick the one you will stick with.'],
  ['I forgot to open it for a week.', 'No problem. Home offers a 2-minute catch-up, or you can start fresh from today. Nothing is ruined.'],
  ['Can I get reminders?', 'Settings → Bill reminders downloads a calendar file. Open it and your bills appear in your phone calendar with a reminder the day before.']
];

const phone = (steps) => `<svg viewBox="0 0 120 200" class="a2hs__svg" aria-hidden="true"><rect x="6" y="4" width="108" height="192" rx="18" fill="var(--surface)" stroke="var(--border)" stroke-width="3"/><rect x="16" y="22" width="88" height="140" rx="8" fill="var(--surface-2)"/>${steps}</svg>`;
const iosArt = phone('<rect x="16" y="166" width="88" height="20" rx="6" fill="var(--surface-2)"/><path d="M60 170v10M55 175l5-5 5 5" stroke="var(--primary)" stroke-width="2.5" fill="none" stroke-linecap="round"/><rect x="24" y="96" width="72" height="22" rx="6" fill="var(--primary)"/><text x="60" y="111" text-anchor="middle" font-size="8" font-weight="800" fill="var(--primary-contrast)">Add to Home Screen</text>');
const androidArt = phone('<circle cx="96" cy="30" r="2" fill="var(--text)"/><circle cx="96" cy="36" r="2" fill="var(--text)"/><circle cx="96" cy="42" r="2" fill="var(--text)"/><rect x="40" y="50" width="60" height="22" rx="6" fill="var(--primary)"/><text x="70" y="64" text-anchor="middle" font-size="7.5" font-weight="800" fill="var(--primary-contrast)">Install app</text>');

export function render() {
  return `${topbar('Help', { back: 'more', sub: 'Short answers' })}
  <section class="card"><div class="card__title" style="margin-bottom:var(--s3)">Put ${esc(APP_NAME)} on your Home Screen</div>
    <div class="a2hs"><div>${iosArt}<b>iPhone (Safari)</b><ol class="small"><li>Tap the Share button ${icon('upload', { size: 14 })}</li><li>Tap <b>Add to Home Screen</b></li><li>Tap <b>Add</b></li></ol></div>
    <div>${androidArt}<b>Android (Chrome)</b><ol class="small"><li>Tap the ⋮ menu</li><li>Tap <b>Install app</b> or <b>Add to Home screen</b></li><li>Tap <b>Install</b></li></ol></div></div>
    <p class="small muted">On a laptop in Chrome or Edge, click the install icon in the address bar. It then opens like an app and works offline.</p></section>
  <section class="card faq">${FAQ.map(([q, a]) => `<details><summary>${esc(q)}${icon('next', { size: 18 })}</summary><p class="small">${esc(a)}</p></details>`).join('')}</section>
  <p class="small muted" style="text-align:center">This app helps you plan. It is not financial, legal or medical advice.</p>`;
}
