import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { LANGS } from '@/i18n/config';
import { langOf } from '@/i18n/params';
import { getT } from '@/i18n/server';
import { loc } from '@/i18n/translate';
import { getCourses, getVideos } from '@/content';
import { TINTS, VideoThumb } from '@/components/learn/Bits';
import { SecurePlayer, type PlayerLabels } from '@/components/learn/SecurePlayer';
import { Icon } from '@/components/ui/Icon';
import { Lk } from '@/components/ui/Lk';

export async function generateStaticParams() {
  const videos = await getVideos();
  return LANGS.flatMap((lang) => videos.map((v) => ({ lang, id: v.id })));
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string; id: string }> }): Promise<Metadata> {
  const lang = await langOf(params);
  const { id } = await params;
  const v = (await getVideos()).find((x) => x.id === id);
  return v ? { title: loc(v.title, lang), description: loc(v.key, lang) } : {};
}

export default async function VideoPage({ params }: { params: Promise<{ lang: string; id: string }> }) {
  const lang = await langOf(params);
  const { id } = await params;
  const videos = await getVideos();
  const v = videos.find((x) => x.id === id);
  if (!v) notFound();
  const { t } = await getT(lang, ['common', 'learn']);
  const s = 'learn.vid.', i = videos.indexOf(v);
  const course = v.course ? (await getCourses()).find((c) => c.id === v.course) : undefined;
  return (
    <>
      <section className="page-head bg-ivory"><div className="wrap"><p className="crumb"><Lk lang={lang} to="/videos" className="link">{t(s + 'back')}</Lk></p><h1>{loc(v.title, lang)}</h1></div></section>
      <section className="band bg-oat hill-a">
        <div className="wrap two-up">
          <div>
            <SecurePlayer source={{ kind: 'video', id: v.id }} title={loc(v.title, lang)} labels={t<PlayerLabels>('learn.player')} placeholder={(
              <div className={`vframe tint-${TINTS[i % 4]}`}>
                <span className="vmotif"><Icon name={v.motif} /></span>
                <span className="vplay big" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M9 6.5v11l9-5.5z" fill="currentColor" /></svg></span>
                <p>{t(s + 'soon')}</p>
              </div>
            )} />
            <p className="fine">{t(s + 'cap')}</p>
          </div>
          <div>
            <h2>{t(s + 'learn')}</h2><p className="lead">{loc(v.key, lang)}</p>
            {course ? <p><Lk lang={lang} to={`/courses/${course.slug}`} className="btn btn-primary">{t(s + 'course')}: {loc(course.title, lang)}</Lk></p>
              : v.link ? <p><Lk lang={lang} to={v.link} className="btn btn-quiet">{t(s + 'visit')}</Lk></p> : null}
          </div>
        </div>
      </section>
      <section className="band bg-ivory hill-b">
        <div className="wrap">
          <div className="section-head"><h2>{t(s + 'more')}</h2></div>
          <div className="vgrid">
            {videos.filter((x) => x.id !== v.id).slice(0, 3).map((x) => <Lk key={x.id} lang={lang} to={`/videos/${x.id}`} className="vcard"><VideoThumb motif={x.motif} i={videos.indexOf(x)} /><h3>{loc(x.title, lang)}</h3></Lk>)}
          </div>
        </div>
      </section>
    </>
  );
}
