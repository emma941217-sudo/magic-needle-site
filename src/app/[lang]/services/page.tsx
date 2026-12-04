import type { Metadata } from 'next';
import { langOf } from '@/i18n/params';
import { getT } from '@/i18n/server';
import { loc } from '@/i18n/translate';
import { getPurchasables, getServices, type Service } from '@/content';
import { money } from '@/lib/format';
import { Lk } from '@/components/ui/Lk';
import { BuyButton } from '@/components/forms/BuyButton';
import { CheckList, PageHead } from '@/components/ui/Page';
import type { Lang } from '@/i18n/config';
import type { Translator } from '@/i18n/translate';

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { t } = await getT(await langOf(params), ['svc']);
  return { title: t('svc.title') };
}

function Row({ s, lang, t }: { s: Service; lang: Lang; t: Translator }) {
  return (
    <li className="menu-row">
      <div className="menu-main"><h3>{loc(s.name, lang)}</h3><p>{loc(s.desc, lang)}</p></div>
      <div className="menu-meta"><span className="menu-price">{money(s.price)}</span><span className="menu-min">{s.min} {t('svc.min')}</span></div>
      <Lk lang={lang} to="/book" query={{ service: s.id }} className="btn btn-quiet btn-sm menu-book" aria-label={`${t('svc.book')}: ${loc(s.name, lang)}`}>{t('svc.book')}</Lk>
    </li>
  );
}

interface PlanText { t: string; who: string; items: string[]; bonus: string }

export default async function Services({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langOf(params);
  const { t } = await getT(lang, ['common', 'svc']);
  const { main, standalone, addons } = await getServices();
  const products = await getPurchasables();
  const plan = (k: 'food' | 'move', a: string, b: string) => {
    const p = t<PlanText>(`svc.plans.${k}`);
    return (
      <article key={k} className="plan plan--ivory">
        <h3>{p.t}</h3>
        <p className="plan-for"><strong>{t('svc.plans.forLabel')}</strong> {p.who}</p>
        <h4>{t('svc.plans.incl')}</h4><CheckList items={p.items} />
        <p className="plan-bonus"><strong>{t('svc.plans.bonus')}</strong> {p.bonus}</p>
        <div className="plan-prices">
          {[[a, 'd30', 'quiet'], [b, 'd180', 'primary']].map(([id, term, kind]) => (
            <div key={id} className="plan-price">
              <div><span className="pp-term">{t(`svc.plans.${term}`)}</span><span className="pp-amt">{money(products[id].price)}</span></div>
              <BuyButton item={id} className={`btn btn-${kind} btn-sm`}>{t('svc.plans.choose')}</BuyButton>
            </div>
          ))}
        </div>
      </article>
    );
  };
  return (
    <>
      <PageHead title={t('svc.title')} lead={t('svc.lead')} />
      <section className="band bg-oat hill-a" aria-labelledby="tx-h">
        <div className="wrap menu-wrap">
          <div className="menu-intro">
            <h2 id="tx-h">{t('svc.tx.title')}</h2><p className="lead">{t('svc.tx.lead')}</p>
            <p>{t('svc.insNote')} <Lk lang={lang} to="/insurance" className="link">{t('svc.insLink')}</Lk></p>
          </div>
          <ul className="menu-list">{main.map((s) => <Row key={s.id} s={s} lang={lang} t={t} />)}</ul>
        </div>
      </section>
      <section className="band bg-ivory hill-b" aria-labelledby="sh-h">
        <div className="wrap">
          <div className="menu-wrap">
            <div className="menu-intro"><h2 id="sh-h">{t('svc.short.title')}</h2><p className="lead">{t('svc.short.lead')}</p></div>
            <ul className="menu-list">{standalone.map((s) => <Row key={s.id} s={s} lang={lang} t={t} />)}</ul>
          </div>
          <div className="menu-wrap gap-top">
            <div className="menu-intro"><h2>{t('svc.addons.title')}</h2><p className="lead">{t('svc.addons.lead')}</p></div>
            <ul className="menu-list">
              {addons.map((a) => (
                <li key={a.id} className="menu-row compact">
                  <div className="menu-main"><h3>{loc(a.name, lang)}</h3></div>
                  <div className="menu-meta">
                    <span className="menu-price">+{money(a.price)}</span>
                    <span className="menu-min">{[a.min ? `+${a.min} ${t('svc.min')}` : '', a.perArea ? t('svc.perArea') : ''].filter(Boolean).join(', ')}</span>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
      <section className="band bg-sage hill-c" aria-labelledby="pk-h">
        <div className="wrap menu-wrap">
          <div className="menu-intro"><h2 id="pk-h">{t('svc.pk.title')}</h2><p className="lead">{t('svc.pk.lead')}</p></div>
          <div className="packs big">
            {([['p5', 'oat'], ['p10', 'apricot']] as const).map(([k, tint]) => (
              <div key={k} className={`pack pack--${tint}`}>
                <h3>{t(`svc.pk.${k}.t`)}</h3><div className="pack-price">{money(products[k].price)}</div>
                <ul className="pack-facts">{t<string[]>(`svc.pk.${k}.facts`).map((f) => <li key={f}>{f}</li>)}</ul>
                <BuyButton item={k} className="btn btn-primary btn-sm">{t('svc.pk.buy')}</BuyButton>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="band bg-celadon hill-a" aria-labelledby="pl-h">
        <div className="wrap">
          <div className="section-head"><h2 id="pl-h">{t('svc.plans.title')}</h2><p className="lead prose">{t('svc.plans.lead')}</p></div>
          <div className="plans">{plan('food', 'fm30', 'fm180')}{plan('move', 'mv30', 'mv180')}</div>
          <p className="fine">{t('svc.plans.renew')}</p><p className="fine">{t('svc.plans.avail')}</p>
        </div>
      </section>
    </>
  );
}
