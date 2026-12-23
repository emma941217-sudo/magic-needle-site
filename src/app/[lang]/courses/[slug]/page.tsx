import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { LANGS } from '@/i18n/config';
import { langOf } from '@/i18n/params';
import { getT } from '@/i18n/server';
import { loc } from '@/i18n/translate';
import { getCourse, getCourses } from '@/content';
import { taughtBy } from '@/components/learn/Bits';
import { CoursePlayer } from '@/components/learn/CoursePlayer';
import { PaidReturn, type PaidLabels } from '@/components/learn/PaidReturn';
import { BuyButton } from '@/components/forms/BuyButton';
import { Btn, CtaBand } from '@/components/ui/Page';
import { Lk } from '@/components/ui/Lk';

export async function generateStaticParams() {
  const courses = await getCourses();
  return LANGS.flatMap((lang) => courses.map((c) => ({ lang, slug: c.slug })));
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string; slug: string }> }): Promise<Metadata> {
  const lang = await langOf(params);
  const c = await getCourse((await params).slug);
  return c ? { title: loc(c.title, lang), description: loc(c.lead, lang) } : {};
}

export default async function CoursePage({ params }: { params: Promise<{ lang: string; slug: string }> }) {
  const lang = await langOf(params);
  const course = await getCourse((await params).slug);
  if (!course) notFound();
  const { t, dict, fallback } = await getT(lang, ['common', 'learn']);
  const only = (d: typeof dict) => ({ learn: { crs: d.learn.crs, player: d.learn.player } });
  return (
    <>
      <section className="page-head bg-ivory">
        <div className="wrap">
          <p className="crumb"><Lk lang={lang} to="/courses" className="link">{t('learn.crs.back')}</Lk></p>
          <p><span className="cbadge inline">{loc(course.tag, lang)}</span></p>
          <h1>{loc(course.title, lang)}</h1><p className="lead">{loc(course.lead, lang)}</p><p className="form-note">{taughtBy(course, t)}</p>
        </div>
      </section>
      <section className="band bg-oat hill-a"><div className="wrap"><PaidReturn labels={t<PaidLabels>('learn.paid')} /><CoursePlayer lang={lang} dict={only(dict)} fallback={only(fallback)} course={course} /></div></section>
      <CtaBand title={t('learn.crs.bundle')} tint="sage" hill="hill-b">
        <BuyButton item="bundle" className="btn btn-primary">{t('learn.crs.bundleBuy')}</BuyButton>
        <Btn lang={lang} to="/courses" kind="quiet">{t('learn.crs.back')}</Btn>
      </CtaBand>
    </>
  );
}
