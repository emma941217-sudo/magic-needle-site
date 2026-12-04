'use client';
import type { Lang } from '@/i18n/config';
import { loc, type Dict } from '@/i18n/translate';
import { useT } from '@/i18n/use-t';
import type { Tour } from '@/content/types';
import { Icon } from '@/components/ui/Icon';
import { useSubmit } from '@/components/forms/useSubmit';

export function TourForm({ lang, dict, fallback, tours }: { lang: Lang; dict: Dict; fallback: Dict; tours: Tour[] }) {
  const t = useT(lang, dict, fallback);
  const { submit, sending, error, result, reset } = useSubmit<{ reference: string }>('/api/tours/applications');
  const s = 'learn.tr.', f = 'learn.tr.f.';
  if (result) {
    return (
      <div className="panel" id="tour-panel"><div className="done-card">
        <Icon name="check" /><h2>{t(f + 'ok')}</h2><p>{t(f + 'okText')}</p><p><strong>{t(f + 'ref')}:</strong> {result.reference}</p><p className="form-note">{t(f + 'preview')}</p>
        <button type="button" className="btn btn-quiet" onClick={reset}>{t(f + 'again')}</button>
      </div></div>
    );
  }
  return (
    <div className="panel" id="tour-panel">
      <h2>{t(s + 'apply')}</h2>
      <form onSubmit={async (e) => {
        e.preventDefault();
        const d = new FormData(e.currentTarget);
        await submit({ name: d.get('name'), email: d.get('email'), phone: d.get('phone'), tour: d.get('which'), travelers: Number(d.get('ppl')), season: d.get('season') || undefined, consent: d.get('consent') === 'on', lang });
      }}>
        <div className="form-grid">
          <div className="field span-2"><label htmlFor="tour-name">{t(f + 'name')}</label><input id="tour-name" name="name" type="text" required autoComplete="name" /></div>
          <div className="field"><label htmlFor="tour-email">{t(f + 'email')}</label><input id="tour-email" name="email" type="email" required autoComplete="email" /></div>
          <div className="field"><label htmlFor="tour-phone">{t(f + 'phone')}</label><input id="tour-phone" name="phone" type="tel" required autoComplete="tel" /></div>
          <div className="field"><label htmlFor="tour-which">{t(f + 'which')}</label><select id="tour-which" name="which">{tours.map((x) => <option key={x.id} value={x.id}>{loc(x.name, lang)}</option>)}</select></div>
          <div className="field"><label htmlFor="tour-ppl">{t(f + 'ppl')}</label><select id="tour-ppl" name="ppl">{[1, 2, 3, 4].map((n) => <option key={n}>{n}</option>)}</select></div>
          <div className="field span-2"><label htmlFor="tour-season">{t(f + 'season')}</label><input id="tour-season" name="season" type="text" /><span className="form-note">{t(f + 'seasonHelp')}</span></div>
          <label className="choice span-2"><input type="checkbox" name="consent" required /><span className="form-note">{t(f + 'consent')}</span></label>
        </div>
        {error && <p className="status err" role="alert">{error}</p>}
        <button className="btn btn-primary" type="submit" disabled={sending}>{t(f + 'go')}</button>
      </form>
    </div>
  );
}
