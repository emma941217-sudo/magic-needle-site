import type { Lang } from '@/i18n/config';
import { getT } from '@/i18n/server';
import { CAMP } from '@/config/site';
import { money } from '@/lib/format';
import { Lk } from '@/components/ui/Lk';
import { Icon } from '@/components/ui/Icon';
import { ScrollButton } from '@/components/ui/ScrollButton';
import { CheckList, Flow } from '@/components/ui/Page';
import { CampArt, PortraitArt, WellnessArt } from '@/components/art/Art';
import { CampForm } from './CampForm';

export type CampVariant = 'culture' | 'wellness';
interface Slot { t: string; d: string }
interface Day { t: string; am: Slot; pm: Slot; eve: Slot }

/** Culture (A) and wellness (B) share one skeleton: only the hero copy, art and which time-of-day rows are highlighted differ. */
export async function CampPage({ lang, variant }: { lang: Lang; variant: CampVariant }) {
  const { t, dict, fallback } = await getT(lang, ['common', 'camp']);
  const c = 'camp.', vv = `${c}v.${variant}.`;
  const join = CAMP.full ? t(c + 'cta.joinFull') : t(c + 'cta.join');
  const tbd = <span className="tbd">{t(c + 'tbd')}</span>;
  const fact = (label: string, value: React.ReactNode) => <div key={label}><dt>{label}</dt><dd>{value ?? tbd}</dd></div>;
  const f = c + 'facts.';
  const dayLabel = (i: number) => (lang === 'zh' ? `第 ${i + 1} 天` : `${t(c + 'week.day')} ${i + 1}`);
  const mini = (k: 'eason' | 'maggie') => (
    <div className="mini-doc">
      <div className="doc-portrait"><PortraitArt kind={k} lang={lang} /></div>
      <div><h3>{t(`${c}team.${k}.n`)}</h3><p>{t(`${c}team.${k}.d`)}</p><Lk lang={lang} to={`/doctors/${k === 'eason' ? 'eason-wan' : 'maggie-koo'}`} className="link">{t(c + 'team.profile')}</Lk></div>
    </div>
  );
  return (
    <>
      <section className="hero camp-hero">
        <div className="wrap hero-grid">
          <div className="hero-copy">
            <nav className="camp-seg" aria-label={t(c + 'tabs.label')}>
              {(['culture', 'wellness'] as const).map((k) => <Lk key={k} lang={lang} to={`/camp/${k}`} aria-current={k === variant ? 'page' : undefined}>{t(`${c}tabs.${k}`)}</Lk>)}
            </nav>
            <h1>{t(vv + 'title')}</h1><p className="hero-lead">{t(vv + 'lead')}</p>
            <ul className="hero-facts">{t<string[]>(vv + 'points').map((p) => <li key={p}><Icon name="leaf" /><span>{p}</span></li>)}</ul>
            <p className="camp-who">{t(vv + 'who')}</p>
            <div className="hero-actions">
              <ScrollButton target="camp-join" className="btn btn-primary">{join}</ScrollButton>
              <ScrollButton target="camp-week" className="btn btn-quiet">{t(c + 'cta.week')}</ScrollButton>
            </div>
          </div>
          <div className="camp-hero-art">{variant === 'culture' ? <CampArt label={t(vv + 'title')} /> : <WellnessArt label={t(vv + 'title')} />}</div>
        </div>
      </section>

      <section className="band bg-oat hill-a">
        <div className="wrap two-up">
          <div>
            <h2>{t(f + 'title')}</h2>
            <dl className="facts">
              {fact(t(f + 'dur'), t(f + 'durV'))}{fact(t(f + 'dates'), CAMP.dates)}{fact(t(f + 'where'), t(f + 'whereV'))}{fact(t(f + 'size'), t(f + 'sizeV'))}
              {fact(t(f + 'price'), CAMP.priceUsd ? money(CAMP.priceUsd) : null)}{CAMP.depositUsd ? fact(t(f + 'deposit'), money(CAMP.depositUsd)) : null}
            </dl>
          </div>
          <div><h2>{t(c + 'incl.title')}</h2><CheckList items={t<string[]>(c + 'incl.items')} /><p className="fine">{t(c + 'incl.note')}</p></div>
        </div>
      </section>

      <section className="band bg-ivory hill-b" id="camp-week" aria-labelledby="week-h">
        <div className="wrap menu-wrap">
          <div className="menu-intro"><h2 id="week-h">{t(c + 'week.title')}</h2><p className="lead">{t(c + 'week.lead')}</p></div>
          <div className="days">
            {t<Day[]>(c + 'days').map((d, i) => (
              <details key={d.t} className="day" open={i === 0}>
                <summary><span className="day-n" aria-hidden="true">{i + 1}</span><span className="day-meta"><small>{dayLabel(i)}</small><strong>{d.t}</strong></span></summary>
                <div className="day-rows">
                  {(['am', 'pm', 'eve'] as const).map((slot) => (
                    <div key={slot} className={`day-row${(variant === 'culture' ? slot === 'pm' : slot !== 'pm') ? ' em' : ''}`}>
                      <h4>{t(`${c}week.${slot}`)}</h4><strong>{d[slot].t}</strong><p>{d[slot].d}</p>
                    </div>
                  ))}
                </div>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="band bg-sage hill-c" aria-labelledby="team-h">
        <div className="wrap">
          <div className="section-head"><h2 id="team-h">{t(c + 'team.title')}</h2><p className="lead">{t(c + 'team.both')} {t(c + 'team.lic')}.</p></div>
          <div className="team">{mini('eason')}{mini('maggie')}</div>
        </div>
      </section>

      <section className="band bg-apricot hill-a" id="camp-join" aria-labelledby="how-h2">
        <div className="wrap menu-wrap no-stick">
          <div className="menu-intro">
            <h2 id="how-h2">{t(c + 'how.title')}</h2>
            <Flow steps={t<string[]>(c + 'how.steps').map((d) => ({ d }))} />
            <p className="fine"><strong>{t(c + 'how.refund')}</strong></p><p className="fine">{t(c + 'note')}</p>
          </div>
          <CampForm lang={lang} dict={{ camp: dict.camp }} fallback={{ camp: fallback.camp }} variant={variant} full={CAMP.full} depositUsd={CAMP.depositUsd} />
        </div>
      </section>

      <section className="band bg-ivory hill-b" aria-labelledby="cfaq-h">
        <div className="wrap faq">
          <h2 id="cfaq-h">{t(c + 'faq.title')}</h2>
          <div className="faq-list">{t<{ q: string; a: string }[]>(c + 'faq.items').map((it) => <details key={it.q} className="faq-item"><summary>{it.q}</summary><div><p>{it.a}</p></div></details>)}</div>
        </div>
      </section>

      <section className="band band--tight bg-sage hill-c">
        <div className="wrap cta-row"><h2>{t(c + 'last.title')}</h2><div className="actions"><ScrollButton target="camp-join" className="btn btn-primary">{join}</ScrollButton></div></div>
      </section>
    </>
  );
}
