'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { HTML_LANG, LANGS, LANG_COOKIE, LANG_LABEL, type Lang } from '@/i18n/config';
import type { Dict } from '@/i18n/translate';
import { useT } from '@/i18n/use-t';
import { NAV } from '@/config/nav';
import { href } from '@/lib/format';
import { useCart } from '@/stores/cart';
import { useUi } from '@/stores/ui';
import { Icon } from '@/components/ui/Icon';
import { LogoMark } from './Logo';

export function Header({ lang, dict, fallback }: { lang: Lang; dict: Dict; fallback: Dict }) {
  const t = useT(lang, dict, fallback);
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [openSub, setOpenSub] = useState<string | null>(null);
  const [langPop, setLangPop] = useState(false);
  const rootRef = useRef<HTMLElement>(null);
  const count = useCart((s) => s.lines.reduce((a, l) => a + l.qty, 0));
  const { openLogin, openCart } = useUi();

  // Close everything when the route changes.
  useEffect(() => { setMenuOpen(false); setOpenSub(null); setLangPop(false); }, [pathname]);
  useEffect(() => {
    const onDown = (e: MouseEvent) => { if (rootRef.current && !rootRef.current.contains(e.target as Node)) { setOpenSub(null); setLangPop(false); } };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpenSub(null); setLangPop(false); } };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('mousedown', onDown); document.removeEventListener('keydown', onKey); };
  }, []);

  const current = (path: string) => (pathname === href(lang, path) ? ({ 'aria-current': 'page' } as const) : {});

  function switchLang(next: Lang) {
    document.cookie = `${LANG_COOKIE}=${next}; path=/; max-age=31536000; samesite=lax`;
    const rest = pathname.split('/').slice(2).join('/');
    router.push(`/${next}${rest ? `/${rest}` : ''}${window.location.search}`);
  }

  const langButtons = (compact: boolean) =>
    LANGS.map((l) => (
      <button key={l} type="button" aria-pressed={l === lang} lang={HTML_LANG[l]} onClick={() => switchLang(l)}>{LANG_LABEL[l]}</button>
    )).map((b) => (compact ? b : b));

  return (
    <header className="site-header" ref={rootRef}>
      <div className="wrap header-in">
        <Link className="brand" href={href(lang, '/')} aria-label={t('common.brandAlt')}>
          <LogoMark />
          <span className="brand-text"><span className="brand-name">Magic Needle</span><span className="brand-zh">神针堂</span></span>
        </Link>

        <nav className="primary-nav" aria-label="Main">
          <ul className="nav-list">
            {NAV.map((g) =>
              g.items ? (
                <li key={g.key} className={`nav-item has-sub${openSub === g.key ? ' open' : ''}`}>
                  <button type="button" className="nav-link" aria-haspopup="true" aria-expanded={openSub === g.key} onClick={() => setOpenSub(openSub === g.key ? null : g.key)}>
                    {t(`common.nav.${g.key}`)}<Icon name="chev" />
                  </button>
                  <div className="sub">
                    <ul className="sub-in">
                      {g.items.map(([path, label]) => (
                        <li key={path}><Link href={href(lang, path)} {...current(path)}>{t(`common.nav.${label}`)}</Link></li>
                      ))}
                    </ul>
                  </div>
                </li>
              ) : (
                <li key={g.key} className="nav-item"><Link className="nav-link" href={href(lang, g.path!)} {...current(g.path!)}>{t(`common.nav.${g.key}`)}</Link></li>
              ),
            )}
          </ul>
        </nav>

        <div className="header-actions">
          <Link className="btn btn-primary btn-sm book-btn" href={href(lang, '/book')}>{t('common.nav.book')}</Link>
          <div className="lang-switch" role="group" aria-label={t('common.language')}>{langButtons(false)}</div>
          <div className="lang-compact">
            <button type="button" aria-expanded={langPop} aria-haspopup="true" aria-label={`${t('common.language')}: ${LANG_LABEL[lang]}`} onClick={() => setLangPop(!langPop)}>
              {LANG_LABEL[lang]}<Icon name="chev" />
            </button>
            {langPop && <div className="lang-pop" role="group" aria-label={t('common.language')}>{langButtons(true)}</div>}
          </div>
          <button type="button" className="icon-btn acct-btn" aria-label={t('common.account')} onClick={openLogin}><Icon name="user" /></button>
          <button type="button" className="icon-btn" aria-label={t('common.cart')} onClick={openCart}>
            <Icon name="cart" />
            {count > 0 && <span className="badge">{count}</span>}
          </button>
          <button type="button" className="icon-btn menu-btn" aria-expanded={menuOpen} aria-controls="mobile-menu" aria-label={t('common.menu')} onClick={() => setMenuOpen(!menuOpen)}>
            <Icon name={menuOpen ? 'close' : 'menu'} />
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="mobile-menu" id="mobile-menu">
          <div className="wrap">
            <Link className="btn btn-primary" href={href(lang, '/book')}>{t('common.nav.book')}</Link>
            {NAV.map((g) =>
              g.items ? (
                <details key={g.key} className="mm-group">
                  <summary>{t(`common.nav.${g.key}`)}<Icon name="chev" /></summary>
                  <ul>{g.items.map(([path, label]) => <li key={path}><Link href={href(lang, path)} {...current(path)}>{t(`common.nav.${label}`)}</Link></li>)}</ul>
                </details>
              ) : (
                <Link key={g.key} className="mm-link" href={href(lang, g.path!)}>{t(`common.nav.${g.key}`)}</Link>
              ),
            )}
            <div className="mm-bottom"><button type="button" className="btn btn-quiet btn-sm" onClick={openLogin}><Icon name="user" />{t('common.account')}</button></div>
          </div>
        </div>
      )}
    </header>
  );
}
