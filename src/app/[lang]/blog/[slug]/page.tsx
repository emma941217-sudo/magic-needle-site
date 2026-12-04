import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { HTML_LANG, LANGS } from '@/i18n/config';
import { langOf } from '@/i18n/params';
import { getT } from '@/i18n/server';
import { loc } from '@/i18n/translate';
import { getArticle, getBlog, getCourses, readingMinutes } from '@/content';
import { ArticleRow } from '@/components/learn/BlogBrowser';
import { Lk } from '@/components/ui/Lk';

export async function generateStaticParams() {
  const { articles } = await getBlog();
  return LANGS.flatMap((lang) => articles.map((a) => ({ lang, slug: a.slug })));
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string; slug: string }> }): Promise<Metadata> {
  const lang = await langOf(params);
  const a = await getArticle((await params).slug);
  return a ? { title: loc(a.title, lang), description: loc(a.summary, lang) } : {};
}

export default async function Article({ params }: { params: Promise<{ lang: string; slug: string }> }) {
  const lang = await langOf(params);
  const a = await getArticle((await params).slug);
  if (!a) notFound();
  const { t } = await getT(lang, ['common', 'learn']);
  const { columns, articles } = await getBlog();
  const courses = (await getCourses()).filter((c) => c.id <= 3);
  const col = columns.find((c) => c.id === a.col)!;
  const b = 'learn.blog.';
  const read = t(b + 'read');
  const heads = a.body.filter((x) => x[0] === 'h').map((x) => x[1] as string);
  let h = 0;
  const others = articles.filter((x) => x.col === a.col && x.slug !== a.slug).slice(0, 3);
  const rowOf = (x: typeof a) => ({ slug: x.slug, col: x.col, title: loc(x.title, lang), summary: loc(x.summary, lang), minutes: readingMinutes(x) });
  const colData = { id: col.id, tint: col.tint, name: loc(col.name, lang) };
  return (
    <>
      <section className="page-head bg-ivory">
        <div className="wrap narrow-wide">
          <p className="crumb"><Lk lang={lang} to="/blog" className="link">{t(b + 'back')}</Lk></p>
          <p><span className={`atag tint-${col.tint}`}>{colData.name}</span></p>
          <h1>{loc(a.title, lang)}</h1>
          <p className="ameta big"><span>{t(b + 'by')} {a.author === 'eason' ? 'Eason Wan' : 'Maggie Koo'}</span><span>{read.replace('{n}', String(readingMinutes(a)))}</span></p>
          {lang !== 'zh' && <p className="notice">{t(b + 'zhNotice')}</p>}
        </div>
      </section>
      <section className="band bg-oat hill-a">
        <div className="wrap article-wrap">
          {heads.length > 0 && (
            <nav className="toc" aria-label={t(b + 'toc')}><strong>{t(b + 'toc')}</strong><ul>{heads.map((x, i) => <li key={x}><a className="link-btn" href={`#art-h${i}`}>{x}</a></li>)}</ul></nav>
          )}
          {/* The notes are written in Chinese; lang tells screen readers and search engines which language the body is in. */}
          <article className="article" lang="zh-Hans">
            {a.body.map((blk, i) => {
              const [kind, content] = blk;
              if (typeof content === 'string') return kind === 'h' ? <h2 key={i} id={`art-h${h++}`}>{content}</h2> : <p key={i}>{content}</p>;
              const Tag = kind as 'ol' | 'ul';
              return <Tag key={i}>{content.map((li) => <li key={li}>{li}</li>)}</Tag>;
            })}
            <aside className="practice-note"><strong>{t(b + 'share')}</strong><p lang={HTML_LANG[lang]}>{t(b + 'note')}</p></aside>
          </article>
        </div>
      </section>
      <section className="band bg-sage hill-b">
        <div className="wrap two-up">
          <div>
            <h2>{t(b + 'courses')}</h2><p>{t(b + 'coursesLead')}</p>
            <div className="stack-links">{courses.map((c) => <Lk key={c.id} lang={lang} to={`/courses/${c.slug}`} className="link">{loc(c.title, lang)}</Lk>)}</div>
          </div>
          {others.length > 0 && (
            <div><h2>{t(b + 'more')}</h2><div className="arows">{others.map((x) => <ArticleRow key={x.slug} a={rowOf(x)} col={colData} lang={lang} readLabel={read} zhOnlyLabel={t(b + 'zhOnly')} />)}</div></div>
          )}
        </div>
      </section>
    </>
  );
}
