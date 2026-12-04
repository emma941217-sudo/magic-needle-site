import type { Lang } from './config';

export type Messages = Record<string, unknown>;
/** Messages for one language, keyed by namespace, e.g. { common: {...}, home: {...} } */
export type Dict = Record<string, Messages>;

function pick(obj: unknown, path: string[]): unknown {
  let cur: unknown = obj;
  for (const k of path) {
    if (cur == null || typeof cur !== 'object') return undefined;
    cur = (cur as Record<string, unknown>)[k];
  }
  return cur;
}

export interface Translator {
  /** Look up "namespace.path.to.key". Falls back to English, then to the key itself. */
  <T = string>(key: string): T;
  lang: Lang;
}

/** Pure and synchronous, so it works in server and client components. */
export function createT(lang: Lang, dict: Dict, fallback: Dict): Translator {
  const fn = (<T = string>(key: string): T => {
    const path = key.split('.');
    const v = pick(dict, path) ?? pick(fallback, path);
    return (v === undefined ? key : v) as T;
  }) as Translator;
  fn.lang = lang;
  return fn;
}

/** {en, zh, es} content objects (products, courses, articles…). */
export type Loc<T = string> = { en: T; zh: T; es: T };
export function loc<T>(o: Loc<T>, lang: Lang): T {
  return o[lang] ?? o.en;
}

export function fmt(str: string, vars: Record<string, string | number>): string {
  return str.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? `{${k}}`));
}

/** Keep only some "namespace.path" keys of a dictionary so client components do not receive whole namespaces. */
export function pickKeys(dict: Dict, keys: string[]): Dict {
  const out: Dict = {};
  for (const key of keys) {
    const path = key.split('.');
    const value = pick(dict, path);
    if (value === undefined) continue;
    let cur: Record<string, unknown> = out;
    path.slice(0, -1).forEach((k) => { cur = (cur[k] ??= {}) as Record<string, unknown>; });
    cur[path[path.length - 1]] = value;
  }
  return out;
}
