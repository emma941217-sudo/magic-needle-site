'use client';
import { useCallback, useEffect, useState } from 'react';
import type { Lang } from '@/i18n/config';
import { loc, type Dict, type Loc } from '@/i18n/translate';
import { useT } from '@/i18n/use-t';
import { sendJson } from '@/lib/api-client';
import { fmtDate, fmtDateTime, fmtTime } from '@/lib/format';
import type { VisitAction, VisitNote } from '@/lib/schemas';
import { canEdit, missingFields, REQUIRED, type Staff, type Visit } from '@/lib/scribe/visits';
import { addPhrase, MAX } from '@/lib/scribe/dictation';
import { Icon } from '@/components/ui/Icon';
import { Dictation, SPOKEN, type Spoken } from './Dictation';
import { useSpeech } from './useSpeech';

type Step = VisitAction extends infer A ? (A extends VisitAction ? Omit<A, 'version'> : never) : never;
type TextField = Exclude<keyof VisitNote, 'followUpDays'>;

/** Field order follows the visit: what the patient says, what the practitioner finds, what was done, what comes next. */
const FIELDS: { key: TextField; kind: 'area' | 'line'; wide?: boolean }[] = [
  { key: 'complaint', kind: 'line', wide: true }, { key: 'subjective', kind: 'area', wide: true },
  { key: 'tongue', kind: 'line' }, { key: 'pulse', kind: 'line' }, { key: 'objective', kind: 'area', wide: true },
  { key: 'assessment', kind: 'area', wide: true }, { key: 'icd10', kind: 'line' }, { key: 'cpt', kind: 'line' },
  { key: 'treatment', kind: 'area', wide: true }, { key: 'plan', kind: 'area', wide: true },
];
const FOLLOW_UP = [3, 7, 14, 28];
const KNOWN_ERRORS = ['forbidden', 'version_conflict', 'bad_state', 'consent_required', 'incomplete', 'signed_out', 'network'];

/** Scribe desk: today's visits on the left, the note on the right. Rules are enforced by the API; this only hides what would be refused. */
export function VisitDesk({ lang, dict, fallback, services }: { lang: Lang; dict: Dict; fallback: Dict; services: Record<string, Loc> }) {
  const t = useT(lang, dict, fallback);
  const [staff, setStaff] = useState<Staff | null | undefined>(undefined);
  const [day, setDay] = useState<{ date: string; visits: Visit[] }>({ date: '', visits: [] });
  const [openId, setOpenId] = useState('');
  const [dirty, setDirty] = useState(false);
  const [error, setError] = useState('');
  /** Dictated text lives here so saving a draft does not lose it. Tied to one visit: it must never show up under another patient. */
  const [speech, setSpeech] = useState({ id: '', text: '' });
  const [spoken, setSpoken] = useState<Spoken>(lang === 'zh' ? 'zh-CN' : lang === 'es' ? 'es-US' : 'en-US');
  // Remembered on this computer, so staff choose their accent once.
  useEffect(() => { const s = localStorage.getItem('mn-dictation-lang'); if (s && s in SPOKEN) setSpoken(s as Spoken); }, []);
  const chooseSpoken = (s: Spoken) => { setSpoken(s); localStorage.setItem('mn-dictation-lang', s); };
  const say = useCallback((code: string) => setError(t(`staff.err.${KNOWN_ERRORS.includes(code) ? code : 'other'}`)), [t]);

  const load = useCallback(async () => {
    const res = await sendJson<{ date: string; visits: Visit[] }>('GET', '/api/phi/visits');
    if (res.ok) { setDay(res.data); return; }
    if (res.error === 'signed_out') setStaff(null);
    say(res.error);
  }, [say]);

  useEffect(() => {
    void sendJson<{ staff: Staff | null }>('GET', '/api/staff/session').then((r) => setStaff(r.ok ? r.data.staff : null));
  }, []);
  useEffect(() => { if (staff) void load(); }, [staff, load]);
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  const leave = () => !dirty || window.confirm(t('staff.unsaved'));
  const clear = () => { setOpenId(''); setDirty(false); setError(''); setSpeech({ id: '', text: '' }); };

  async function signIn(staffId: string) {
    const r = await sendJson<{ staff: Staff }>('POST', '/api/staff/session', { staffId });
    if (r.ok) { clear(); setStaff(r.data.staff); } else say(r.error);
  }
  async function signOut() {
    if (!leave()) return;
    const r = await sendJson('DELETE', '/api/staff/session');
    if (!r.ok) { say(r.error); return; }
    clear(); setDay({ date: '', visits: [] }); setStaff(null);
  }

  if (staff === undefined) return <p role="status">{t('staff.loading')}</p>;
  if (!staff) {
    return (
      <div className="panel sd-login">
        <h2>{t('staff.who')}</h2><p className="form-note">{t('staff.demoLogin')}</p>
        <div className="sd-actions">
          {(['scribe', 'eason', 'maggie'] as const).map((id) => <button key={id} type="button" className={`btn ${id === 'scribe' ? 'btn-primary' : 'btn-quiet'}`} onClick={() => signIn(id)}>{t(`staff.as.${id}`)}</button>)}
        </div>
        {error && <p className="status err" role="alert">{error}</p>}
      </div>
    );
  }

  const visit = day.visits.find((v) => v.id === openId);
  return (
    <>
      <div className="sd-bar">
        <p><strong>{staff.name}</strong> · {t(`staff.role.${staff.role}`)}{day.date && ` · ${fmtDate(day.date, lang, { weekday: 'long', month: 'long', day: 'numeric' })}`}</p>
        <div className="sd-actions">
          <button type="button" className="btn btn-quiet btn-sm" onClick={() => { if (leave()) { setDirty(false); setError(''); void load(); } }}>{t('staff.refresh')}</button>
          <button type="button" className="btn btn-quiet btn-sm" onClick={signOut}>{t('staff.signOut')}</button>
        </div>
      </div>
      {error && <p className="status err" role="alert">{error}</p>}
      <div className="sd-grid">
        <nav aria-label={t('staff.list')}>
          <ul className="sd-list">
            {day.visits.map((v) => (
              <li key={v.id}>
                <button type="button" className={`sd-item${v.id === openId ? ' on' : ''}`} aria-current={v.id === openId ? 'true' : undefined}
                  onClick={() => { if (v.id !== openId && leave()) { setDirty(false); setError(''); setOpenId(v.id); } }}>
                  <span className="sd-time">{fmtTime(v.startMinute, lang)}</span>
                  <span><strong>{v.patient}</strong><small>{services[v.serviceId] ? loc(services[v.serviceId], lang) : v.serviceId}</small></span>
                  <span className={`sd-status s-${v.status}`}>{t(`staff.status.${v.status}`)}</span>
                </button>
              </li>
            ))}
          </ul>
        </nav>
        {visit
          ? <VisitEditor key={`${visit.id}-${visit.version}`} lang={lang} t={t} staff={staff} visit={visit} setDirty={setDirty} onError={say} spoken={spoken} setSpoken={chooseSpoken}
              said={speech.id === visit.id ? speech.text : ''} setSaid={(update) => setSpeech((s) => ({ id: visit.id, text: update(s.id === visit.id ? s.text : '') }))}
              onDone={(v) => { setDay((d) => ({ ...d, visits: d.visits.map((x) => (x.id === v.id ? v : x)) })); setDirty(false); setError(''); }} />
          : <div className="panel sd-empty"><Icon name="book" /><p>{t('staff.pick')}</p></div>}
      </div>
    </>
  );
}

function VisitEditor({ lang, t, staff, visit, setDirty, said, setSaid, spoken, setSpoken, onDone, onError }: {
  lang: Lang; t: ReturnType<typeof useT>; staff: Staff; visit: Visit; setDirty: (v: boolean) => void; said: string; setSaid: (update: (s: string) => string) => void; spoken: Spoken; setSpoken: (s: Spoken) => void; onDone: (v: Visit) => void; onError: (code: string) => void;
}) {
  const [note, setNote] = useState(visit.note);
  const [consent, setConsent] = useState(false);
  const [attested, setAttested] = useState(false);
  const [remark, setRemark] = useState('');
  const [busy, setBusy] = useState(false);
  const [showMissing, setShowMissing] = useState(false);
  const mic = useSpeech();
  const doctor = staff.role === 'practitioner';
  const editable = canEdit(staff, visit);
  const missing = missingFields(note);
  const hidden = !doctor && visit.scribeConsent === false;

  const change = (patch: Partial<VisitNote>) => { setNote((n) => ({ ...n, ...patch })); setDirty(true); };
  const speakInto = (key: TextField) => mic.start(key, spoken, (said) => { setNote((n) => ({ ...n, [key]: addPhrase(key, n[key], said) })); setDirty(true); });
  async function act(step: Step) {
    if ((step.action === 'submit' || step.action === 'sign') && missing.length) {
      setShowMissing(true); onError('incomplete');
      document.getElementById(`sd-${missing[0]}`)?.focus();
      return;
    }
    setBusy(true);
    const r = await sendJson<{ visit: Visit }>('PATCH', `/api/phi/visits/${visit.id}`, { ...step, version: visit.version });
    setBusy(false);
    if (r.ok) onDone(r.data.visit); else onError(r.error);
  }

  return (
    <section className="panel sd-note" aria-labelledby="sd-h">
      <h2 id="sd-h">{visit.patient}</h2>
      <p className="form-note">{fmtTime(visit.startMinute, lang)}–{fmtTime(visit.startMinute + visit.durationMinutes, lang)} · {t(`staff.as.${visit.doctor}`)} · {t(`staff.status.${visit.status}`)}</p>
      {hidden && <p className="sd-callout">{t('staff.declined')}</p>}
      {visit.returnReason && <p className="sd-callout"><strong>{t('staff.returned')}</strong> {visit.returnReason}</p>}

      {visit.status === 'waiting' && (
        <>
          <p><strong>{t('staff.concern')}</strong><br />{visit.concern}</p>
          <label className="choice"><input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} /><span>{t('staff.consent')}</span></label>
          <p className="form-note">{t(doctor ? 'staff.consentDoctor' : 'staff.consentScribe')}</p>
          <button type="button" className="btn btn-primary" disabled={busy || (!doctor && !consent)} onClick={() => act({ action: 'start', scribeConsent: consent })}>{t(doctor && !consent ? 'staff.startAlone' : 'staff.start')}</button>
        </>
      )}

      {visit.status !== 'waiting' && !hidden && (
        <>
          {editable && <Dictation t={t} speech={mic} spoken={spoken} setSpoken={setSpoken} visitId={visit.id} note={note} text={said} setText={(u) => { setSaid(u); setDirty(true); }} onApply={change} />}
          {editable && mic.error && <p className="status err" role="alert">{t(`staff.dict.msg.${mic.error}`)}</p>}
          <fieldset className="sd-fields form-grid" disabled={busy}>
            <legend className="sr-only">{t('staff.note')}</legend>
            {FIELDS.map(({ key, kind, wide }) => {
              const required = (REQUIRED as readonly string[]).includes(key);
              const on = mic.target === key;
              const common = {
                id: `sd-${key}`, value: on && mic.interim ? addPhrase(key, note[key], mic.interim) : note[key], readOnly: !editable || on, maxLength: MAX[key] ?? 6000,
                'aria-required': required || undefined, 'aria-invalid': (showMissing && required && !note[key].trim()) || undefined,
              };
              return (
                <div key={key} className={`field${wide ? ' span-2' : ''}`}>
                  <div className="sd-label">
                    <label htmlFor={`sd-${key}`}>{t(`staff.f.${key}`)}{required && editable ? ' *' : ''}</label>
                    {editable && mic.supported && (
                      <button type="button" className={`sd-mic${on ? ' on' : ''}`} aria-pressed={on} aria-label={`${t(on ? 'staff.dict.stop' : 'staff.dict.start')}: ${t(`staff.f.${key}`)}`} onClick={() => (on ? mic.stop() : speakInto(key))}>
                        <Icon name="mic" />{on && <span>{t(mic.hearing ? 'staff.dict.hearingShort' : 'staff.dict.stop')}</span>}
                      </button>
                    )}
                  </div>
                  {kind === 'area' ? <textarea {...common} onChange={(e) => change({ [key]: e.target.value })} /> : <input type="text" autoComplete="off" {...common} onChange={(e) => change({ [key]: e.target.value })} />}
                </div>
              );
            })}
            <div className="field">
              <label htmlFor="sd-follow">{t('staff.f.followUp')}</label>
              <select id="sd-follow" disabled={!editable} value={note.followUpDays ?? ''} onChange={(e) => change({ followUpDays: e.target.value ? Number(e.target.value) : null })}>
                <option value="">{t('staff.noFollow')}</option>
                {[...new Set([...FOLLOW_UP, ...(note.followUpDays ? [note.followUpDays] : [])])].sort((a, b) => a - b).map((n) => <option key={n} value={n}>{t('staff.inDays').replace('{n}', String(n))}</option>)}
              </select>
            </div>
          </fieldset>

          {visit.status === 'in_visit' && editable && (
            <div className="sd-actions">
              <button type="button" className="btn btn-quiet" disabled={busy || !!mic.target} onClick={() => act({ action: 'save', note })}>{t('staff.save')}</button>
              <button type="button" className="btn btn-primary" disabled={busy || !!mic.target} onClick={() => act({ action: 'submit', note })}>{t('staff.submit')}</button>
            </div>
          )}
          {visit.status === 'review' && !doctor && <p className="sd-callout">{t('staff.waitingDoctor')}</p>}
          {visit.status === 'review' && doctor && (
            <>
              <label className="choice"><input type="checkbox" checked={attested} onChange={(e) => setAttested(e.target.checked)} /><span>{t('staff.attest')}</span></label>
              <div className="sd-actions">
                <button type="button" className="btn btn-quiet" disabled={busy || !!mic.target} onClick={() => act({ action: 'save', note })}>{t('staff.save')}</button>
                <button type="button" className="btn btn-primary" disabled={busy || !!mic.target || !attested} onClick={() => act({ action: 'sign', note, attested: true })}>{t('staff.sign')}</button>
              </div>
            </>
          )}
          {visit.addenda.length > 0 && <div className="sd-log"><h3>{t('staff.addenda')}</h3><ul>{visit.addenda.map((a) => <li key={a.at}>{a.text}<small>{a.by}, {fmtDateTime(a.at, lang)}</small></li>)}</ul></div>}
          {doctor && (visit.status === 'review' || visit.status === 'signed') && (
            <div className="sd-remark">
              <div className="field"><label htmlFor="sd-remark">{t(visit.status === 'review' ? 'staff.reason' : 'staff.addText')}</label>
                <textarea id="sd-remark" maxLength={2000} value={remark} onChange={(e) => { setRemark(e.target.value); setDirty(true); }} /></div>
              <button type="button" className="btn btn-quiet btn-sm" disabled={busy || remark.trim().length < 2}
                onClick={() => act({ action: visit.status === 'review' ? 'return' : 'addendum', text: remark })}>{t(visit.status === 'review' ? 'staff.return' : 'staff.add')}</button>
            </div>
          )}
          {visit.audit.length > 0 && <details className="sd-log"><summary>{t('staff.history')}</summary><ul>{visit.audit.map((a, i) => <li key={i}>{t(`staff.did.${a.action}`)}<small>{a.by}, {fmtDateTime(a.at, lang)}</small></li>)}</ul></details>}
        </>
      )}
    </section>
  );
}
