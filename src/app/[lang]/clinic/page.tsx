import type { Metadata } from 'next';
import { langOf } from '@/i18n/params';
import { getT } from '@/i18n/server';
import { Icon } from '@/components/ui/Icon';
import { Btn, CtaBand, Flow, PageHead } from '@/components/ui/Page';

interface Item { icon: string; title: string; text: string }
interface Step { t: string; d: string }

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { t } = await getT(await langOf(params), ['about']);
  return { title: t('about.title') };
}

export default async function About({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langOf(params);
  const { t } = await getT(lang, ['common', 'about']);
  return (
    <>
      <PageHead title={t('about.title')} lead={t('about.lead')} />
      <section className="band bg-oat hill-a" aria-labelledby="how-h">
        <div className="wrap menu-wrap">
          <div className="menu-intro"><h2 id="how-h">{t('about.howTitle')}</h2></div>
          <ul className="principles one">
            {t<Item[]>('about.items').map((it) => <li key={it.title} className="principle"><Icon name={it.icon} /><div><h3>{it.title}</h3><p>{it.text}</p></div></li>)}
          </ul>
        </div>
      </section>
      <section className="band bg-ivory hill-b" aria-labelledby="visit-h2">
        <div className="wrap menu-wrap">
          <div className="menu-intro"><h2 id="visit-h2">{t('about.visitTitle')}</h2></div>
          <Flow steps={t<Step[]>('about.steps')} />
        </div>
      </section>
      <CtaBand title={t('about.cta')} tint="sage" hill="hill-c">
        <Btn lang={lang} to="/book">{t('common.nav.book')}</Btn><Btn lang={lang} to="/doctors" kind="quiet">{t('about.meet')}</Btn>
      </CtaBand>
    </>
  );
}
