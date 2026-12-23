'use client';
import { useState } from 'react';
import type { useT } from '@/i18n/use-t';
import { sendJson } from '@/lib/api-client';
import type { VisitNote } from '@/lib/schemas';
import { changes, MAX_TRANSCRIPT, TEXT_KEYS, type Draft, type NoteKey } from '@/lib/scribe/dictation';
import { Icon } from '@/components/ui/Icon';
import type { Speech } from './useSpeech';

/** Recognition language. Accent matters: Mandarin speakers from Taiwan are understood better with zh-TW. */
export const SPOKEN = { 'zh-CN': '中文（普通话）', 'zh-TW': '中文（台湾）', 'en-US': 'English', 'es-US': 'Español' } as const;
export type Spoken = keyof typeof SPOKEN;
const ORDER: NoteKey[] = [...TEXT_KEYS, 'followUpDays'];

/** Speak or type, let the server sort it into fields, then choose what goes into the note. Nothing reaches the note without a click. */
export function Dictation({ t, visitId, note, text, setText, speech, spoken, setSpoken, onApply }: {
  t: ReturnType<typeof useT>; visitId: string; note: VisitNote; text: string; setText: (update: (s: string) => string) => void;
  speech: Speech; spoken: Spoken; setSpoken: (s: Spoken) => void; onApply: (patch: Partial<VisitNote>) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ code: string; error: boolean } | null>(null);
  const [draft, setDraft] = useState<{ fields: Draft; source: string } | null>(null);
  const [off, setOff] = useState<NoteKey[]>([]);
  const listening = speech.target === 'all';
  // One line per pause, so a field name after a pause is recognised.
  const join = (s: string, said: string) => `${s}${s && !s.endsWith('\n') ? '\n' : ''}${said}`.slice(0, MAX_TRANSCRIPT);
  const listen = () => { setMsg(null); speech.start('all', spoken, (said) => setText((s) => join(s, said))); };

  async function sort() {
    setBusy(true); setMsg(null); setDraft(null);
    const r = await sendJson<{ draft: Draft; source: string }>('POST', `/api/phi/visits/${visitId}/dictation`, { transcript: text });
    setBusy(false);
    if (!r.ok) { setMsg({ code: r.error === 'slow_down' || r.error === 'daily_limit' ? 'busy' : 'failed', error: true }); return; }
    setOff([]);
    if (Object.keys(changes(note, r.data.draft)).length) setDraft({ fields: r.data.draft, source: r.data.source });
    else setMsg({ code: 'nothing', error: false });
  }

  const next = draft ? changes(note, draft.fields) : {};
  const rows = ORDER.filter((k) => next[k] !== undefined);
  const chosen = rows.filter((k) => !off.includes(k));
  function apply() {
    onApply(Object.fromEntries(chosen.map((k) => [k, next[k]])));
    setDraft(null); setText(() => ''); setMsg({ code: 'applied', error: false });
  }

  return (
    <section className="sd-dict" aria-labelledby="sd-dict-h">
      <h3 id="sd-dict-h">{t('staff.dict.title')}</h3>
      <p className="form-note">{t('staff.dict.help')}</p>
      <div className="sd-actions">
        {speech.supported && (
          <button type="button" className={`btn btn-sm ${listening ? 'btn-primary sd-live' : 'btn-quiet'}`} aria-pressed={listening} disabled={busy} onClick={listening ? speech.stop : listen}>
            <Icon name="mic" />{t(listening ? 'staff.dict.stop' : 'staff.dict.start')}
          </button>
        )}
        <label className="sd-lang"><span>{t('staff.dict.lang')}</span>
          <select value={spoken} disabled={!!speech.target} onChange={(e) => setSpoken(e.target.value as Spoken)}>{(Object.keys(SPOKEN) as Spoken[]).map((l) => <option key={l} value={l}>{SPOKEN[l]}</option>)}</select>
        </label>
      </div>
      {!speech.supported && <p className="form-note">{t('staff.dict.noSpeech')}</p>}
      <div className="field">
        <label htmlFor="sd-said">{t('staff.dict.said')}</label>
        <textarea id="sd-said" maxLength={MAX_TRANSCRIPT} readOnly={listening} value={listening && speech.interim ? join(text, speech.interim) : text} placeholder={t('staff.dict.example')} onChange={(e) => { const v = e.target.value; setText(() => v); }} />
      </div>
      <button type="button" className="btn btn-primary btn-sm" disabled={busy || !!speech.target || text.trim().length < 2} onClick={sort}>{t(busy ? 'staff.dict.sorting' : 'staff.dict.sort')}</button>
      <p className={`status${msg?.error ? ' err' : ''}`} role="status">{msg ? t(`staff.dict.msg.${msg.code}`) : listening ? t(speech.hearing ? 'staff.dict.hearing' : 'staff.dict.listening') : ''}</p>

      {draft && rows.length > 0 && (
        <div className="sd-draft">
          <h4>{t('staff.dict.check')}</h4>
          <p className="form-note">{t(draft.source === 'ai' ? 'staff.dict.byAi' : 'staff.dict.byNames')}</p>
          <ul>
            {rows.map((k) => (
              <li key={k}>
                <label className="choice">
                  <input type="checkbox" checked={!off.includes(k)} onChange={(e) => setOff(e.target.checked ? off.filter((x) => x !== k) : [...off, k])} />
                  <span><strong>{t(k === 'followUpDays' ? 'staff.f.followUp' : `staff.f.${k}`)}</strong><span className="sd-new">{k === 'followUpDays' ? t<string>('staff.inDays').replace('{n}', String(next[k])) : next[k]}</span></span>
                </label>
              </li>
            ))}
          </ul>
          <div className="sd-actions">
            <button type="button" className="btn btn-primary btn-sm" disabled={!chosen.length} onClick={apply}>{t('staff.dict.apply')}</button>
            <button type="button" className="btn btn-quiet btn-sm" onClick={() => setDraft(null)}>{t('staff.dict.discard')}</button>
          </div>
        </div>
      )}
    </section>
  );
}
