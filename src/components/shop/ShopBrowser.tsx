'use client';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import type { Lang } from '@/i18n/config';
import type { Goal, ShopCategory, ShopProduct } from '@/content/types';
import { href } from '@/lib/format';
import { ProductCard } from './ProductCard';

/** "Find by goal" filter. The goal lives in the URL (?goal=sleep) so filtered views can be shared; the full list is rendered once and filtered here. */
export function ShopBrowser({ lang, products, categories, goals, labels, noneLabel, subLabel }: {
  lang: Lang; products: ShopProduct[]; categories: ShopCategory[]; goals: Goal[]; labels: Record<string, string>; noneLabel: string; subLabel: string;
}) {
  const q = useSearchParams().get('goal');
  const goal = goals.find((g) => g === q) ?? '';
  const list = products.filter((p) => !goal || p.tags.includes(goal as Goal));
  return (
    <>
      <nav className="fchips" aria-label={labels.title}>
        {['', ...goals].map((g) => (
          <Link key={g || 'all'} href={href(lang, '/shop', g ? { goal: g } : undefined)} aria-current={g === goal ? 'true' : undefined} scroll={false}>{labels[g || 'all']}</Link>
        ))}
      </nav>
      {list.length ? (
        <div className="pgrid" style={{ marginTop: 32 }}>{list.map((p) => <ProductCard key={p.sku} p={p} cat={categories.find((c) => c.id === p.cat)!} lang={lang} subLabel={subLabel} />)}</div>
      ) : <p className="empty-note">{noneLabel}</p>}
    </>
  );
}
