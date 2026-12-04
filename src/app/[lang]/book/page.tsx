import type { Metadata } from 'next';
import { Suspense } from 'react';
import { langOf } from '@/i18n/params';
import { getT } from '@/i18n/server';
import { getPayers, getServices } from '@/content';
import { BookingEngine } from '@/components/book/BookingEngine';

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { t } = await getT(await langOf(params), ['book']);
  // Booking pages stay out of search results and carry no ad or analytics pixels (PHI boundary).
  return { title: t('book.title'), robots: { index: false } };
}

export default async function Book({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langOf(params);
  const { t, dict, fallback } = await getT(lang, ['common', 'book', 'svc']);
  const { main, standalone, addons } = await getServices();
  const { payers } = await getPayers();
  return (
    <section className="plain bg-ivory book-page">
      <div className="wrap">
        <h1>{t('book.title')}</h1><p className="lead">{t('book.lead')}</p>
        <Suspense fallback={null}>
          <BookingEngine lang={lang} dict={{ book: dict.book, svc: { perArea: (dict.svc as { perArea: string }).perArea } }} fallback={{ book: fallback.book, svc: { perArea: (fallback.svc as { perArea: string }).perArea } }}
            services={main} standalone={standalone} addons={addons} hasContractedPayer={payers.some((p) => p.contract === 'effective')} />
        </Suspense>
      </div>
    </section>
  );
}
