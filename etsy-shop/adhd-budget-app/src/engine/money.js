// Money helpers. Every amount in the app is an integer number of cents.

/** Parse what a person typed ("12.5", "$1,234.56", "1.234,56", "-3") into integer cents. Returns null if it is not a number. */
export function toCents(input) {
  if (typeof input === 'number') {
    if (!Number.isFinite(input)) return null;
    return Math.round(Number((input * 100).toFixed(4)));
  }
  if (typeof input !== 'string') return null;
  let s = input.trim();
  if (!s) return null;
  const neg = /^\(.*\)$/.test(s) || /^-|-$|^[^\d]*-/.test(s);
  s = s.replace(/[^\d.,]/g, '');
  if (!s || !/\d/.test(s)) return null;
  const lastDot = s.lastIndexOf('.'), lastComma = s.lastIndexOf(',');
  let dec = -1;
  if (lastDot >= 0 && lastComma >= 0) dec = Math.max(lastDot, lastComma);   // "1,234.56" or "1.234,56"
  else if (lastDot >= 0 || lastComma >= 0) {
    const i = Math.max(lastDot, lastComma), sep = s[i];
    const count = s.split(sep).length - 1, after = s.length - i - 1, before = s.slice(0, i);
    // One separator: "12.5", "12,50", "0.125" are decimals; "1,234" and "1.234.567" are thousands.
    if (count === 1 && (after !== 3 || /^0*$/.test(before))) dec = i;
  }
  let whole = s, frac = '';
  if (dec >= 0) { whole = s.slice(0, dec); frac = s.slice(dec + 1); }
  whole = whole.replace(/[.,]/g, '') || '0';
  frac = frac.replace(/[.,]/g, '');
  const third = frac.length > 2 ? Number(frac[2]) : 0;
  frac = (frac + '00').slice(0, 2);
  let cents = Number(whole) * 100 + Number(frac);
  if (third >= 5) cents += 1;
  if (!Number.isSafeInteger(cents)) return null;
  return neg ? -cents : cents;
}

const fmtCache = new Map();
function formatter(currency, locale, digits) {
  const key = `${currency}|${locale}|${digits}`;
  if (!fmtCache.has(key)) {
    fmtCache.set(key, new Intl.NumberFormat(locale, { style: 'currency', currency, minimumFractionDigits: digits, maximumFractionDigits: digits }));
  }
  return fmtCache.get(key);
}

/** Format cents as money. opts.whole drops the cents when they are .00; opts.sign adds + for positive amounts. */
export function fmt(cents, currency = 'USD', locale = 'en-US', opts = {}) {
  const c = Math.round(cents || 0);
  const whole = opts.whole && c % 100 === 0;
  const out = formatter(currency, locale, whole ? 0 : 2).format(c / 100);
  return opts.sign && c > 0 ? '+' + out : out;
}

/** The currency symbol for a currency in a locale (for the keypad). */
export function currencySymbol(currency = 'USD', locale = 'en-US') {
  const part = formatter(currency, locale, 0).formatToParts(0).find((p) => p.type === 'currency');
  return part ? part.value : currency;
}

export const sum = (list, pick = (x) => x) => list.reduce((t, x) => t + (pick(x) || 0), 0);

/** Split cents into n parts that add up exactly (the first parts get the extra cents). */
export function splitEven(total, n) {
  if (n <= 0) return [];
  const base = Math.trunc(total / n), rest = total - base * n;
  return Array.from({ length: n }, (_, i) => base + (i < Math.abs(rest) ? Math.sign(rest) : 0));
}

/** Divide cents and round up to the next cent (used for "per paycheck" so a goal is never missed by a cent). */
export const divCeil = (cents, n) => (n <= 0 ? cents : Math.ceil(cents / n));
/** Divide cents and round down (used for "per day" so the shown total never exceeds the real one). */
export const divFloor = (cents, n) => (n <= 0 ? cents : Math.floor(cents / n));

/** Round half to even, for interest in cents. */
export function roundHalfEven(x) {
  const f = Math.floor(x), d = x - f;
  if (Math.abs(d - 0.5) < 1e-9) return f % 2 === 0 ? f : f + 1;
  return Math.round(x);
}
