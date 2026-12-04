import type { Metadata } from 'next';
import { Suspense } from 'react';
import { langOf } from '@/i18n/params';
import { getT } from '@/i18n/server';
import { loc } from '@/i18n/translate';
import { getBlog, readingMinutes } from '@/content';
import { BlogBrowser } from '@/components/learn/BlogBrowser';
import { PageHead } from '@/components/ui/Page';

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { t } = await getT(await langOf(params), ['learn']);
  return { title: t('learn.blog.title') };
}

export default async function Blog({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langOf(params);
  const { t } = await getT(lang, ['common', 'learn']);
  const { columns, articles, topics } = await getBlog();
  const b = 'learn.blog.';
  const cols = columns.map((c) => ({ id: c.id, tint: c.tint, name: loc(c.name, lang) }));
  return (
    <>
      <PageHead title={t(b + 'title')} lead={t(b + 'lead')} />
      <section className="band bg-oat hill-a">
        <div className="wrap">
          <Suspense fallback={null}>
            <BlogBrowser lang={lang} columns={cols}
              articles={articles.map((a) => ({ slug: a.slug, col: a.col, title: loc(a.title, lang), summary: loc(a.summary, lang), minutes: readingMinutes(a) }))}
              labels={{ all: t(b + 'all'), column: t(b + 'column'), search: t(b + 'search'), none: t(b + 'none'), colSoon: t(b + 'colSoon'), read: t(b + 'read'), zhOnly: t(b + 'zhOnly') }} />
          </Suspense>
        </div>
      </section>
      <section className="band bg-ivory hill-b" aria-labelledby="soon-h">
        <div className="wrap">
          <div className="section-head"><h2 id="soon-h">{t(b + 'coming')}</h2><p className="lead prose">{t(b + 'comingLead')}</p></div>
          <div className="topic-cols">
            {columns.map((c) => (
              <div key={c.id} className="topic-col">
                <h3>{loc(c.name, lang)}</h3><p className="form-note">{loc(c.pos, lang)}</p>
                <ul className="topics">{topics.filter((x) => x.col === c.id).map((x) => <li key={x.t.en}>{loc(x.t, lang)}</li>)}</ul>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
