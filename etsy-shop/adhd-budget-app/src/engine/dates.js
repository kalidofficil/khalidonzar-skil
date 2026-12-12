// Calendar dates as local "YYYY-MM-DD" strings. Day arithmetic uses a day number,
// so there are no time zone or daylight-saving off-by-one bugs.

const pad = (n) => String(n).padStart(2, '0');

/** Today in the device's own time zone. */
export function today(now = new Date()) {
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

export function parts(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return { y, m, d };
}

export const iso = (y, m, d) => `${y}-${pad(m)}-${pad(d)}`;
export const isIso = (s) => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s);

export function daysInMonth(y, m) {
  return new Date(Date.UTC(y, m, 0)).getUTCDate();
}

/** Days since 1970-01-01 for a calendar date (pure calendar maths, no time zone). */
export function dayNum(s) {
  const { y, m, d } = parts(s);
  return Math.round(Date.UTC(y, m - 1, d) / 86400000);
}

export function fromDayNum(n) {
  const dt = new Date(n * 86400000);
  return iso(dt.getUTCFullYear(), dt.getUTCMonth() + 1, dt.getUTCDate());
}

export const addDays = (s, n) => fromDayNum(dayNum(s) + n);
export const daysBetween = (a, b) => dayNum(b) - dayNum(a);
/** 0 = Sunday ... 6 = Saturday. */
export const weekday = (s) => ((dayNum(s) % 7) + 11) % 7;
export const isWeekend = (s) => weekday(s) === 0 || weekday(s) === 6;
export const cmp = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
export const minDate = (a, b) => (a <= b ? a : b);
export const maxDate = (a, b) => (a >= b ? a : b);

/** The date with day `day` in month y-m, clamped to the month's last day (31 in February = 28 or 29). */
export function clampDay(y, m, day) {
  return iso(y, m, Math.min(day, daysInMonth(y, m)));
}

/** Add months, keeping the wanted day when the month allows (Jan 31 + 1 month = Feb 28/29). */
export function addMonths(s, n, wantDay) {
  const { y, m, d } = parts(s);
  const total = (y * 12 + (m - 1)) + n;
  const ny = Math.floor(total / 12), nm = (total % 12) + 1;
  return clampDay(ny, nm, wantDay || d);
}

export const monthKey = (s) => s.slice(0, 7);
export const startOfMonth = (s) => s.slice(0, 8) + '01';
export function endOfMonth(s) {
  const { y, m } = parts(s);
  return iso(y, m, daysInMonth(y, m));
}

/** Start of the week holding s. weekStart: 0 = Sunday, 1 = Monday. */
export function startOfWeek(s, weekStart = 0) {
  return addDays(s, -((weekday(s) - weekStart + 7) % 7));
}

/** Whole months between two dates, rounded down (for "months to go"). */
export function monthsBetween(a, b) {
  const pa = parts(a), pb = parts(b);
  let n = (pb.y - pa.y) * 12 + (pb.m - pa.m);
  if (pb.d < pa.d) n -= 1;
  return n;
}

/** Shift a weekend date to Friday ('before') or Monday ('after'). */
export function shiftWeekend(s, rule) {
  if (!rule || rule === 'none' || !isWeekend(s)) return s;
  const wd = weekday(s);
  if (rule === 'before') return addDays(s, wd === 6 ? -1 : -2);
  return addDays(s, wd === 6 ? 2 : 1);
}
