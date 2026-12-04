import type { Lang } from '@/i18n/config';
import type { Translator } from '@/i18n/translate';
import { Icon } from '@/components/ui/Icon';
import { COURSES_CFG } from '@/config/site';
import { fmtDate, money } from '@/lib/format';
import type { Course } from '@/content/types';

export const TINTS = ['sage', 'celadon', 'apricot', 'oat'] as const;

export function VideoThumb({ motif, i }: { motif: string; i: number }) {
  return (
    <div className={`vthumb tint-${TINTS[i % 4]}`}>
      <span className="vmotif"><Icon name={motif} /></span>
      <span className="vplay" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M9 6.5v11l9-5.5z" fill="currentColor" /></svg></span>
    </div>
  );
}

/** "Launch price $129, then $199". The end date appears only once COURSES_CFG.launchEnd is set. */
export function LaunchLine({ c, t, lang }: { c: Course; t: Translator; lang: Lang }) {
  const s = 'learn.crs.';
  return (
    <>
      {t(s + 'launch')} <strong>{money(c.launch)}</strong>
      {COURSES_CFG.launchEnd ? ` ${t(s + 'until')} ${fmtDate(COURSES_CFG.launchEnd, lang, { month: 'short', day: 'numeric', year: 'numeric' })}` : ''}, {t(s + 'then')} {money(c.regular)}
    </>
  );
}

export const taughtBy = (c: Course, t: Translator) => `${t('learn.crs.taught')} ${c.who.map((w) => (w === 'eason' ? 'Eason Wan' : 'Maggie Koo')).join(' & ')}`;
