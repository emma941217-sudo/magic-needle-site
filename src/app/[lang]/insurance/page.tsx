import type { Metadata } from 'next';
import { langOf } from '@/i18n/params';
import { getT } from '@/i18n/server';
import { getPayers } from '@/content';
import { InsuranceForm } from '@/components/forms/InsuranceForm';
import { CheckList, Flow, PageHead } from '@/components/ui/Page';

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { t } = await getT(await langOf(params), ['ins']);
  return { title: t('ins.title') };
}

export default async function Insurance({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langOf(params);
  const { t, dict, fallback } = await getT(lang, ['common', 'ins']);
  const { carriers, payers } = await getPayers();
  // Contracted payers appear only when a contract is in force (blueprint §5.4). Nobody is contracted yet, so this stays empty.
  const contracted = payers.filter((p) => p.contract === 'effective');
  return (
    <>
      <PageHead title={t('ins.title')} lead={t('ins.lead')} />
      <section className="band bg-sage hill-a">
        <div className="wrap menu-wrap no-stick">
          <div className="menu-intro">
            <h2>{t('ins.howTitle')}</h2>
            <Flow steps={t<string[]>('ins.steps').map((d) => ({ d }))} />
            {contracted.length > 0 && (<><h3>{t('ins.inNet')}</h3><CheckList items={contracted.map((p) => p.name)} /></>)}
            <h3 className="mt">{t('ins.notesTitle')}</h3><CheckList items={t<string[]>('ins.notes')} />
          </div>
          <InsuranceForm lang={lang} dict={{ ins: dict.ins }} fallback={{ ins: fallback.ins }} carriers={carriers} />
        </div>
      </section>
    </>
  );
}
