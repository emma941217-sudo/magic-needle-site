import type { Metadata } from 'next';
import { Suspense } from 'react';
import { langOf } from '@/i18n/params';
import { getT } from '@/i18n/server';
import { getShop } from '@/content';
import { Icon } from '@/components/ui/Icon';
import { Lk } from '@/components/ui/Lk';
import { PageHead } from '@/components/ui/Page';
import { ShopBrowser } from '@/components/shop/ShopBrowser';

const CAT_ICON: Record<number, string> = { 1: 'leaf', 2: 'tung', 3: 'channel', 4: 'book', 5: 'needle' };

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { t } = await getT(await langOf(params), ['shop']);
  return { title: t('shop.title') };
}

export default async function Shop({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langOf(params);
  const { t } = await getT(lang, ['common', 'shop']);
  const { products, categories, goals } = await getShop();
  const labels = { title: t('shop.find.title'), all: t('shop.find.all'), ...Object.fromEntries(goals.map((g) => [g, t(`shop.find.${g}`)])) };
  return (
    <>
      <PageHead title={t('shop.title')} lead={t('shop.lead')} />
      <section className="band bg-oat hill-a" aria-labelledby="find-h">
        <div className="wrap">
          <div className="section-head"><h2 id="find-h">{t('shop.find.title')}</h2></div>
          <Suspense fallback={null}>
            <ShopBrowser lang={lang} products={products} categories={categories} goals={goals} labels={labels} noneLabel={t('shop.none')} subLabel={t('shop.subSave')} />
          </Suspense>
          <p className="fine dshea">{t('shop.dshea')}</p>
        </div>
      </section>
      <section className="band bg-ivory hill-b" aria-labelledby="cats-h">
        <div className="wrap">
          <div className="section-head"><h2 id="cats-h">{t('shop.browse')}</h2></div>
          <div className="ways">
            {categories.map((c) => (
              <Lk key={c.id} lang={lang} to={`/shop/${c.slug}`} className={`way way--${c.tint === 'ivory' ? 'sage' : c.tint}`}>
                <span className="arch-icon way-icon"><Icon name={CAT_ICON[c.id]} /></span>
                <h3>{t(`shop.cats.c${c.id}.t`)}</h3><p>{t(`shop.cats.c${c.id}.d`)}</p><span className="link">{t('common.nav.shop')}</span>
              </Lk>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
