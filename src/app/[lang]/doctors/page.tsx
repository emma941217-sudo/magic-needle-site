import type { Metadata } from 'next';
import { langOf } from '@/i18n/params';
import { getT } from '@/i18n/server';
import { Lk } from '@/components/ui/Lk';
import { Rich } from '@/components/ui/Rich';
import { PortraitArt } from '@/components/art/Art';
import { Btn, PageHead } from '@/components/ui/Page';

interface DocInfo { slug: string; name: string; role: string; focus: string; book: string; spec: string[] }

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { t } = await getT(await langOf(params), ['docsPage']);
  return { title: t('docsPage.title') };
}

export default async function Doctors({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langOf(params);
  const { t } = await getT(lang, ['common', 'docsPage']);
  return (
    <>
      <PageHead title={t('docsPage.title')} lead={t('docsPage.lead')} />
      <section className="band bg-sage hill-a">
        <div className="wrap doc-rows">
          {(['eason', 'maggie'] as const).map((k) => {
            const d = t<DocInfo>(`docsPage.${k}`);
            return (
              <article key={k} className="doc-row">
                <div className="doc-portrait"><PortraitArt kind={k} lang={lang} /></div>
                <div>
                  <h2><Rich text={d.name} /></h2><p className="doc-role">{d.role}</p><p className="doc-focus">{d.focus}</p>
                  <ul className="tags">{d.spec.map((s) => <li key={s}>{s}</li>)}</ul>
                  <div className="doc-actions">
                    <Btn lang={lang} to="/book" query={{ doctor: k }} small>{d.book}</Btn>
                    <Lk lang={lang} to={`/doctors/${d.slug}`} className="link">{t('docsPage.view')}</Lk>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </>
  );
}
