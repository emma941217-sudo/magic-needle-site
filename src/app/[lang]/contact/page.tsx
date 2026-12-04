import type { Metadata } from 'next';
import { langOf } from '@/i18n/params';
import { getT } from '@/i18n/server';
import { SITE } from '@/config/site';
import { ContactForm } from '@/components/forms/ContactForm';
import { Icon } from '@/components/ui/Icon';
import { PageHead } from '@/components/ui/Page';
import { MapArt } from '@/components/art/Art';

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { t } = await getT(await langOf(params), ['contact']);
  return { title: t('contact.title') };
}

export default async function Contact({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langOf(params);
  const { t, dict, fallback } = await getT(lang, ['common', 'home', 'contact']);
  return (
    <>
      <PageHead title={t('contact.title')} lead={t('contact.lead')} />
      <section className="band bg-sage hill-a">
        <div className="wrap menu-wrap no-stick">
          <div className="menu-intro">
            <h2>{t('contact.find')}</h2>
            <address className="visit-address">
              <div><Icon name="pin" /><span><strong>{SITE.name}</strong><br />{SITE.street}, {SITE.cityLine}</span></div>
              <div><Icon name="phone" /><a className="link" href={SITE.phoneHref}>{SITE.phone}</a></div>
              <div><Icon name="clock" /><span>{t('home.visit.hours')}<br />{t('home.visit.appt')}</span></div>
            </address>
            <div className="map map--sm"><MapArt label={t('home.visit.mapAlt')} /></div>
            <p style={{ marginTop: 18 }}><a className="btn btn-quiet btn-sm" href={SITE.mapsHref} target="_blank" rel="noopener noreferrer">{t('home.visit.maps')}</a></p>
          </div>
          <ContactForm lang={lang} dict={{ contact: dict.contact }} fallback={{ contact: fallback.contact }} />
        </div>
      </section>
    </>
  );
}
