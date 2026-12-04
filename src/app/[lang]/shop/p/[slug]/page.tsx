import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { LANGS } from '@/i18n/config';
import { langOf } from '@/i18n/params';
import { getT } from '@/i18n/server';
import { loc } from '@/i18n/translate';
import { getShop } from '@/content';
import { money } from '@/lib/format';
import { BuyBox } from '@/components/shop/BuyBox';
import { ProductCard } from '@/components/shop/ProductCard';
import { ProductArt } from '@/components/art/Art';
import { Lk } from '@/components/ui/Lk';
import { CheckList } from '@/components/ui/Page';

export async function generateStaticParams() {
  const { products } = await getShop();
  return LANGS.flatMap((lang) => products.map((p) => ({ lang, slug: p.slug })));
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string; slug: string }> }): Promise<Metadata> {
  const lang = await langOf(params);
  const { slug } = await params;
  const p = (await getShop()).products.find((x) => x.slug === slug);
  return p ? { title: loc(p.name, lang), description: loc(p.short, lang) } : {};
}

export default async function Product({ params }: { params: Promise<{ lang: string; slug: string }> }) {
  const lang = await langOf(params);
  const { slug } = await params;
  const { products, categories } = await getShop();
  const p = products.find((x) => x.slug === slug);
  if (!p) notFound();
  const { t, dict, fallback } = await getT(lang, ['common', 'shop']);
  const cat = categories.find((c) => c.id === p.cat)!;
  const s = 'shop.pdp.';
  const specRows: [string, string][] = [[t(s + 'spec'), loc(p.spec, lang)]];
  if (p.material) specRows.push([t(s + 'material'), loc(p.material, lang)]);
  if (p.pack) specRows.push([t(s + 'pack'), loc(p.pack, lang)]);
  if (p.cert) specRows.push([t(s + 'cert'), p.cert.join(', ')]);
  specRows.push(['', t(s + 'stock')]);
  const ingr = p.ingr ? loc(p.ingr, lang) : null;
  return (
    <>
      <section className="page-head bg-ivory">
        <div className="wrap">
          <p className="crumb"><Lk lang={lang} to="/shop" className="link">{t(s + 'back')}</Lk></p>
          <div className="pdp">
            <div className="pdp-art"><div className={`pimg tint-${cat.tint}`}><ProductArt kind={p.art} label={loc(p.name, lang)} /></div></div>
            <div className="pdp-info">
              <h1>{loc(p.name, lang)}</h1><p className="pdp-price">{money(p.price)}</p><p className="lead">{loc(p.short, lang)}</p>
              {p.ext && <p className="form-note"><strong>{t(s + 'ext')}</strong></p>}
              <BuyBox lang={lang} dict={{ shop: { pdp: (dict.shop as { pdp: object }).pdp } }} fallback={{ shop: { pdp: (fallback.shop as { pdp: object }).pdp } }} sku={p.sku} price={p.price} sizes={p.sizes} subscribable={p.sub} />
              <p className="form-note">{t(s + 'ship')}</p>
              {p.clinic && <div className="clinic-link"><strong>{t(s + 'clinic')}</strong><Lk lang={lang} to={p.clinic.path} query={p.clinic.q} className="link">{t(`${s}clinicK.${p.clinic.k}`)}</Lk></div>}
            </div>
          </div>
        </div>
      </section>
      <section className="band bg-oat hill-a">
        <div className="wrap two-up">
          <div><h2>{t(s + 'spec')}</h2><dl className="facts">{specRows.map(([k, v]) => <div key={k + v}><dt>{k}</dt><dd>{v}</dd></div>)}</dl></div>
          <div>{ingr && (<><h3>{t(s + 'ingr')}</h3><CheckList items={ingr} /></>)}{p.cat === 1 && <p className="fine dshea">{t('shop.dshea')}</p>}</div>
        </div>
      </section>
      <section className="band bg-ivory hill-b">
        <div className="wrap">
          <div className="section-head"><h2>{t(s + 'related')}</h2></div>
          <div className="pgrid">{p.related.map((sku) => products.find((x) => x.sku === sku)!).map((r) => <ProductCard key={r.sku} p={r} cat={categories.find((c) => c.id === r.cat)!} lang={lang} subLabel={t('shop.subSave')} />)}</div>
        </div>
      </section>
    </>
  );
}
