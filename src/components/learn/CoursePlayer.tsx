'use client';
import { useState } from 'react';
import type { Lang } from '@/i18n/config';
import { loc, type Dict } from '@/i18n/translate';
import { useT } from '@/i18n/use-t';
import type { Course } from '@/content/types';
import { money } from '@/lib/format';
import { Icon } from '@/components/ui/Icon';
import { useLearn } from '@/stores/learn';
import { useUi } from '@/stores/ui';
import { SecurePlayer, type PlayerLabels } from './SecurePlayer';

const lessonLabel = (lang: Lang, i: number) => (lang === 'zh' ? `第 ${i + 1} 课` : `${lang === 'es' ? 'Lección' : 'Lesson'} ${i + 1}`);

/**
 * Lesson list + player frame. Lesson 1 is free without signing in; the rest unlock with the course.
 * The server decides what plays (/api/video/session); `owned` here only picks which screen to show first.
 * PLACEHOLDERS to replace: `owned` / `done` (server-side entitlements and progress).
 */
export function CoursePlayer({ lang, dict, fallback, course }: { lang: Lang; dict: Dict; fallback: Dict; course: Course }) {
  const t = useT(lang, dict, fallback);
  const s = 'learn.crs.';
  const [i, setI] = useState(0);
  const [name, setName] = useState('');
  const owned = useLearn((st) => st.owned.includes('all') || st.owned.includes(course.id));
  const done = useLearn((st) => st.done[course.id]) ?? [];
  const toggleDone = useLearn((st) => st.toggleDone);
  const openBuy = useUi((st) => st.openBuy);
  const ep = course.eps[i];
  const open = i === 0 || owned;
  const complete = owned && done.length >= course.eps.length;
  const play = <span className="vplay big" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M9 6.5v11l9-5.5z" fill="currentColor" /></svg></span>;

  const lockedFrame = (
    <div className={`vframe locked tint-${course.tint}`}>
      <span className="lockbig"><Icon name="lock" /></span><p>{t(s + 'lockedMsg')}</p>
      <button type="button" className="btn btn-primary" onClick={() => openBuy(`course-${course.id}`)}>{t(s + 'unlock')} ({money(course.launch)})</button>
    </div>
  );

  return (
    <div className="cplayer">
      <div className="cp-main">
        {open ? (
          <SecurePlayer source={{ kind: 'lesson', courseId: course.id, index: i }} title={loc(ep.t, lang)} labels={t<PlayerLabels>('learn.player')} locked={lockedFrame}
            placeholder={<div className={`vframe tint-${course.tint}`}><span className="vmotif"><Icon name={course.icon} /></span>{play}<p>{t(s + 'player')}</p></div>} />
        ) : lockedFrame}
        <h2 className="cp-h">{lessonLabel(lang, i)}: {loc(ep.t, lang)}</h2>
        <p className="form-note">{t(s + 'cap')}</p>
        {open && (
          <button type="button" className="btn btn-quiet btn-sm" aria-pressed={done.includes(i)} onClick={() => toggleDone(course.id, i)}>
            {done.includes(i) ? <><Icon name="check" />{t(s + 'doneOn')}</> : t(s + 'done')}
          </button>
        )}
        {owned && (
          <div className="prog">
            <div className="bar"><span style={{ width: `${Math.round((done.length / course.eps.length) * 100)}%` }} /></div>
            <small>{t<string>(s + 'progress').replace('{a}', String(done.length)).replace('{b}', String(course.eps.length))}</small>
          </div>
        )}
        {complete && (
          <div className="cert">
            <h3>{t(s + 'cert')}</h3><p>{t(s + 'certLead')}</p>
            <div className="field"><label htmlFor="cert-name">{t(s + 'certName')}</label><input id="cert-name" type="text" value={name} onChange={(e) => setName(e.target.value)} /></div>
            {/* The live site generates this as a PDF with a certificate number and verification link. */}
            <div className="certcard"><span className="arch-icon"><Icon name="leaf" /></span><p className="cc-t">{t(s + 'cert')}</p><p className="cc-n">{name.trim() || t(s + 'yourName')}</p><p>{t(s + 'certFor')}</p><p className="cc-c">{loc(course.title, lang)}</p><p className="cc-m">{t(s + 'certNo')} MN-{course.id}-{1000 + course.id * 37}</p></div>
            <p className="fine">{t(s + 'certNote')}</p>
          </div>
        )}
      </div>
      <aside className="cp-list" aria-label={t(s + 'lessons')}>
        <h2>{t(s + 'lessons')}</h2>
        <ol>
          {course.eps.map((e, k) => {
            const locked = k > 0 && !owned;
            const note = [k === 0 ? t(s + 'freeTag') : locked ? t(s + 'locked') : '', e.min ? `${e.min} ${t(s + 'min')}` : ''].filter(Boolean).join(', ');
            return (
              <li key={k}>
                <button type="button" className={`ep${k === i ? ' on' : ''}`} aria-current={k === i ? 'true' : undefined} onClick={() => setI(k)}>
                  <span className="epn">{done.includes(k) ? <Icon name="check" /> : k + 1}</span>
                  <span className="ept"><strong>{loc(e.t, lang)}</strong><small>{note}</small></span>
                  {locked && <Icon name="lock" className="ep-lock" />}
                </button>
              </li>
            );
          })}
        </ol>
      </aside>
    </div>
  );
}
