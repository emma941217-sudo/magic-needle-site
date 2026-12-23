'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import type { Lang } from '@/i18n/config';
import type { Dict } from '@/i18n/translate';
import { loc } from '@/i18n/translate';
import { useT } from '@/i18n/use-t';
import type { Purchasable, ShopProduct, Tint } from '@/content/types';
import { href, moneyCents, money } from '@/lib/format';
import { lineKey, unitCents } from '@/lib/pricing';
import { postJson } from '@/lib/api-client';
import { useCart } from '@/stores/cart';
import { useLearn } from '@/stores/learn';
import { useUi } from '@/stores/ui';
import { Icon } from '@/components/ui/Icon';
import { Modal } from '@/components/ui/Modal';
import { ProductArt } from '@/components/art/Art';

export interface CartProduct { sku: number; slug: string; price: number; art: ShopProduct['art']; tint: Tint; name: ShopProduct['name'] }
interface Props { lang: Lang; dict: Dict; fallback: Dict; products: CartProduct[]; purchasables: Record<string, Purchasable> }

export function Dialogs(props: Props) {
  return (<><LoginDialog {...props} /><CartDrawer {...props} /><BuyDialog {...props} /></>);
}

function CloseButton({ label, onClick }: { label: string; onClick: () => void }) {
  return <button type="button" className="icon-btn" aria-label={label} onClick={onClick}><Icon name="close" /></button>;
}

function LoginDialog({ lang, dict, fallback }: Props) {
  const t = useT(lang, dict, fallback);
  const { login, close } = useUi();
  const [status, setStatus] = useState('');
  return (
    <Modal id="login-dialog" open={login} onClose={() => close('login')} labelledBy="login-title">
      <div className="dlg">
        <div className="dlg-head"><h2 id="login-title">{t('common.login.title')}</h2><CloseButton label={t('common.close')} onClick={() => close('login')} /></div>
        <p>{t('common.login.sub')}</p>
        {/* TODO(auth): wire to the auth provider (Email code, Google, Apple). See docs/ARCHITECTURE.md. */}
        <div className="sso">
          <button type="button" className="btn btn-quiet" onClick={() => setStatus(t('common.login.sent'))}>{t('common.login.google')}</button>
          <button type="button" className="btn btn-quiet" onClick={() => setStatus(t('common.login.sent'))}>{t('common.login.apple')}</button>
        </div>
        <div className="or">{t('common.login.or')}</div>
        <form onSubmit={(e) => { e.preventDefault(); setStatus(t('common.login.sent')); }}>
          <div className="field"><label htmlFor="login-email">{t('common.login.email')}</label><input id="login-email" type="email" name="email" autoComplete="email" required /></div>
          <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>{t('common.login.send')}</button>
          <p className="status" role="status">{status}</p>
        </form>
      </div>
    </Modal>
  );
}

function CartDrawer({ lang, dict, fallback, products }: Props) {
  const t = useT(lang, dict, fallback);
  const router = useRouter();
  const { cart, close } = useUi();
  const { lines, setQty, remove } = useCart();
  const bySku = new Map(products.map((p) => [p.sku, p]));
  const shown = lines.filter((l) => bySku.has(l.sku));
  const subtotal = shown.reduce((a, l) => a + unitCents(bySku.get(l.sku)!.price, l.sub) * l.qty, 0);
  const done = () => close('cart');
  return (
    <Modal id="cart-dialog" className="drawer" open={cart} onClose={done} labelledBy="cart-title">
      <div className="dlg">
        <div className="dlg-head"><h2 id="cart-title">{t('shop.cart.title')}</h2><CloseButton label={t('common.close')} onClick={done} /></div>
        <div id="cart-body">
          {shown.length === 0 ? (
            <div className="empty"><Icon name="bag" /><p>{t('shop.cart.empty')}</p><Link className="btn btn-primary" href={href(lang, '/shop')} onClick={done}>{t('shop.cart.browse')}</Link></div>
          ) : (
            <>
              <ul className="clist">
                {shown.map((l) => {
                  const p = bySku.get(l.sku)!, key = lineKey(l);
                  return (
                    <li key={key} className="citem">
                      <Link className={`cimg tint-${p.tint}`} href={href(lang, `/shop/p/${p.slug}`)} onClick={done} tabIndex={-1}><ProductArt kind={p.art} /></Link>
                      <div>
                        <Link className="cname" href={href(lang, `/shop/p/${p.slug}`)} onClick={done}>{loc(p.name, lang)}</Link>
                        <div className="cmeta">
                          {l.size && <span>{t('shop.cart.size')}: {l.size}</span>}
                          {l.sub > 0 && <span>{t<string>('shop.cart.delivery').replace('{n}', String(l.sub))}</span>}
                        </div>
                        <div className="cctl">
                          <div className="qtyctl" role="group" aria-label={t('shop.cart.qty')}>
                            <button type="button" aria-label="−" onClick={() => setQty(key, -1)}>−</button><span aria-live="polite">{l.qty}</span><button type="button" aria-label="+" onClick={() => setQty(key, 1)}>+</button>
                          </div>
                          <button type="button" className="link-btn" onClick={() => remove(key)}>{t('shop.cart.remove')}</button>
                        </div>
                      </div>
                      <div className="cprice">{moneyCents(unitCents(p.price, l.sub) * l.qty)}</div>
                    </li>
                  );
                })}
              </ul>
              <div className="cart-foot">
                <div className="crow"><span>{t('shop.cart.subtotal')}</span><strong>{moneyCents(subtotal)}</strong></div>
                <p className="form-note">{t('shop.cart.note')}</p>
                <button type="button" className="btn btn-primary" style={{ width: '100%' }} onClick={() => { done(); router.push(href(lang, '/checkout')); }}>{t('shop.cart.checkout')}</button>
                <button type="button" className="btn btn-quiet" style={{ width: '100%', marginTop: 10 }} onClick={done}>{t('shop.cart.keep')}</button>
              </div>
            </>
          )}
        </div>
      </div>
    </Modal>
  );
}

function BuyDialog({ lang, dict, fallback, purchasables }: Props) {
  const t = useT(lang, dict, fallback);
  const { buy, close } = useUi();
  const grant = useLearn((s) => s.grant);
  const item = buy ? purchasables[buy] : undefined;
  const [consent, setConsent] = useState(false);
  const [status, setStatus] = useState<{ text: string; error: boolean }>({ text: '', error: false });
  const [busy, setBusy] = useState(false);
  const recurring = item?.kind === 'plan';
  const shut = () => { close('buy'); setBusy(false); setStatus({ text: '', error: false }); setConsent(false); };

  async function go() {
    if (!buy || !item) return;
    if (recurring && !consent) { setStatus({ text: t('buy.consent'), error: true }); return; }
    setBusy(true);
    const res = await postJson<{ url?: string }>('/api/purchases', { item: buy, renewalConsent: consent, lang });
    // Real payment: go to Stripe's page. The course opens after /api/purchases/confirm has checked the payment.
    if (res.ok && res.data.url) { window.location.assign(res.data.url); return; }
    setBusy(false);
    if (!res.ok) { setStatus({ text: res.message, error: true }); return; }
    if (item.kind === 'course' || item.kind === 'bundle') {
      grant(buy);
      setStatus({ text: t('learn.crs.preview'), error: false });
      setTimeout(shut, 900);
    } else setStatus({ text: t('buy.preview'), error: false });
  }

  return (
    <Modal id="buy-dialog" open={!!buy} onClose={shut} labelledBy="buy-title">
      <div className="dlg">
        <div className="dlg-head"><h2 id="buy-title">{t('buy.title')}</h2><CloseButton label={t('common.close')} onClick={shut} /></div>
        {item && (
          <div id="buy-body">
            <h3 className="buy-name">{loc(item.name, lang)}</h3>
            <p className="buy-price">{money(item.price)}</p>
            {item.note && <p>{loc(item.note, lang)}</p>}
            {recurring && (
              <>
                <p className="renew-line">{t('buy.renewLine')} {item.days} {t('buy.days')} {t('buy.for')} {money(item.price)}</p>
                <label className="choice"><input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} /><span className="form-note">{t('buy.renew')}</span></label>
              </>
            )}
            <p className={`status${status.error ? ' err' : ''}`} role="status">{status.text}</p>
            <button type="button" className="btn btn-primary" style={{ width: '100%' }} disabled={busy} onClick={go}>{t('buy.pay')}</button>
          </div>
        )}
      </div>
    </Modal>
  );
}
