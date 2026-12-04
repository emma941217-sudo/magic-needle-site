import type { Metadata } from 'next';
import { langOf } from '@/i18n/params';
import { getT } from '@/i18n/server';
import { Icon } from './Icon';
import { Btn } from './Page';

const KEY = { privacy: 'privacy', terms: 'terms', npp: 'npp', refund: 'refund', accessibility: 'access' } as const;
type Doc = keyof typeof KEY;

export async function legalMetadata(params: Promise<{ lang: string }>, doc: Doc): Promise<Metadata> {
  const { t } = await getT(await langOf(params), ['common']);
  // noindex until the real text is published
  return { title: t(`common.legal.${KEY[doc]}`), robots: { index: false } };
}

/** Legal pages are placeholders on purpose: the text needs a lawyer's review (docs/HANDOFF_CHECKLIST.md). */
export async function LegalPlaceholder({ params, doc }: { params: Promise<{ lang: string }>; doc: Doc }) {
  const lang = await langOf(params);
  const { t } = await getT(lang, ['common']);
  return (
    <section className="plain bg-ivory coming-page">
      <div className="wrap narrow">
        <span className="arch-icon" style={{ background: 'var(--sage)', marginBottom: 22 }}><Icon name="leaf" /></span>
        <p className="small" style={{ margin: '0 0 6px', color: 'var(--moss-deep)', fontWeight: 700 }}>{t('common.coming.title')}</p>
        <h1>{t(`common.legal.${KEY[doc]}`)}</h1>
        <p className="lead">{t('common.coming.body')}</p>
        <Btn lang={lang} to="/">{t('common.coming.back')}</Btn>
      </div>
    </section>
  );
}
