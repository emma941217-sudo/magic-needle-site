import { LOCALE, type Lang } from '@/i18n/config';
import { SITE } from '@/config/site';

export const money = (n: number) => '$' + n.toLocaleString('en-US');
export const moneyCents = (c: number) => '$' + (c % 100 === 0 ? (c / 100).toLocaleString('en-US') : (c / 100).toFixed(2));

/** Dates are 'YYYY-MM-DD' strings (clinic local time). Formatting uses UTC so the day never shifts. */
export function fmtDate(ymd: string, lang: Lang, opts: Intl.DateTimeFormatOptions): string {
  const [y, m, d] = ymd.split('-').map(Number);
  return new Intl.DateTimeFormat(LOCALE[lang], { timeZone: 'UTC', ...opts }).format(new Date(Date.UTC(y, m - 1, d)));
}
export function fmtTime(min: number, lang: Lang): string {
  return new Intl.DateTimeFormat(LOCALE[lang], { timeZone: 'UTC', hour: 'numeric', minute: '2-digit' }).format(new Date(Date.UTC(2026, 0, 1, Math.floor(min / 60), min % 60)));
}
export function fmtDateTime(ts: number, lang: Lang): string {
  return new Intl.DateTimeFormat(LOCALE[lang], { timeZone: SITE.timeZone, dateStyle: 'medium', timeStyle: 'short' }).format(new Date(ts));
}

export function refCode(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
}

/** Build a localized path: href('zh', '/shop', { goal: 'sleep' }) -> '/zh/shop?goal=sleep' */
export function href(lang: Lang, path: string, query?: Record<string, string | number | undefined | null>): string {
  const p = path === '/' ? '' : path;
  let q = '';
  if (query) {
    const sp = new URLSearchParams();
    for (const [k, v] of Object.entries(query)) if (v !== undefined && v !== null && v !== '') sp.set(k, String(v));
    const s = sp.toString();
    if (s) q = `?${s}`;
  }
  return `/${lang}${p}${q}`;
}
