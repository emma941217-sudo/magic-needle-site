'use client';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useState } from 'react';
import type { Lang } from '@/i18n/config';
import { href } from '@/lib/format';
import type { Tint } from '@/content/types';

export interface ArticleRowData { slug: string; col: number; title: string; summary: string; minutes: number }
export interface ColumnData { id: number; tint: Tint; name: string }

export function ArticleRow({ a, col, lang, readLabel, zhOnlyLabel }: { a: ArticleRowData; col: ColumnData; lang: Lang; readLabel: string; zhOnlyLabel: string }) {
  return (
    <Link className="arow" href={href(lang, `/blog/${a.slug}`)}>
      <span className={`atag tint-${col.tint}`}>{col.name}</span>
      <h3>{a.title}</h3><p>{a.summary}</p>
      <span className="ameta"><span>{readLabel.replace('{n}', String(a.minutes))}</span>{lang !== 'zh' && <span className="lang-flag">{zhOnlyLabel}</span>}</span>
    </Link>
  );
}

/** Column filter (?col=3) and live search over titles and summaries. */
export function BlogBrowser({ lang, articles, columns, labels }: { lang: Lang; articles: ArticleRowData[]; columns: ColumnData[]; labels: { all: string; column: string; search: string; none: string; colSoon: string; read: string; zhOnly: string } }) {
  const col = Number(useSearchParams().get('col')) || 0;
  const [q, setQ] = useState('');
  const inCol = articles.filter((a) => !col || a.col === col);
  const shown = inCol.filter((a) => !q.trim() || `${a.title} ${a.summary}`.toLowerCase().includes(q.trim().toLowerCase()));
  return (
    <>
      <div className="blog-bar">
        <nav className="fchips" aria-label={labels.column}>
          {[{ id: 0, name: labels.all }, ...columns].map((c) => <Link key={c.id} href={href(lang, '/blog', c.id ? { col: c.id } : undefined)} aria-current={c.id === col ? 'true' : undefined} scroll={false}>{c.name}</Link>)}
        </nav>
        <div className="field search"><label className="sr-only" htmlFor="blog-q">{labels.search}</label><input id="blog-q" type="search" placeholder={labels.search} value={q} onChange={(e) => setQ(e.target.value)} /></div>
      </div>
      {inCol.length === 0 ? <p className="empty-note">{labels.colSoon}</p>
        : shown.length === 0 ? <p className="empty-note">{labels.none}</p>
        : <div className="arows">{shown.map((a) => <ArticleRow key={a.slug} a={a} col={columns.find((c) => c.id === a.col)!} lang={lang} readLabel={labels.read} zhOnlyLabel={labels.zhOnly} />)}</div>}
    </>
  );
}
