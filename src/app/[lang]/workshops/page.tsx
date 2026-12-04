import type { Metadata } from 'next';
import { WORKSHOP_SESSIONS } from '@/config/site';
import { langOf } from '@/i18n/params';
import { getT } from '@/i18n/server';
import { loc } from '@/i18n/translate';
import { getWorkshops } from '@/content';
import { fmtDate, money } from '@/lib/format';
import { WorkshopForm } from '@/components/learn/WorkshopForm';
import { Icon } from '@/components/ui/Icon';
import { ScrollButton } from '@/components/ui/ScrollButton';
import { CheckList, PageHead } from '@/components/ui/Page';

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { t } = await getT(await langOf(params), ['learn']);
  return { title: t('learn.ws.title') };
}

export default async function Workshops({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langOf(params);
  const { t, dict, fallback } = await getT(lang, ['common', 'learn']);
  const workshops = await getWorkshops();
  const s = 'learn.ws.';
  const only = (d: typeof dict) => ({ learn: { ws: { notify: (d.learn as { ws: { notify: string } }).ws.notify, form: (d.learn as { ws: { form: object } }).ws.form } } });
  return (
    <>
      <PageHead title={t(s + 'title')} lead={t(s + 'lead')} />
      <section className="band bg-oat hill-a">
        <div className="wrap wlist">
          {workshops.map((w, i) => {
            const sessions = WORKSHOP_SESSIONS.filter((x) => x.workshop === w.id);
            return (
              <article key={w.id} className={`wpanel wp-${w.tint}${i % 2 ? ' alt' : ''}`}>
                <div className="wp-head">
                  <span className="arch-icon"><Icon name={w.icon} /></span>
                  <div><h2>{loc(w.name, lang)}</h2>
                    <dl className="wfacts"><div><dt>{t(s + 'length')}</dt><dd>{w.min / 60} {t(s + 'hours')}</dd></div><div><dt>{t(s + 'price')}</dt><dd>{money(w.price)}</dd></div></dl></div>
                </div>
                <div className="wp-body"><div><h3>{t(s + 'take')}</h3><p>{loc(w.gift, lang)}</p></div><div><h3>{t(s + 'does')}</h3><CheckList items={loc(w.does, lang)} /></div></div>
                <div className="wp-dates"><h3>{t(s + 'dates')}</h3>
                  {sessions.length ? (
                    <ul className="sessions">{sessions.map((x) => (
                      <li key={x.id}>
                        <span><strong>{fmtDate(x.date, lang, { weekday: 'short', month: 'short', day: 'numeric' })}, {x.time}</strong><br />{x.venue}, {x.address}</span>
                        <span>{t<string>(s + 'left').replace('{n}', String(x.left))}</span>
                        <ScrollButton target="ws-form" setSelect={w.id} className="btn btn-primary btn-sm">{t(s + 'reserve')}</ScrollButton>
                      </li>
                    ))}</ul>
                  ) : <p className="form-note">{t(s + 'soon')}</p>}
                </div>
              </article>
            );
          })}
          <p className="fine">{t(s + 'venue')}</p>
        </div>
      </section>
      <section className="band bg-apricot hill-b" id="ws-form"><div className="wrap narrow"><WorkshopForm lang={lang} dict={only(dict)} fallback={only(fallback)} workshops={workshops} /></div></section>
    </>
  );
}
