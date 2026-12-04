import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { LANGS } from '@/i18n/config';
import { langOf } from '@/i18n/params';
import { getT } from '@/i18n/server';
import { getShop } from '@/content';
import { Icon } from '@/components/ui/Icon';
import { Btn, CtaBand, PageHead } from '@/components/ui/Page';
import { ProductCard } from '@/components/shop/ProductCard';

export async function generateStaticParams() {
  const { categories } = await getShop();
  return LANGS.flatMap((lang) => categories.map((c) => ({ lang, category: c.slug })));
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string; category: string }> }): Promise<Metadata> {
  const { category } = await params;
  const cat = (await getShop()).categories.find((c) => c.slug === category);
  if (!cat) return {};
  const { t } = await getT(await langOf(params), ['shop']);
  return { title: t(`shop.cats.c${cat.id}.t`) };
}

export default async function Category({ params }: { params: Promise<{ lang: string; category: string }> }) {
  const lang = await langOf(params);
  const { category } = await params;
  const { products, categories } = await getShop();
  const cat = categories.find((c) => c.slug === category);
  if (!cat) notFound();
  const { t } = await getT(lang, ['common', 'shop']);
  const title = t(`shop.cats.c${cat.id}.t`), lead = t(`shop.cats.c${cat.id}.d`);

  // Clinic-exclusive preparations are never sold online: no prices, no ingredient lists, no cart (blueprint §6.3, §11).
  if (cat.id === 5) {
    return (
      <>
        <PageHead title={title} lead={lead} />
        <section className="band bg-sage hill-a">
          <div className="wrap narrow">
            <span className="arch-icon" style={{ background: '#fff', marginBottom: 22 }}><Icon name="needle" /></span>
            <h2>{t('shop.c5.title')}</h2><p className="lead">{t('shop.c5.text')}</p><p>{t('shop.c5.text2')}</p>
            <p><Btn lang={lang} to="/book">{t('shop.c5.cta')}</Btn></p>
          </div>
        </section>
      </>
    );
  }
  const list = products.filter((p) => p.cat === cat.id);
  return (
    <>
      <PageHead title={title} lead={lead} />
      <section className={`band bg-${cat.tint === 'ivory' ? 'oat' : cat.tint} hill-a`}>
        <div className="wrap">
          <p className="form-note">{list.length} {t('shop.items')}</p>
          <div className="pgrid">{list.map((p) => <ProductCard key={p.sku} p={p} cat={cat} lang={lang} subLabel={t('shop.subSave')} />)}</div>
          {cat.id === 1 && <p className="fine dshea">{t('shop.dshea')}</p>}
        </div>
      </section>
      <CtaBand title={t('shop.find.title')} tint="ivory" hill="hill-b"><Btn lang={lang} to="/shop" kind="quiet">{t('shop.find.all')}</Btn></CtaBand>
    </>
  );
}
