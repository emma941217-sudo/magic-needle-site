import type { Metadata } from 'next';
import { langOf } from '@/i18n/params';
import { getT } from '@/i18n/server';
import { loc } from '@/i18n/translate';
import { getVideos } from '@/content';
import { VideoThumb } from '@/components/learn/Bits';
import { Lk } from '@/components/ui/Lk';
import { PageHead } from '@/components/ui/Page';

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { t } = await getT(await langOf(params), ['learn']);
  return { title: t('learn.vid.title') };
}

export default async function Videos({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langOf(params);
  const { t } = await getT(lang, ['common', 'learn']);
  const videos = await getVideos();
  return (
    <>
      <PageHead title={t('learn.vid.title')} lead={t('learn.vid.lead')} />
      <section className="band bg-oat hill-a">
        <div className="wrap">
          <div className="vgrid">
            {videos.map((v, i) => (
              <Lk key={v.id} lang={lang} to={`/videos/${v.id}`} className="vcard"><VideoThumb motif={v.motif} i={i} /><h3>{loc(v.title, lang)}</h3><p>{loc(v.key, lang)}</p></Lk>
            ))}
          </div>
          <p className="fine">{t('learn.vid.cap')}</p>
        </div>
      </section>
    </>
  );
}
