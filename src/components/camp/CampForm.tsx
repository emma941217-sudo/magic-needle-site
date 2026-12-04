'use client';
import type { Lang } from '@/i18n/config';
import type { Dict } from '@/i18n/translate';
import { useT } from '@/i18n/use-t';
import { money } from '@/lib/format';
import { Icon } from '@/components/ui/Icon';
import { useSubmit } from '@/components/forms/useSubmit';
import { useState } from 'react';

export function CampForm({ lang, dict, fallback, variant, full, depositUsd }: { lang: Lang; dict: Dict; fallback: Dict; variant: 'culture' | 'wellness'; full: boolean; depositUsd: number | null }) {
  const t = useT(lang, dict, fallback);
  const { submit, sending, error, result, reset } = useSubmit<{ reference: string }>('/api/camp/applications');
  const [payMsg, setPayMsg] = useState('');
  const fm = 'camp.form.';

  if (result) {
    return (
      <div className="panel" id="camp-panel">
        <div className="done-card">
          <Icon name="check" /><h2>{t(fm + 'done')}</h2><p>{t(fm + 'doneText')}</p><p><strong>{t(fm + 'ref')}:</strong> {result.reference}</p>
          {depositUsd && (<><button type="button" className="btn btn-primary" style={{ marginTop: 8 }} onClick={() => setPayMsg(t(fm + 'preview'))}>{t(fm + 'pay')} ({money(depositUsd)})</button><p className="status" role="status">{payMsg}</p></>)}
          <p className="form-note">{t(fm + 'preview')}</p>
          <button type="button" className="btn btn-quiet" onClick={reset}>{t(fm + 'again')}</button>
        </div>
      </div>
    );
  }
  const field = (id: string, label: string, type = 'text', extra: Record<string, unknown> = {}) => (<div className="field"><label htmlFor={id}>{label}</label><input id={id} name={id} type={type} {...extra} /></div>);
  return (
    <div className="panel" id="camp-panel">
      <h2>{full ? t(fm + 'titleFull') : t(fm + 'title')}</h2>
      <form onSubmit={async (e) => {
        e.preventDefault();
        const d = new FormData(e.currentTarget);
        await submit({
          variant: d.get('style'), name: d.get('name'), email: d.get('email'), phone: d.get('phone'), seats: Number(d.get('seats')),
          movementNotes: d.get('move') || undefined, dietNotes: d.get('diet') || undefined,
          emergencyContactName: d.get('ecn'), emergencyContactPhone: d.get('ecp'), consent: d.get('consent') === 'on', lang,
        });
      }}>
        <div className="form-grid">
          <div className="span-2">{field('name', t(fm + 'name'), 'text', { required: true, autoComplete: 'name' })}</div>
          {field('email', t(fm + 'email'), 'email', { required: true, autoComplete: 'email' })}
          {field('phone', t(fm + 'phone'), 'tel', { required: true, autoComplete: 'tel' })}
          <div className="field"><label htmlFor="style">{t(fm + 'style')}</label>
            <select id="style" name="style" defaultValue={variant}><option value="culture">{t('camp.tabs.culture')}</option><option value="wellness">{t('camp.tabs.wellness')}</option><option value="either">{t(fm + 'either')}</option></select></div>
          <div className="field"><label htmlFor="seats">{t(fm + 'seats')}</label><select id="seats" name="seats"><option value="1">{t(fm + 'seatsOne')}</option><option value="2">{t(fm + 'seatsTwo')}</option></select></div>
          <div className="field span-2"><label htmlFor="move">{t(fm + 'move')}</label><textarea id="move" name="move" /><span className="form-note">{t(fm + 'moveHelp')}</span></div>
          <div className="field span-2"><label htmlFor="diet">{t(fm + 'diet')}</label><textarea id="diet" name="diet" /><span className="form-note">{t(fm + 'dietHelp')}</span></div>
          <div className="span-2"><p className="grp" style={{ marginTop: '.4rem' }}>{t(fm + 'ec')}</p></div>
          {field('ecn', t(fm + 'ecName'), 'text', { required: true })}
          {field('ecp', t(fm + 'ecPhone'), 'tel', { required: true })}
          <label className="choice span-2"><input type="checkbox" name="consent" required /><span className="form-note">{t(fm + 'consent')}</span></label>
        </div>
        {error && <p className="status err" role="alert">{error}</p>}
        <button className="btn btn-primary" type="submit" disabled={sending}>{full ? t(fm + 'submitFull') : t(fm + 'submit')}</button>
      </form>
    </div>
  );
}
