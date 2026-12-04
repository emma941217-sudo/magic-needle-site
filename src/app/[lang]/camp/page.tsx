import type { Metadata } from 'next';
import { langOf } from '@/i18n/params';
import { getT } from '@/i18n/server';
import { CampPage } from '@/components/camp/CampPage';

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { t } = await getT(await langOf(params), ['common']);
  return { title: t('common.nav.camp') };
}

/** /camp shows the culture version by default. Change the default here if the wellness version should lead. */
export default async function Camp({ params }: { params: Promise<{ lang: string }> }) {
  return <CampPage lang={await langOf(params)} variant="culture" />;
}
