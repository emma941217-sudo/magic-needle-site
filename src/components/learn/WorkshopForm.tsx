'use client';
import type { Lang } from '@/i18n/config';
import { loc, type Dict } from '@/i18n/translate';
import { useT } from '@/i18n/use-t';
import type { Workshop } from '@/content/types';
import { useSubmit } from '@/components/forms/useSubmit';

export function WorkshopForm({ lang, dict, fallback, workshops }: { lang: Lang; dict: Dict; fallback: Dict; workshops: Workshop[] }) {
  const t = useT(lang, dict, fallback);
  const { submit, sending, error, result } = useSubmit('/api/workshops/notify');
  const f = 'learn.ws.form.';
  return (
    <div className="panel" id="ws-panel">
      <h2>{t('learn.ws.notify')}</h2>
      <form onSubmit={async (e) => {
        e.preventDefault();
        const d = new FormData(e.currentTarget);
        await submit({ name: d.get('name'), email: d.get('email'), workshop: d.get('which'), seats: Number(d.get('seats')), lang });
      }}>
        <div className="form-grid">
          <div className="field span-2"><label htmlFor="ws-name">{t(f + 'name')}</label><input id="ws-name" name="name" type="text" required autoComplete="name" /></div>
          <div className="field span-2"><label htmlFor="ws-email">{t(f + 'email')}</label><input id="ws-email" name="email" type="email" required autoComplete="email" /></div>
          <div className="field"><label htmlFor="ws-which">{t(f + 'which')}</label>
            <select id="ws-which" name="which"><option value="any">{t(f + 'any')}</option>{workshops.map((w) => <option key={w.id} value={w.id}>{loc(w.name, lang)}</option>)}</select></div>
          <div className="field"><label htmlFor="ws-seats">{t(f + 'seats')}</label><select id="ws-seats" name="seats">{[1, 2, 3, 4].map((n) => <option key={n}>{n}</option>)}</select></div>
        </div>
        <button className="btn btn-primary" type="submit" disabled={sending}>{t(f + 'go')}</button>
        <p className={`status${error ? ' err' : ''}`} role="status">{error || (result ? t(f + 'ok') : '')}</p>
      </form>
    </div>
  );
}
