'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import type { Lang } from '@/i18n/config';
import { loc, type Dict } from '@/i18n/translate';
import { useT } from '@/i18n/use-t';
import { SHOP } from '@/config/site';
import { href, moneyCents } from '@/lib/format';
import { subtotalCents, unitCents } from '@/lib/pricing';
import { useCart } from '@/stores/cart';
import { Icon } from '@/components/ui/Icon';
import { useSubmit } from '@/components/forms/useSubmit';
import type { CartProduct } from '@/components/layout/Dialogs';

export function CheckoutForm({ lang, dict, fallback, products, states }: { lang: Lang; dict: Dict; fallback: Dict; products: CartProduct[]; states: [string, string][] }) {
  const t = useT(lang, dict, fallback);
  const { lines, clear } = useCart();
  const { submit, sending, error, result } = useSubmit<{ orderNumber: string; url?: string; mock?: boolean }>('/api/checkout');
  // Stripe sends the customer back here with ?paid=<order number>. This only changes what is shown; the webhook is what confirms payment.
  const [paid, setPaid] = useState<string | null>(null);
  useEffect(() => {
    const n = new URLSearchParams(window.location.search).get('paid');
    if (n && /^MN-O-[A-Z0-9]{6}$/.test(n)) { setPaid(n); clear(); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const bySku = new Map(products.map((p) => [p.sku, p]));
  const shown = lines.filter((l) => bySku.has(l.sku));
  const c = 'shop.co.';
  const subs = shown.filter((l) => l.sub > 0);
  const total = subtotalCents(shown, (sku) => bySku.get(sku)!.price);

  if ((result && !result.url) || paid) {
    return (
      <div className="wrap co"><div className="panel"><div className="done-card">
        <Icon name="check" /><h2>{t(c + 'done')}</h2><p>{t(c + 'doneText')}</p><p><strong>{t(c + 'num')}:</strong> {paid ?? result?.orderNumber}</p>{!paid && result?.mock && <p className="form-note">{t(c + 'preview')}</p>}
        <Link className="btn btn-primary" href={href(lang, '/shop')}>{t(c + 'again')}</Link>
      </div></div></div>
    );
  }
  if (!shown.length) {
    return <div className="wrap narrow"><div className="empty"><Icon name="bag" /><p>{t(c + 'empty')}</p><Link className="btn btn-primary" href={href(lang, '/shop')}>{t(c + 'back')}</Link></div></div>;
  }
  const field = (id: string, label: string, type = 'text', extra: Record<string, unknown> = {}) => (<div className="field"><label htmlFor={id}>{label}</label><input id={id} name={id} type={type} {...extra} /></div>);

  return (
    <div className="wrap co">
      <div className="panel" id="co-panel">
        <form onSubmit={async (e) => {
          e.preventDefault();
          const d = new FormData(e.currentTarget);
          const res = await submit({
            email: d.get('email'),
            shipping: { name: d.get('name'), line1: d.get('a1'), line2: d.get('a2') || undefined, city: d.get('city'), state: d.get('state'), zip: d.get('zip'), phone: d.get('phone') || undefined },
            lines: shown, termsAccepted: d.get('terms') === 'on', subscriptionConsent: d.get('subConsent') === 'on', lang,
          });
          if (res.ok) {
            // Real payment: go to Stripe's hosted page. The cart is cleared when the customer comes back paid.
            if (res.data.url) { window.location.href = res.data.url; return; }
            clear();
          }
        }}>
          <h2>{t(c + 'contact')}</h2>{field('email', t(c + 'email'), 'email', { required: true, autoComplete: 'email' })}
          <h2 className="mt">{t(c + 'ship')}</h2><p className="form-note">{t(c + 'usOnly')}</p>
          <div className="form-grid">
            <div className="span-2">{field('name', t(c + 'name'), 'text', { required: true, autoComplete: 'name' })}</div>
            <div className="span-2">{field('a1', t(c + 'a1'), 'text', { required: true, autoComplete: 'address-line1' })}</div>
            <div className="span-2">{field('a2', t(c + 'a2'), 'text', { autoComplete: 'address-line2' })}</div>
            {field('city', t(c + 'city'), 'text', { required: true, autoComplete: 'address-level2' })}
            <div className="field"><label htmlFor="state">{t(c + 'state')}</label><select id="state" name="state" required autoComplete="address-level1" defaultValue=""><option value="">{t(c + 'pickState')}</option>{states.map(([code, name]) => <option key={code} value={code}>{name}</option>)}</select></div>
            {field('zip', t(c + 'zip'), 'text', { required: true, inputMode: 'numeric', pattern: '\\d{5}(-\\d{4})?', autoComplete: 'postal-code' })}
            {field('phone', t(c + 'phone'), 'tel', { autoComplete: 'tel' })}
          </div>
          <h2 className="mt">{t(c + 'pay')}</h2><div className="cardbox" aria-hidden="true">{t(c + 'payBox')}</div>
          {subs.length > 0 && (
            <>
              <ul className="subs">{subs.map((l) => <li key={`${l.sku}${l.sub}`}>{loc(bySku.get(l.sku)!.name, lang)}: {t<string>(c + 'renews').replace('{n}', String(l.sub))} {moneyCents(unitCents(bySku.get(l.sku)!.price, l.sub))}</li>)}</ul>
              <label className="choice"><input type="checkbox" name="subConsent" required /><span className="form-note">{t(c + 'subConsent')}</span></label>
            </>
          )}
          <label className="choice"><input type="checkbox" name="terms" required /><span className="form-note">{t(c + 'terms')}</span></label>
          {error && <p className="status err" role="alert">{error}</p>}
          <button className="btn btn-primary" type="submit" disabled={sending} style={{ width: '100%', marginTop: 10 }}>{t(c + 'place')}</button>
        </form>
      </div>
      <aside className="co-sum">
        <div className="sum">
          <h2>{t(c + 'summary')}</h2>
          <ul className="sum-lines">{shown.map((l) => <li key={`${l.sku}|${l.size}|${l.sub}`}><span>{l.qty} × {loc(bySku.get(l.sku)!.name, lang)}{l.size ? ` (${l.size})` : ''}</span><strong>{moneyCents(unitCents(bySku.get(l.sku)!.price, l.sub) * l.qty)}</strong></li>)}</ul>
          <dl>
            <div><dt>{t(c + 'sub')}</dt><dd>{moneyCents(total)}</dd></div>
            <div><dt>{t(c + 'shipping')}</dt><dd>{SHOP.shippingUsd === null ? t(c + 'calc') : moneyCents(SHOP.shippingUsd * 100)}</dd></div>
            <div><dt>{t(c + 'tax')}</dt><dd>{t(c + 'calc')}</dd></div>
            <div className="tot"><dt>{t(c + 'total')}</dt><dd>{moneyCents(total + (SHOP.shippingUsd ?? 0) * 100)}</dd></div>
          </dl>
        </div>
      </aside>
    </div>
  );
}
