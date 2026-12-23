import type { Metadata } from 'next';
import { COURSES_CFG } from '@/config/site';
import { langOf } from '@/i18n/params';
import { getT } from '@/i18n/server';
import { loc } from '@/i18n/translate';
import { getCourses } from '@/content';
import { money } from '@/lib/format';
import { LaunchLine, taughtBy } from '@/components/learn/Bits';
import { OwnedOrBuy } from '@/components/learn/OwnedOrBuy';
import { PaidReturn, type PaidLabels } from '@/components/learn/PaidReturn';
import { BuyButton } from '@/components/forms/BuyButton';
import { Icon } from '@/components/ui/Icon';
import { Lk } from '@/components/ui/Lk';
import { PageHead } from '@/components/ui/Page';

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { t } = await getT(await langOf(params), ['learn']);
  return { title: t('learn.crs.title') };
}

export default async function Courses({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langOf(params);
  const { t } = await getT(lang, ['common', 'learn']);
  const courses = await getCourses();
  const s = 'learn.crs.';
  const sumLaunch = courses.reduce((a, c) => a + c.launch, 0);
  const bundle = COURSES_CFG.bundleLaunchUsd;
  return (
    <>
      <PageHead title={t(s + 'title')} lead={t(s + 'lead')} />
      <section className="band bg-oat hill-a">
        <div className="wrap">
          <PaidReturn labels={t<PaidLabels>('learn.paid')} />
          <div className="cgrid">
            {courses.map((c) => (
              <article key={c.id} className="ccard">
                <Lk lang={lang} to={`/courses/${c.slug}`} className={`ccover tint-${c.tint}`} tabIndex={-1} aria-hidden="true">
                  <span className="cbadge">{loc(c.tag, lang)}</span><span className="arch-icon big"><Icon name={c.icon} /></span>
                </Lk>
                <div className="cbody">
                  <h3><Lk lang={lang} to={`/courses/${c.slug}`}>{loc(c.title, lang)}</Lk></h3>
                  <p className="cwho">{taughtBy(c, t)}. {c.eps.length} {t(s + 'eps')}.</p><p className="clead">{loc(c.lead, lang)}</p>
                  <p className="cprice"><LaunchLine c={c} t={t} lang={lang} /></p>
                  <div className="cbtns">
                    <Lk lang={lang} to={`/courses/${c.slug}`} className="btn btn-primary btn-sm">{t(s + 'free')}</Lk>
                    <OwnedOrBuy courseId={c.id} ownedLabel={t(s + 'owned')}>{t(s + 'buy')}</OwnedOrBuy>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className="band band--tight bg-sage hill-b" aria-labelledby="bundle-h">
        <div className="wrap cta-row">
          <div>
            <h2 id="bundle-h">{t(s + 'bundle')}</h2><p className="lead">{t(s + 'bundleLead')}</p>
            <p>{t(s + 'launch')} <strong>{money(bundle)}</strong>. {t<string>(s + 'bundleSave').replace('{n}', money(sumLaunch - bundle))} ({t<string>(s + 'separately').replace('{n}', money(sumLaunch))})</p>
          </div>
          <div className="actions"><BuyButton item="bundle" className="btn btn-primary">{t(s + 'bundleBuy')}</BuyButton></div>
        </div>
      </section>
    </>
  );
}
