import type { Metadata } from 'next';
import { langOf } from '@/i18n/params';
import { getT } from '@/i18n/server';
import { getServices } from '@/content';
import { VisitDesk } from '@/components/staff/VisitDesk';

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { t } = await getT(await langOf(params), ['staff']);
  return { title: t('staff.title'), robots: { index: false, follow: false } };
}

/** Scribe desk. PHI page: no analytics or ad pixels. Patient data is fetched in the browser after sign-in, never prerendered. */
export default async function StaffPage({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langOf(params);
  const { t, dict, fallback } = await getT(lang, ['staff']);
  const { main, standalone } = await getServices();
  return (
    <section className="plain bg-ivory staff-page">
      <div className="wrap">
        <h1>{t('staff.title')}</h1><p className="lead">{t('staff.lead')}</p>
        <p className="sd-callout"><strong>{t('staff.demo')}</strong> {t('staff.demoText')}</p>
        <VisitDesk lang={lang} dict={dict} fallback={fallback} services={Object.fromEntries([...main, ...standalone].map((s) => [s.id, s.name]))} />
      </div>
    </section>
  );
}
