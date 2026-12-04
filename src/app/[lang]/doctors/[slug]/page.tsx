import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { LANGS } from '@/i18n/config';
import { langOf } from '@/i18n/params';
import { getT } from '@/i18n/server';
import { plain, Rich } from '@/components/ui/Rich';
import { PortraitArt } from '@/components/art/Art';
import { Btn, CheckList, CtaBand } from '@/components/ui/Page';

const SLUGS = { 'eason-wan': 'eason', 'maggie-koo': 'maggie' } as const;
interface DocInfo { slug: string; name: string; role: string; focus: string; book: string; spec: string[]; cred: string[]; quote: string }

export function generateStaticParams() {
  return LANGS.flatMap((lang) => Object.keys(SLUGS).map((slug) => ({ lang, slug })));
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string; slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const key = SLUGS[slug as keyof typeof SLUGS];
  if (!key) return {};
  const { t } = await getT(await langOf(params), ['docsPage']);
  return { title: plain(t<DocInfo>(`docsPage.${key}`).name) };
}

export default async function DoctorProfile({ params }: { params: Promise<{ lang: string; slug: string }> }) {
  const lang = await langOf(params);
  const { slug } = await params;
  const key = SLUGS[slug as keyof typeof SLUGS];
  if (!key) notFound();
  const other = key === 'eason' ? 'maggie' : 'eason';
  const { t } = await getT(lang, ['common', 'docsPage']);
  const d = t<DocInfo>(`docsPage.${key}`);
  const short = (k: 'eason' | 'maggie') => (k === 'eason' ? 'Eason Wan' : lang === 'es' ? 'Dra. Maggie Koo' : lang === 'zh' ? 'Maggie Koo 博士' : 'Dr. Maggie Koo');
  return (
    <>
      <section className="page-head bg-ivory">
        <div className="wrap profile">
          <div className="doc-portrait"><PortraitArt kind={key} lang={lang} /></div>
          <div>
            <p className="crumb"><Btn lang={lang} to="/doctors" kind="quiet" small>{t('docsPage.all')}</Btn></p>
            <h1><Rich text={d.name} /></h1><p className="doc-role">{d.role}</p><p className="lead">{d.focus}</p>
            <div className="doc-actions"><Btn lang={lang} to="/book" query={{ doctor: key }}>{d.book}</Btn></div>
          </div>
        </div>
      </section>
      <section className="band bg-oat hill-a">
        <div className="wrap two-up">
          <div><h2>{t('docsPage.focus')}</h2><CheckList items={d.spec} /></div>
          <div><h2>{t('docsPage.creds')}</h2><CheckList items={d.cred} /></div>
        </div>
      </section>
      <section className={`band bg-${key === 'eason' ? 'celadon' : 'apricot'} hill-b`}>
        <div className="wrap narrow"><h2>{t('docsPage.phil')}</h2><blockquote className="quote">{d.quote}</blockquote></div>
      </section>
      <CtaBand title={`${t('docsPage.bookWith')} ${short(key)}`} tint="sage" hill="hill-c">
        <Btn lang={lang} to="/book" query={{ doctor: key }}>{t('common.nav.book')}</Btn>
        <Btn lang={lang} to={`/doctors/${t<DocInfo>(`docsPage.${other}`).slug}`} kind="quiet">{short(other)}</Btn>
      </CtaBand>
    </>
  );
}
