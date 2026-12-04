'use client';
import { HTML_LANG, LANGS, type Lang } from '@/i18n/config';
import type { Dict } from '@/i18n/translate';
import { useT } from '@/i18n/use-t';
import { useSubmit } from './useSubmit';

const LANG_NAME = { en: 'English', zh: '中文', es: 'Español' } as const;

export function ContactForm({ lang, dict, fallback }: { lang: Lang; dict: Dict; fallback: Dict }) {
  const t = useT(lang, dict, fallback);
  const { submit, sending, error, result } = useSubmit('/api/contact');
  const f = 'contact.f.';
  return (
    <div className="panel" id="contact-panel">
      <form onSubmit={async (e) => {
        e.preventDefault();
        const d = new FormData(e.currentTarget);
        await submit({ name: d.get('name'), email: d.get('email'), phone: d.get('phone') || undefined, lang: d.get('lang'), message: d.get('msg') });
      }}>
        <div className="form-grid">
          <div className="field span-2"><label htmlFor="c-name">{t(f + 'name')}</label><input id="c-name" name="name" type="text" required autoComplete="name" /></div>
          <div className="field"><label htmlFor="c-email">{t(f + 'email')}</label><input id="c-email" name="email" type="email" required autoComplete="email" /></div>
          <div className="field"><label htmlFor="c-phone">{t(f + 'phone')}</label><input id="c-phone" name="phone" type="tel" autoComplete="tel" /></div>
          <div className="field span-2">
            <label htmlFor="c-lang">{t(f + 'lang')}</label>
            <select id="c-lang" name="lang" defaultValue={lang}>{LANGS.map((l) => <option key={l} value={l} lang={HTML_LANG[l]}>{LANG_NAME[l]}</option>)}</select>
          </div>
          <div className="field span-2"><label htmlFor="c-msg">{t(f + 'msg')}</label><textarea id="c-msg" name="msg" required /></div>
        </div>
        <p className="form-note"><strong>{t(f + 'notice')}</strong></p>
        <button className="btn btn-primary" type="submit" disabled={sending}>{t(f + 'send')}</button>
        <p className={`status${error ? ' err' : ''}`} role="status">{error || (result ? t(f + 'sent') : '')}</p>
      </form>
    </div>
  );
}
