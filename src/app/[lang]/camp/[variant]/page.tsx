import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { LANGS } from '@/i18n/config';
import { langOf } from '@/i18n/params';
import { getT } from '@/i18n/server';
import { CampPage, type CampVariant } from '@/components/camp/CampPage';

const VARIANTS: CampVariant[] = ['culture', 'wellness'];
export const generateStaticParams = () => LANGS.flatMap((lang) => VARIANTS.map((variant) => ({ lang, variant })));

export async function generateMetadata({ params }: { params: Promise<{ lang: string; variant: string }> }): Promise<Metadata> {
  const { variant } = await params;
  if (!VARIANTS.includes(variant as CampVariant)) return {};
  const { t } = await getT(await langOf(params), ['camp']);
  return { title: t(`camp.v.${variant}.title`) };
}

export default async function CampVariantPage({ params }: { params: Promise<{ lang: string; variant: string }> }) {
  const lang = await langOf(params);
  const { variant } = await params;
  if (!VARIANTS.includes(variant as CampVariant)) notFound();
  return <CampPage lang={lang} variant={variant as CampVariant} />;
}
