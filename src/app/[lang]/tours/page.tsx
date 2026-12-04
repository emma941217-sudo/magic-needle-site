import type { Metadata } from 'next';
import { TOURS_CFG } from '@/config/site';
import { langOf } from '@/i18n/params';
import { getT } from '@/i18n/server';
import { loc } from '@/i18n/translate';
import { getTours } from '@/content';
import { money } from '@/lib/format';
import { TourForm } from '@/components/learn/TourForm';
import { ScrollButton } from '@/components/ui/ScrollButton';
import { Flow, PageHead } from '@/components/ui/Page';

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { t } = await getT(await langOf(params), ['learn']);
  return { title: t('learn.tr.title') };
}

export default async function Tours({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langOf(params);
  const { t, dict, fallback } = await getT(lang, ['common', 'learn']);
  const tours = await getTours();
  const s = 'learn.tr.';
  const tbd = <span className="tbd">{t(s + 'tbd')}</span>;
  const only = (d: typeof dict) => ({ learn: { tr: { apply: (d.learn as { tr: { apply: string } }).tr.apply, f: (d.learn as { tr: { f: object } }).tr.f } } });
  return (
    <>
      <PageHead title={t(s + 'title')} lead={t(s + 'lead')} />
      {tours.map((tour, idx) => {
        const cfg = TOURS_CFG[tour.id];
        return (
          <section key={tour.id} className={`band bg-${tour.tint} ${idx ? 'hill-c' : 'hill-a'}`} aria-labelledby={`tour-${tour.id}`}>
            <div className="wrap menu-wrap no-stick">
              <div className="menu-intro">
                <h2 id={`tour-${tour.id}`}>{loc(tour.name, lang)}</h2><p className="lead">{loc(tour.tag, lang)}</p>
                <dl className="facts">
                  <div><dt>{t(s + 'len')}</dt><dd>{tour.days} {t(s + 'days')}, {tour.nights} {t(s + 'nights')}</dd></div>
                  <div><dt>{t(s + 'dates')}</dt><dd>{cfg.dates ?? tbd}</dd></div>
                  <div><dt>{t(s + 'price')}</dt><dd>{cfg.priceUsd ? money(cfg.priceUsd) : tbd}</dd></div>
                  {cfg.depositUsd ? <div><dt>{t(s + 'deposit')}</dt><dd>{money(cfg.depositUsd)}</dd></div> : null}
                  <div><dt>{t(s + 'with')}</dt><dd>{t(s + 'withV')}</dd></div>
                </dl>
                <p><ScrollButton target="tour-form" setSelect={tour.id} className="btn btn-primary">{t(s + 'apply')}</ScrollButton></p>
              </div>
              <div>
                <h3 className="grp" style={{ marginTop: 0 }}>{t(s + 'itin')}</h3>
                <div className="days">
                  {tour.itin.map((d, i) => (
                    <details key={d.d} className="day" open={i === 0}>
                      <summary><span className="day-n" aria-hidden="true">{d.d.split('–')[0]}</span><span className="day-meta"><small>{lang === 'zh' ? `第 ${d.d} 天` : `${t(s + 'day')} ${d.d}`}</small><strong>{loc(d.t, lang)}</strong></span></summary>
                      <div className="day-rows"><div className="day-row"><p>{loc(d.x, lang)}</p></div></div>
                    </details>
                  ))}
                </div>
              </div>
            </div>
          </section>
        );
      })}
      <section className="band bg-ivory hill-b" id="tour-form" aria-labelledby="how-t">
        <div className="wrap menu-wrap no-stick">
          <div className="menu-intro"><h2 id="how-t">{t(s + 'how')}</h2><Flow steps={t<string[]>(s + 'steps').map((d) => ({ d }))} /><p className="fine">{t(s + 'note')}</p></div>
          <TourForm lang={lang} dict={only(dict)} fallback={only(fallback)} tours={tours} />
        </div>
      </section>
    </>
  );
}
