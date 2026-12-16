import Link from 'next/link';
import type { Lang } from '@/i18n/config';
import type { Translator } from '@/i18n/translate';
import { LEGAL, NAV } from '@/config/nav';
import { SITE } from '@/config/site';
import { href } from '@/lib/format';
import { NewsletterForm } from '@/components/forms/NewsletterForm';
import { FooterCta } from './FooterCta';
import { LogoMark } from './Logo';

export function Footer({ lang, t }: { lang: Lang; t: Translator }) {
  const col = (key: string) => {
    const g = NAV.find((x) => x.key === key)!;
    return (
      <div key={key}>
        <h3>{t(`common.nav.${key}`)}</h3>
        <ul>{g.items!.map(([path, label]) => <li key={path}><Link href={href(lang, path)}>{t(`common.nav.${label}`)}</Link></li>)}</ul>
      </div>
    );
  };
  return (
    <footer className="site-footer">
      <div className="wrap">
        <FooterCta lang={lang} title={t('common.footer.cta')} text={t('common.footer.ctaText')} button={t('common.nav.book')} />
        <div className="foot-grid">
          <div className="foot-brand">
            <Link className="brand" href={href(lang, '/')} aria-label={t('common.brandAlt')}>
              <LogoMark /><span className="brand-text"><span className="brand-name">Magic Needle</span><span className="brand-zh">神针堂</span></span>
            </Link>
            <address className="foot-contact">
              <span>{SITE.street}<br />{SITE.cityLine}</span>
              <a href={SITE.phoneHref}>{SITE.phone}</a>
              <span>{t('common.footer.hours')}<br />{t('common.footer.byAppt')}</span>
            </address>
            {lang === 'zh' && <div className="wechat">{t('common.footer.wechat')}</div>}
          </div>
          {col('clinic')}{col('shop')}{col('learn')}{col('experiences')}
          <div className="foot-news">
            <div><h3>{t('common.footer.newsTitle')}</h3><p className="form-note">{t('common.footer.newsText')}</p></div>
            <NewsletterForm lang={lang} label={t('common.footer.emailLabel')} subscribe={t('common.footer.subscribe')} done={t('common.footer.subscribed')} />
          </div>
        </div>
        <ul className="legal">{LEGAL.map(([path, label]) => <li key={path}><Link href={href(lang, path)}>{t(`common.legal.${label}`)}</Link></li>)}</ul>
        <p className="disclaimer">{t('common.footer.disclaimer')}</p>
        <p className="copyright">
          <span>© {new Date().getFullYear()} {SITE.name}. {t('common.footer.rights')}</span>
          <Link href={href(lang, '/staff')} rel="nofollow">{t('common.footer.staff')}</Link>
          <Link href={href(lang, '/design-system')}>{t('common.footer.style')}</Link>
        </p>
      </div>
    </footer>
  );
}
