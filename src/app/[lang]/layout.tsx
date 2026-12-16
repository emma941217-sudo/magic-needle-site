import type { Metadata, Viewport } from 'next';
import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';
import '@/styles/00-tokens-base.css';
import '@/styles/01-layout-components.css';
import '@/styles/02-patch.css';
import '@/styles/10-home.css';
import '@/styles/20-clinic.css';
import '@/styles/30-camp.css';
import '@/styles/40-shop.css';
import '@/styles/50-learn.css';
import '@/styles/60-staff.css';
import '@/styles/70-assistant.css';
import { HTML_LANG, LANGS, isLang } from '@/i18n/config';
import { pickKeys } from '@/i18n/translate';
import { getT } from '@/i18n/server';
import { CHROME_KEYS } from '@/config/nav';
import { SITE } from '@/config/site';
import { getPurchasables, getShop } from '@/content';
import { ASSISTANT_MAX_CHARS, ASSISTANT_MAX_TURNS } from '@/lib/schemas';
import { StoreHydrator } from '@/stores/hydrate';
import { ArtSprite } from '@/components/art/Art';
import { Assistant, type AssistantLabels } from '@/components/assistant/Assistant';
import { Dialogs, type CartProduct } from '@/components/layout/Dialogs';
import { Footer } from '@/components/layout/Footer';
import { Header } from '@/components/layout/Header';
import { MobileBook } from '@/components/layout/MobileBook';

export function generateStaticParams() { return LANGS.map((lang) => ({ lang })); }
export const viewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', colorScheme: 'light' };

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  return {
    metadataBase: new URL(SITE.url),
    title: { default: 'Magic Needle Acupuncture & Integrative Wellness | Chino, CA', template: '%s | Magic Needle' },
    description: 'Magic Needle (神针堂) acupuncture and integrative wellness in Chino, California. Classical Chinese medicine with modern myofascial biomechanics, robotic moxibustion and herbal hydrotherapy.',
    alternates: { languages: Object.fromEntries(LANGS.map((l) => [HTML_LANG[l], `/${l}`])), canonical: `/${lang}` },
    icons: { icon: '/icon.svg' },
  };
}

export default async function LangLayout({ children, params }: { children: ReactNode; params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const { t, dict, fallback } = await getT(lang, ['common', 'shop', 'buy', 'learn', 'camp', 'assist']);
  const chrome = { dict: pickKeys(dict, CHROME_KEYS), fallback: pickKeys(fallback, CHROME_KEYS) };
  // The prepared demo answers stay on the server.
  const { demo: _demo, declined: _declined, ...assistant } = t<AssistantLabels & { demo: unknown; declined: string }>('assist');
  const shop = await getShop();
  const products: CartProduct[] = shop.products.map((p) => ({ sku: p.sku, slug: p.slug, price: p.price, art: p.art, name: p.name, tint: shop.categories.find((c) => c.id === p.cat)!.tint }));
  const purchasables = await getPurchasables();
  return (
    <html lang={HTML_LANG[lang]}>
      <head>
        {/* Prototype fonts. Before launch, self-host them with next/font (blueprint §4) and delete these three lines. */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=Figtree:wght@400;500;600;700&family=Noto+Sans+SC:wght@400;500;700&family=Noto+Serif+SC:wght@600&family=Young+Serif&display=swap" rel="stylesheet" />
      </head>
      <body>
        <StoreHydrator />
        <ArtSprite />
        <a className="skip-link" href="#main">{t('common.skip')}</a>
        <Header lang={lang} {...chrome} />
        <main id="main" tabIndex={-1}>{children}</main>
        <Footer lang={lang} t={t} />
        <MobileBook lang={lang} bookLabel={t('common.nav.book')} joinLabel={t('camp.cta.join')} joinFullLabel={t('camp.cta.joinFull')} />
        <Assistant lang={lang} labels={assistant} maxChars={ASSISTANT_MAX_CHARS} maxTurns={ASSISTANT_MAX_TURNS} />
        <Dialogs lang={lang} {...chrome} products={products} purchasables={purchasables} />
      </body>
    </html>
  );
}
