'use client';
import { useEffect, useState } from 'react';
import type { Lang } from '@/i18n/config';
import type { Dict } from '@/i18n/translate';
import { useT } from '@/i18n/use-t';
import { Icon } from '@/components/ui/Icon';
import { useSubmit } from './useSubmit';

export function InsuranceForm({ lang, dict, fallback, carriers }: { lang: Lang; dict: Dict; fallback: Dict; carriers: string[] }) {
  const t = useT(lang, dict, fallback);
  const { submit, sending, error, result, reset } = useSubmit<{ reference: string }>('/api/phi/insurance-verifications');
  const f = 'ins.f.';
  // Comes from the booking page as /insurance?ref=MN-XXXXXX so the review can be linked to the appointment.
  const [ref, setRef] = useState<string | undefined>();
  useEffect(() => {
    const r = new URLSearchParams(window.location.search).get('ref');
    if (r && /^MN-[A-Z0-9]{6}$/.test(r)) setRef(r);
  }, []);

  if (result) {
    return (
      <div className="panel" id="ins-panel">
        <div className="done-card">
          <Icon name="check" /><h2>{t('ins.done.title')}</h2><p>{t('ins.done.text')}</p>
          <p><strong>{t('ins.done.ref')}:</strong> {result.reference}</p><p className="form-note">{t('ins.done.preview')}</p>
          <button type="button" className="btn btn-quiet" onClick={reset}>{t('ins.done.again')}</button>
        </div>
      </div>
    );
  }

  const field = (id: string, label: string, type = 'text', extra: Record<string, unknown> = {}) => (
    <div className="field"><label htmlFor={id}>{label}</label><input id={id} name={id} type={type} {...extra} /></div>
  );

  return (
    <div className="panel" id="ins-panel">
      <h2>{t('ins.formTitle')}</h2>
      <form onSubmit={async (e) => {
        e.preventDefault();
        const d = new FormData(e.currentTarget);
        // Card photos are not in this JSON body: upload them to private storage first and send the upload ids (docs/BACKEND_CONTRACT.md).
        await submit({
          firstName: d.get('first'), lastName: d.get('last'), dateOfBirth: d.get('dob'), phone: d.get('phone'), email: d.get('email'),
          carrier: d.get('carrier'), memberId: d.get('member'), groupNumber: d.get('group') || undefined,
          primarySubscriber: d.get('sub'), consent: d.get('consent') === 'on', appointmentRef: ref,
        });
      }}>
        <div className="form-grid">
          {field('first', t(f + 'first'), 'text', { required: true, autoComplete: 'given-name' })}
          {field('last', t(f + 'last'), 'text', { required: true, autoComplete: 'family-name' })}
          {field('dob', t(f + 'dob'), 'date', { required: true, autoComplete: 'bday' })}
          {field('phone', t(f + 'phone'), 'tel', { required: true, autoComplete: 'tel', placeholder: '(909) 000-0000' })}
          <div className="span-2">{field('email', t(f + 'email'), 'email', { required: true, autoComplete: 'email' })}</div>
          <div className="field">
            <label htmlFor="carrier">{t(f + 'carrier')}</label>
            <select id="carrier" name="carrier" required defaultValue="">
              <option value="">{t(f + 'pick')}</option>
              {carriers.map((c) => <option key={c}>{c}</option>)}
              <option>{t(f + 'auto')}</option><option>{t(f + 'other')}</option>
            </select>
          </div>
          {field('member', t(f + 'member'), 'text', { required: true })}
          {field('group', t(f + 'group'))}
          <fieldset className="span-2 choices">
            <legend>{t(f + 'sub')}</legend>
            <label className="choice"><input type="radio" name="sub" value="yes" defaultChecked /><span>{t(f + 'yes')}</span></label>
            <label className="choice"><input type="radio" name="sub" value="no" /><span>{t(f + 'no')}</span></label>
          </fieldset>
          <div className="field"><label htmlFor="card-front">{t(f + 'front')}</label><input id="card-front" type="file" accept="image/*,.pdf" required /><span className="form-note">{t(f + 'accept')}</span></div>
          <div className="field"><label htmlFor="card-back">{t(f + 'back')}</label><input id="card-back" type="file" accept="image/*,.pdf" required /><span className="form-note">{t(f + 'accept')}</span></div>
          <label className="choice span-2"><input type="checkbox" name="consent" required /><span className="form-note">{t(f + 'consent')}</span></label>
        </div>
        <p className="form-note">{t(f + 'privacy')}</p>
        {error && <p className="status err" role="alert">{error}</p>}
        <button className="btn btn-primary" type="submit" disabled={sending}>{t(f + 'submit')}</button>
      </form>
    </div>
  );
}
