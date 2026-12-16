export const LANGS = ['en', 'zh', 'es'] as const;
export type Lang = (typeof LANGS)[number];
export const DEFAULT_LANG: Lang = 'en';
export const LANG_LABEL: Record<Lang, string> = { en: 'EN', zh: '中文', es: 'ES' };
export const HTML_LANG: Record<Lang, string> = { en: 'en', zh: 'zh-Hans', es: 'es' };
export const LOCALE: Record<Lang, string> = { en: 'en-US', zh: 'zh-CN', es: 'es-US' };
export const LANG_COOKIE = 'mn-lang';

export function isLang(v: string): v is Lang {
  return (LANGS as readonly string[]).includes(v);
}

/** Content namespaces. Each maps to src/i18n/messages/<lang>/<ns>.json */
export const NAMESPACES = ['common', 'home', 'about', 'docsPage', 'svc', 'ins', 'contact', 'book', 'buy', 'camp', 'shop', 'learn', 'assistant', 'staff'] as const;
export type Namespace = (typeof NAMESPACES)[number];
