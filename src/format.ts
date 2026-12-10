const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

/** Unicode isolates keep "$1,234.56" left-to-right inside Arabic (RTL) sentences. */
const LRI = '⁦';
const PDI = '⁩';

/** Formats USD; `sign` ('+' / '-') is kept inside the isolate so it stays next to the number. */
export const money = (n: number, sign = '', dropZeroCents = false) => {
  let s = usd.format(n);
  if (dropZeroCents) s = s.replace(/\.00$/, '');
  return `${LRI}${sign}${s}${PDI}`;
};

/** Splits $12,458.67 into ["$12,458", ".67"] for the two-tone balance. */
export const splitMoney = (n: number): [string, string] => {
  const s = usd.format(n);
  const i = s.lastIndexOf('.');
  return i === -1 ? [s, ''] : [s.slice(0, i), s.slice(i)];
};

// Arabic text, Latin digits, Gregorian calendar — the usual choice for Gulf banking apps.
const AR = 'ar-SA-u-nu-latn-ca-gregory';

export const shortDate = (iso: string) =>
  new Date(iso).toLocaleDateString(AR, { day: 'numeric', month: 'short', year: 'numeric' });

export const timeOfDay = (iso: string) => new Date(iso).toLocaleTimeString(AR, { hour: 'numeric', minute: '2-digit' });

export const groupDay = (iso: string, now = new Date()) => {
  const d = new Date(iso);
  const startOf = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const diff = Math.round((startOf(now) - startOf(d)) / 86_400_000);
  if (diff === 0) return 'اليوم';
  if (diff === 1) return 'أمس';
  return d.toLocaleDateString(AR, { day: 'numeric', month: 'long' });
};

export const greeting = (now = new Date()) => (now.getHours() < 12 ? 'صباح الخير' : 'مساء الخير');

export const firstName = (full?: string) => full?.trim().split(/\s+/)[0] || '';

export const maskedLast4 = (num: string) => `${LRI}*${num.slice(-4)}${PDI}`;

export const groupCardNumber = (num: string) => num.replace(/(\d{4})(?=\d)/g, '$1 ');

export const uid = () => Math.random().toString(36).slice(2, 10);

export async function hashPassword(pw: string) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(pw));
  return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, '0')).join('');
}
