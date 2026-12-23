'use client';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BOOKING } from '@/config/site';
import type { Lang } from '@/i18n/config';
import { loc, type Dict } from '@/i18n/translate';
import { useT } from '@/i18n/use-t';
import type { Addon, Service } from '@/content/types';
import { fmtDate, fmtDateTime, fmtTime, href, money } from '@/lib/format';
import { postJson } from '@/lib/api-client';
import {
  addDays, addMonths, assignDoctor, cellBusyForAll, diffDays, dow, firstOfMonth, freeDoctors, laNow, mondayOf, openStarts,
  type BusyMap, type DoctorKey,
} from '@/lib/scheduling/slots';
import { Icon } from '@/components/ui/Icon';

type Pick = 'eason' | 'maggie' | 'any';
type View = 'day' | 'week' | 'month';
interface Sel { ymd: string; s: number; doc: DoctorKey }
interface Form { name: string; phone: string; email: string; concern: string; lang: Lang; pay: 'card' | 'zelle' | 'insurance' | 'ppo'; policy: boolean; sms: boolean }
interface Done { ref: string; doc: DoctorKey; ymd: string; s: number; dur: number; service: string; price: number; pay: Form['pay']; holdUntil: number | null }

interface Props {
  lang: Lang; dict: Dict; fallback: Dict; services: Service[]; standalone: Service[]; addons: Addon[];
  /** true only when at least one payer contract is in force. Nobody is today, so the "insurance" payment choice stays hidden. */
  hasContractedPayer: boolean;
}

const OPEN = BOOKING.open, CLOSE = BOOKING.close, BREAK_S = BOOKING.breakStart, BREAK_E = BOOKING.breakEnd;
const emailOk = (v: string) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v);

export function BookingEngine({ lang, dict, fallback, services, standalone, addons, hasContractedPayer }: Props) {
  const t = useT(lang, dict, fallback);
  const query = useSearchParams();
  const rootRef = useRef<HTMLDivElement>(null);
  const all = useMemo(() => [...services, ...standalone], [services, standalone]);

  // Presets from links such as /book?doctor=eason or /book?service=moxa
  const preset = useMemo(() => {
    const d = query.get('doctor'), s = query.get('service');
    return { doctor: (d === 'eason' || d === 'maggie' || d === 'any' ? d : null) as Pick | null, service: all.find((x) => x.id === s)?.id ?? null };
  }, [query, all]);

  const [step, setStep] = useState(preset.service ? 3 : preset.doctor ? 2 : 1);
  const [doctor, setDoctor] = useState<Pick>(preset.doctor ?? 'any');
  const [serviceId, setServiceId] = useState(preset.service ?? 'initial');
  const [picked, setPicked] = useState<Record<string, number>>({});
  const [view, setView] = useState<View | null>(null);
  const [anchor, setAnchor] = useState<string | null>(null);
  const [sel, setSel] = useState<Sel | null>(null);
  const [done, setDone] = useState<Done | null>(null);
  const [errors, setErrors] = useState(false);
  const [apiError, setApiError] = useState('');
  const [form, setForm] = useState<Form>({ name: '', phone: '', email: '', concern: '', lang, pay: 'card', policy: false, sms: false });
  const [busy, setBusy] = useState<BusyMap | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [narrow, setNarrow] = useState(false);

  const service = all.find((s) => s.id === serviceId)!;
  const addonsAllowed = service.min >= 45;
  const addonList = addonsAllowed ? picked : {};
  const dur = service.min + addons.reduce((m, a) => m + (addonList[a.id] ? a.min : 0), 0);
  const price = service.price + addons.reduce((p, a) => p + (addonList[a.id] ? a.price * addonList[a.id] : 0), 0);
  const doctors = useMemo<readonly DoctorKey[]>(() => (doctor === 'any' ? BOOKING.practitioners : [doctor]), [doctor]);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 899px)');
    const on = () => setNarrow(mq.matches);
    on(); mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);

  // One fetch covers the whole booking horizon. A real provider should accept ranges and be cached (docs/BACKEND_CONTRACT.md).
  const load = useCallback(async () => {
    setLoadError(false);
    const now = laNow();
    try {
      const res = await fetch(`/api/availability?from=${now.ymd}&to=${addDays(now.ymd, BOOKING.horizonDays + 7)}&doctors=eason,maggie`);
      const json = await res.json();
      if (!json.ok) throw new Error('bad');
      setBusy(json.busy as BusyMap);
    } catch { setLoadError(true); }
  }, []);
  useEffect(() => { void load(); }, [load]);

  const map = busy ?? {};
  const effView: View = (view ?? (narrow ? 'day' : 'week')) === 'week' && narrow ? 'day' : view ?? (narrow ? 'day' : 'week');
  const starts = useCallback((ymd: string) => openStarts(map, doctors, ymd, dur), [map, doctors, dur]);

  // First time we reach the calendar, jump to the first day with openings.
  useEffect(() => {
    if (step !== 3 || anchor || !busy) return;
    const now = laNow();
    for (let i = 0; i < 21; i++) { const d = addDays(now.ymd, i); if (starts(d).length) { setAnchor(d); return; } }
    setAnchor(now.ymd);
  }, [step, anchor, busy, starts]);

  const goStep = (n: number) => {
    setStep(n); setErrors(false);
    requestAnimationFrame(() => { const h = rootRef.current?.querySelector<HTMLElement>('#bk-h'); h?.focus({ preventScroll: true }); window.scrollTo({ top: Math.max(0, (rootRef.current?.getBoundingClientRect().top ?? 0) + window.scrollY - 96) }); });
  };
  const clearSel = () => setSel(null);
  const docName = (k: string) => t<string>(`book.s1.${k}.n`);

  /* ---------- summary ---------- */
  const summary = (
    <div className="sum">
      <h2>{t('book.sum.title')}</h2>
      <dl>
        <div><dt>{t('book.sum.who')}</dt><dd>{sel ? docName(sel.doc) : docName(doctor)}</dd></div>
        <div><dt>{t('book.sum.what')}</dt><dd>{loc(service.name, lang)}</dd></div>
        {addons.some((a) => addonList[a.id]) && <div><dt>{t('book.sum.add')}</dt><dd>{addons.filter((a) => addonList[a.id]).map((a) => <span key={a.id}>{loc(a.name, lang)}{a.perArea && addonList[a.id] > 1 ? ` × ${addonList[a.id]}` : ''}<br /></span>)}</dd></div>}
        <div><dt>{t('book.sum.when')}</dt><dd>{sel ? `${fmtDate(sel.ymd, lang, { weekday: 'short', month: 'short', day: 'numeric' })}, ${fmtTime(sel.s, lang)}` : t('book.sum.none')}</dd></div>
        <div><dt>{t('book.sum.length')}</dt><dd>{dur} {t('book.sum.min')}</dd></div>
        <div className="tot"><dt>{t('book.sum.total')}</dt><dd>{money(price)}</dd></div>
      </dl>
    </div>
  );

  const nav = (nextOk: boolean, label: string, onNext: () => void) => (
    <div className="bk-nav">
      {step > 1 ? <button type="button" className="btn btn-quiet" onClick={() => goStep(step - 1)}>{t('book.s4.back')}</button> : <span />}
      <button type="button" className="btn btn-primary" disabled={!nextOk} onClick={onNext}>{label}</button>
    </div>
  );

  /* ---------- steps ---------- */
  const step1 = (
    <>
      <h2 id="bk-h" tabIndex={-1}>{t('book.s1.title')}</h2>
      <div className="opts">
        {(['eason', 'maggie', 'any'] as Pick[]).map((k) => (
          <label key={k} className={`opt${doctor === k ? ' on' : ''}`}>
            <input type="radio" name="doc" value={k} checked={doctor === k} onChange={() => { setDoctor(k); clearSel(); }} />
            <span className="opt-body"><strong>{t(`book.s1.${k}.n`)}</strong><span>{t(`book.s1.${k}.d`)}</span></span>
          </label>
        ))}
      </div>
      {nav(true, t('book.s4.next'), () => goStep(2))}
    </>
  );

  const row = (s: Service) => (
    <label key={s.id} className={`opt compact${serviceId === s.id ? ' on' : ''}`}>
      <input type="radio" name="svc" value={s.id} checked={serviceId === s.id} onChange={() => { setServiceId(s.id); clearSel(); }} />
      <span className="opt-body"><strong>{loc(s.name, lang)}</strong><span>{s.min} {t('book.sum.min')}</span></span><span className="opt-price">{money(s.price)}</span>
    </label>
  );
  const step2 = (
    <>
      <h2 id="bk-h" tabIndex={-1}>{t('book.s2.title')}</h2><p className="form-note">{t('book.s2.newOk')}</p>
      <h3 className="grp">{t('book.s2.main')}</h3><div className="opts">{services.map(row)}</div>
      <h3 className="grp">{t('book.s2.short')}</h3><div className="opts">{standalone.map(row)}</div>
      {addonsAllowed ? (
        <>
          <h3 className="grp">{t('book.s2.addons')}</h3>
          <div className="opts">
            {addons.map((a) => {
              const q = picked[a.id] ?? 0, on = q > 0;
              return (
                <label key={a.id} className={`opt compact${on ? ' on' : ''}`}>
                  <input type="checkbox" checked={on} onChange={(e) => { setPicked((p) => { const n = { ...p }; if (e.target.checked) n[a.id] = 1; else delete n[a.id]; return n; }); clearSel(); }} />
                  <span className="opt-body"><strong>{loc(a.name, lang)}</strong><span>{[a.min ? `+${a.min} ${t('book.sum.min')}` : '', a.perArea ? t('svc.perArea') : ''].filter(Boolean).join(', ')}</span></span>
                  {a.perArea && on && (
                    <select className="qty" aria-label={t('book.s2.areas')} value={q} onChange={(e) => setPicked((p) => ({ ...p, [a.id]: Number(e.target.value) }))}>{[1, 2, 3, 4].map((n) => <option key={n}>{n}</option>)}</select>
                  )}
                  <span className="opt-price">+{money(a.price)}</span>
                </label>
              );
            })}
          </div>
        </>
      ) : <p className="form-note">{t('book.s2.addonsHint')}</p>}
      {nav(true, t('book.s4.next'), () => goStep(3))}
    </>
  );

  /* ----- calendar ----- */
  const now = laNow();
  const a = anchor ?? now.ymd;
  const pickSlot = (ymd: string, s: number) => { const doc = assignDoctor(map, doctors, ymd, s, dur); if (doc) setSel({ ymd, s, doc }); };
  const shift = (dir: number) => {
    const next = effView === 'day' ? addDays(a, dir) : effView === 'week' ? addDays(a, 7 * dir) : addMonths(firstOfMonth(a), dir);
    const floor = effView === 'month' ? firstOfMonth(now.ymd) : effView === 'week' ? mondayOf(now.ymd) : now.ymd;
    const cmp = effView === 'month' ? firstOfMonth(next) : effView === 'week' ? mondayOf(next) : next;
    if (cmp < floor || diffDays(now.ymd, next) > BOOKING.horizonDays + 7) return;
    setAnchor(next);
  };
  const period = effView === 'day' ? fmtDate(a, lang, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })
    : effView === 'month' ? fmtDate(a, lang, { month: 'long', year: 'numeric' })
    : `${fmtDate(mondayOf(a), lang, { month: 'short', day: 'numeric' })} – ${fmtDate(addDays(mondayOf(a), 6), lang, { month: 'short', day: 'numeric', year: 'numeric' })}`;

  const dayStrip = (
    <div className="daystrip">
      {[0, 1, 2, 3, 4, 5, 6].map((i) => {
        const d = addDays(mondayOf(a), i), n = starts(d).length;
        return (
          <button key={d} type="button" className={`daychip${n ? '' : ' none'}`} aria-pressed={d === a} disabled={!n} onClick={() => setAnchor(d)}>
            <span>{fmtDate(d, lang, { weekday: 'short' })}</span><b>{fmtDate(d, lang, { day: 'numeric' })}</b><i aria-hidden="true" />
          </button>
        );
      })}
    </div>
  );
  const chips = (list: number[]) => (
    <div className="chips">{list.map((m) => { const on = sel?.ymd === a && sel.s === m; return <button key={m} type="button" className={`chip${on ? ' on' : ''}`} aria-pressed={on} onClick={() => pickSlot(a, m)}>{fmtTime(m, lang)}</button>; })}</div>
  );
  const dayView = () => {
    const list = starts(a), am = list.filter((m) => m < BREAK_S), pm = list.filter((m) => m >= BREAK_E);
    if (!list.length) return <>{dayStrip}<p className="empty-note">{t('book.s3.none')}</p></>;
    return <>{dayStrip}{am.length > 0 && <><h3 className="grp">{t('book.s3.morning')}</h3>{chips(am)}</>}{pm.length > 0 && <><h3 className="grp">{t('book.s3.afternoon')}</h3>{chips(pm)}</>}</>;
  };
  const weekGrid = () => {
    const days = [0, 1, 2, 3, 4, 5, 6].map((i) => addDays(mondayOf(a), i));
    const rows: React.ReactNode[] = [];
    for (let m = OPEN; m < CLOSE; m += 15) {
      const hr = m % 60 === 0 ? ' hr' : '';
      rows.push(<div key={`t${m}`} className={`wk-t${hr}`}>{m % 60 === 0 ? fmtTime(m, lang) : ''}</div>);
      for (const d of days) {
        const k = `${d}-${m}`;
        if (sel && sel.ymd === d && m >= sel.s && m < sel.s + dur) { rows.push(<div key={k} className={`wk-c sel${hr}`}>{m === sel.s && <span>{fmtTime(m, lang)}</span>}</div>); continue; }
        if (m >= BREAK_S && m < BREAK_E) { rows.push(<div key={k} className={`wk-c brk${hr}`}>{m === BREAK_S && <span>{t('book.s3.rest')}</span>}</div>); continue; }
        if (d < now.ymd || diffDays(now.ymd, d) > BOOKING.horizonDays) { rows.push(<div key={k} className={`wk-c na${hr}`} />); continue; }
        if (cellBusyForAll(map, doctors, d, m)) { rows.push(<div key={k} className={`wk-c busy${hr}`} />); continue; }
        if (freeDoctors(map, doctors, d, m, dur).length) {
          const label = `${fmtDate(d, lang, { weekday: 'long', month: 'long', day: 'numeric' })}, ${fmtTime(m, lang)}`;
          rows.push(<button key={k} type="button" className={`wk-c free${hr}`} aria-label={label} title={fmtTime(m, lang)} onClick={() => pickSlot(d, m)} />); continue;
        }
        rows.push(<div key={k} className={`wk-c na${hr}`} />);
      }
    }
    return (
      <div className="wk"><div className="wk-grid"><div className="wk-h" />
        {days.map((d) => <div key={d} className={`wk-h${d === now.ymd ? ' today' : ''}`}><span>{fmtDate(d, lang, { weekday: 'short' })}</span><b>{fmtDate(d, lang, { day: 'numeric' })}</b></div>)}
        {rows}
      </div></div>
    );
  };
  const monthView = () => {
    const first = firstOfMonth(a), lead = (dow(first) + 6) % 7, dim = diffDays(first, addMonths(first, 1));
    return (
      <div className="month">
        {[0, 1, 2, 3, 4, 5, 6].map((i) => <div key={i} className="mh">{fmtDate(addDays('2026-01-05', i), lang, { weekday: 'short' })}</div>)}
        {Array.from({ length: lead }, (_, i) => <div key={`l${i}`} />)}
        {Array.from({ length: dim }, (_, i) => {
          const d = addDays(first, i), past = d < now.ymd || diffDays(now.ymd, d) > BOOKING.horizonDays, n = past ? 0 : starts(d).length;
          return (
            <button key={d} type="button" className={`mday${n ? '' : ' none'}${d === a ? ' cur' : ''}`} disabled={!n} onClick={() => { setAnchor(d); setView('day'); }}>
              <b>{i + 1}</b><span>{past ? '' : n ? t('book.s3.legend') : t('book.s3.full')}</span>
            </button>
          );
        })}
      </div>
    );
  };

  const step3 = (
    <>
      <h2 id="bk-h" tabIndex={-1}>{t('book.s3.title')}</h2>
      <p className="form-note">{t('book.s3.your')} <strong>{dur} {t('book.sum.min')}</strong>. {t('book.s3.tz')}</p>
      <div className="cal-bar">
        <div className="cal-nav">
          <button type="button" className="icon-btn" aria-label={t('book.s3.prev')} onClick={() => shift(-1)}><Icon name="chev" className="rot-l" /></button>
          <strong className="cal-title">{period}</strong>
          <button type="button" className="icon-btn" aria-label={t('book.s3.next')} onClick={() => shift(1)}><Icon name="chev" className="rot-r" /></button>
        </div>
        <div className="cal-right">
          <button type="button" className="btn btn-quiet btn-sm" onClick={() => setAnchor(now.ymd)}>{t('book.s3.today')}</button>
          <div className="seg" role="group">
            {(['day', 'week', 'month'] as View[]).map((k) => <button key={k} type="button" className={k === 'week' ? 'only-wide' : undefined} aria-pressed={k === effView} onClick={() => setView(k)}>{t(`book.s3.${k}`)}</button>)}
          </div>
        </div>
      </div>
      {loadError ? (
        <p className="empty-note">{t('book.s3.loadError')} <button type="button" className="link-btn" onClick={() => void load()}>{t('book.s3.retry')}</button></p>
      ) : !busy || !anchor ? <p className="empty-note" role="status">{t('book.s3.loading')}</p> : effView === 'week' ? weekGrid() : effView === 'month' ? monthView() : dayView()}
      {sel ? (
        <p className="picked" role="status"><Icon name="check" /><span>{fmtDate(sel.ymd, lang, { weekday: 'long', month: 'long', day: 'numeric' })}, {fmtTime(sel.s, lang)}{doctor === 'any' ? `. ${t('book.s3.anyNote')} ${docName(sel.doc)}` : ''}</span></p>
      ) : <p className="form-note" role="status">{t('book.s3.pick')}</p>}
      {nav(!!sel, t('book.s4.next'), () => goStep(4))}
    </>
  );

  /* ----- details + confirm ----- */
  const okName = form.name.trim().length > 1, okPhone = form.phone.replace(/\D/g, '').length >= 7, okEmail = emailOk(form.email);
  const bad = (ok: boolean) => (errors && !ok ? { 'aria-invalid': true as const } : {});
  const set = <K extends keyof Form>(k: K, v: Form[K]) => setForm((f) => ({ ...f, [k]: v }));

  async function confirm() {
    if (!(okName && okPhone && okEmail && form.policy) || !sel) { setErrors(true); return; }
    setErrors(false); setApiError('');
    const res = await postJson<{ reference: string; doctor: DoctorKey; holdUntil: number | null }>('/api/phi/appointments', {
      doctor, serviceId, addons: addonList, date: sel.ymd, startMinute: sel.s, durationMinutes: dur,
      customer: { name: form.name.trim(), phone: form.phone, email: form.email, concern: form.concern, lang: form.lang, sms: form.sms },
      payment: form.pay, cancellationPolicyAccepted: true,
    });
    if (!res.ok) {
      if (res.error === 'slot_taken') { setApiError(t('book.s4.taken')); setSel(null); await load(); setStep(3); } else setApiError(res.message);
      return;
    }
    setDone({ ref: res.data.reference, doc: res.data.doctor, ymd: sel.ymd, s: sel.s, dur, service: serviceId, price, pay: form.pay, holdUntil: res.data.holdUntil });
    void load();
    requestAnimationFrame(() => rootRef.current?.querySelector<HTMLElement>('#bk-h')?.focus());
  }

  const payOpt = (k: Form['pay'], label: string, help: string) => (
    <label className={`opt${form.pay === k ? ' on' : ''}`}>
      <input type="radio" name="pay" value={k} checked={form.pay === k} onChange={() => set('pay', k)} />
      <span className="opt-body"><strong>{label}</strong><span>{help}</span></span>
    </label>
  );
  const step4 = (
    <>
      <h2 id="bk-h" tabIndex={-1}>{t('book.s4.title')}</h2>
      <div className="form-grid">
        <div className="field span-2"><label htmlFor="b-name">{t('book.s4.name')}</label><input id="b-name" type="text" autoComplete="name" value={form.name} onChange={(e) => set('name', e.target.value)} {...bad(okName)} /></div>
        <div className="field"><label htmlFor="b-phone">{t('book.s4.phone')}</label><input id="b-phone" type="tel" autoComplete="tel" value={form.phone} onChange={(e) => set('phone', e.target.value)} {...bad(okPhone)} /></div>
        <div className="field"><label htmlFor="b-email">{t('book.s4.email')}</label><input id="b-email" type="email" autoComplete="email" value={form.email} onChange={(e) => set('email', e.target.value)} {...bad(okEmail)} /></div>
        <div className="field span-2"><label htmlFor="b-lang">{t('book.s4.lang')}</label>
          <select id="b-lang" value={form.lang} onChange={(e) => set('lang', e.target.value as Lang)}>{(['en', 'zh', 'es'] as Lang[]).map((l) => <option key={l} value={l}>{t(`book.lang.${l}`)}</option>)}</select></div>
        <div className="field span-2"><label htmlFor="b-concern">{t('book.s4.concern')}</label><textarea id="b-concern" value={form.concern} onChange={(e) => set('concern', e.target.value)} /><span className="form-note">{t('book.s4.concernHelp')}</span></div>
      </div>
      <h3 className="grp">{t('book.s4.pay')}</h3>
      <div className="opts">
        {payOpt('card', t('book.s4.card'), t('book.s4.cardHelp'))}
        {payOpt('zelle', t('book.s4.zelle'), t('book.s4.zelleHelp'))}
        {payOpt('insurance', t('book.s4.insReview'), t('book.s4.insReviewHelp'))}
        {hasContractedPayer && payOpt('ppo', t('book.s4.ppo'), t('book.s4.ppoHelp'))}
      </div>
      {(form.pay === 'card' || form.pay === 'insurance') && <div className="cardbox" aria-hidden="true">{t('book.s4.cardBox')}</div>}
      <p className="form-note">{t('book.s4.ins')} <Link className="link" href={href(lang, '/insurance')}>{t('book.s4.insLink')}</Link></p>
      <label className="choice"><input type="checkbox" checked={form.policy} onChange={(e) => set('policy', e.target.checked)} {...bad(form.policy)} /><span>{t('book.s4.policy')}</span></label>
      <label className="choice"><input type="checkbox" checked={form.sms} onChange={(e) => set('sms', e.target.checked)} /><span className="form-note">{t('book.s4.sms')}</span></label>
      {errors && <p className="status err" role="alert">{t('book.s4.required')}</p>}
      {apiError && <p className="status err" role="alert">{apiError}</p>}
      <p className="form-note">{t('book.s4.preview')}</p>
      {nav(true, t('book.s4.confirm'), () => void confirm())}
    </>
  );

  /* ----- confirmation ----- */
  if (done) {
    const sv = all.find((s) => s.id === done.service)!;
    return (
      <div ref={rootRef} id="book-root">
        <div className="done-card wide">
          <Icon name="check" /><h2 id="bk-h" tabIndex={-1}>{t('book.done.title')}</h2><p>{t('book.done.text')}</p>
          <dl className="done-dl">
            <div><dt>{t('book.done.code')}</dt><dd>{done.ref}</dd></div>
            <div><dt>{t('book.sum.who')}</dt><dd>{docName(done.doc)}</dd></div>
            <div><dt>{t('book.sum.what')}</dt><dd>{loc(sv.name, lang)}</dd></div>
            <div><dt>{t('book.sum.when')}</dt><dd>{fmtDate(done.ymd, lang, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}, {fmtTime(done.s, lang)} ({done.dur} {t('book.sum.min')})</dd></div>
            <div><dt>{t('book.sum.total')}</dt><dd>{money(done.price)}</dd></div>
          </dl>
          {done.pay === 'zelle' && done.holdUntil && <div className="hold"><h3>{t('book.done.zelleTitle')}</h3><p>{t('book.done.zelleText')} <strong>{fmtDateTime(done.holdUntil, lang)}</strong>. {t('book.done.zelleMore')}</p></div>}
          {done.pay === 'insurance' && <div className="hold"><h3>{t('book.done.insTitle')}</h3><p>{t('book.done.insText')}</p><Link className="btn btn-primary" href={href(lang, '/insurance', { ref: done.ref })}>{t('book.done.insBtn')}</Link></div>}
          <p className="form-note">{t('book.done.preview')}</p>
          <div className="actions">
            <button type="button" className="btn btn-primary" onClick={() => { setDone(null); setStep(1); setSel(null); setPicked({}); setServiceId('initial'); setDoctor('any'); setAnchor(null); setForm({ name: '', phone: '', email: '', concern: '', lang, pay: 'card', policy: false, sms: false }); }}>{t('book.done.another')}</button>
            <Link className="btn btn-quiet" href={href(lang, '/')}>{t('book.done.home')}</Link>
          </div>
        </div>
      </div>
    );
  }

  const reach = sel ? 4 : 3;
  return (
    <div ref={rootRef} id="book-root">
      <ol className="stepper">
        {t<string[]>('book.steps').map((label, i) => (
          <li key={label}>
            <button type="button" className="step-btn" aria-current={i + 1 === step ? 'step' : undefined} disabled={i + 1 > reach} onClick={() => goStep(i + 1)}>
              <span className="n">{i + 1}</span><span className="t">{label}</span>
            </button>
          </li>
        ))}
      </ol>
      <div className="bk">
        <div className="bk-main">{step === 1 ? step1 : step === 2 ? step2 : step === 3 ? step3 : step4}</div>
        <aside className="bk-aside" aria-label={t('book.sum.title')}>{summary}</aside>
      </div>
    </div>
  );
}
