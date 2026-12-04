import type { Metadata } from 'next';
import { langOf } from '@/i18n/params';
import { getT } from '@/i18n/server';
import { getShop, getUsStates } from '@/content';
import { CheckoutForm } from '@/components/shop/CheckoutForm';
import type { CartProduct } from '@/components/layout/Dialogs';
import { PageHead } from '@/components/ui/Page';

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { t } = await getT(await langOf(params), ['shop']);
  return { title: t('shop.co.title'), robots: { index: false } };
}

export default async function Checkout({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langOf(params);
  const { t, dict, fallback } = await getT(lang, ['common', 'shop']);
  const shop = await getShop();
  const products: CartProduct[] = shop.products.map((p) => ({ sku: p.sku, slug: p.slug, price: p.price, art: p.art, name: p.name, tint: shop.categories.find((c) => c.id === p.cat)!.tint }));
  const only = (d: typeof dict) => ({ shop: { co: (d.shop as { co: object }).co } });
  return (
    <>
      <PageHead title={t('shop.co.title')} />
      <section className="band bg-sage hill-a"><CheckoutForm lang={lang} dict={only(dict)} fallback={only(fallback)} products={products} states={await getUsStates()} /></section>
    </>
  );
}
