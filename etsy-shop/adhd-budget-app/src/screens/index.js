// Route table and main navigation.
import * as onboarding from './onboarding.js';
import * as home from './home.js';
import * as quicklog from './quicklog.js';
import * as plan from './plan.js';
import * as bills from './bills.js';
import * as subs from './subs.js';
import * as spend from './spend.js';
import * as categories from './categories.js';
import * as park from './park.js';
import * as goals from './goals.js';
import * as debt from './debt.js';
import * as more from './more.js';
import * as insights from './insights.js';
import * as tax from './tax.js';
import * as jar from './jar.js';
import * as moneydate from './moneydate.js';
import * as settings from './settings.js';
import * as help from './help.js';

export const SCREENS = {
  onboarding, home, plan, 'plan/bills': bills, 'plan/subs': subs,
  spend, 'spend/categories': categories, 'spend/park': park,
  goals, 'goals/debt': debt,
  more, 'more/insights': insights, 'more/tax': tax, 'more/jar': jar, 'more/date': moneydate, 'more/settings': settings, 'more/help': help,
  _actions: quicklog
};

export const NAV = [
  { id: 'home', label: 'Home', icon: 'home' },
  { id: 'plan', label: 'Plan', icon: 'plan' },
  { id: 'spend', label: 'Spend', icon: 'spend' },
  { id: 'goals', label: 'Goals', icon: 'goals' },
  { id: 'more', label: 'More', icon: 'more' }
];

export function resolve(hash, st) {
  const path = (hash || '').replace(/^#\/?/, '').split('?')[0].replace(/\/$/, '');
  const [a, b, ...rest] = path.split('/');
  const onboarded = st.meta && st.meta.onboarded;
  if (!onboarded && a !== 'onboarding') return { redirect: 'onboarding' };
  if (onboarded && a === 'onboarding' && !b) return { redirect: 'home' };
  let name = b && SCREENS[`${a}/${b}`] ? `${a}/${b}` : a;
  if (!SCREENS[name] || name === '_actions') return { redirect: 'home' };
  const params = name.includes('/') ? rest : [b, ...rest].filter(Boolean);
  return { name, params, key: path };
}
