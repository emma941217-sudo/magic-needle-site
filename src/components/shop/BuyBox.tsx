'use client';
import { useState } from 'react';
import type { Lang } from '@/i18n/config';
import type { Dict } from '@/i18n/translate';
import { useT } from '@/i18n/use-t';
import { SHOP } from '@/config/site';
import { money, moneyCents } from '@/lib/format';
import { unitCents } from '@/lib/pricing';
import { useCart } from '@/stores/cart';
import { useUi } from '@/stores/ui';

export function BuyBox({ lang, dict, fallback, sku, price, sizes, subscribable }: { lang: Lang; dict: Dict; fallback: Dict; sku: number; price: number; sizes?: string[]; subscribable: boolean }) {
  const t = useT(lang, dict, fallback);
  const add = useCart((s) => s.add);
  const openCart = useUi((s) => s.openCart);
  const [size, setSize] = useState('');
  const [sizeError, setSizeError] = useState(false);
  const [qty, setQty] = useState(1);
  const [mode, setMode] = useState<'once' | 'sub'>('once');
  const [weeks, setWeeks] = useState(4);
  const p = 'shop.pdp.';

  return (
    <div className="buy-form">
      {sizes && (
        <div className="field">
          <label htmlFor="pdp-size">{t(p + 'size')}</label>
          <select id="pdp-size" value={size} aria-invalid={sizeError || undefined} onChange={(e) => { setSize(e.target.value); setSizeError(false); }}>
            <option value="">{t(p + 'pickSize')}</option>{sizes.map((z) => <option key={z}>{z}</option>)}
          </select>
          <span className="form-note" id="size-msg" role="alert">{sizeError ? t(p + 'pickSize') : ''}</span>
        </div>
      )}
      <div className="field"><label htmlFor="pdp-qty">{t(p + 'qty')}</label>
        <select id="pdp-qty" value={qty} onChange={(e) => setQty(Number(e.target.value))}>{Array.from({ length: 10 }, (_, i) => <option key={i + 1}>{i + 1}</option>)}</select></div>
      {subscribable && (
        <fieldset className="mode">
          <legend className="sr-only">{t(p + 'once')}</legend>
          <label className={`opt${mode === 'once' ? ' on' : ''}`}><input type="radio" name="mode" checked={mode === 'once'} onChange={() => setMode('once')} /><span className="opt-body"><strong>{t(p + 'once')}</strong></span><span className="opt-price">{money(price)}</span></label>
          <label className={`opt${mode === 'sub' ? ' on' : ''}`}><input type="radio" name="mode" checked={mode === 'sub'} onChange={() => setMode('sub')} /><span className="opt-body"><strong>{t(p + 'subscribe')}</strong><span>{t(p + 'save')} {SHOP.subscriptionDiscountPct}%. {t(p + 'subNote')}</span></span><span className="opt-price">{moneyCents(unitCents(price, 1))}</span></label>
          {mode === 'sub' && (
            <div className="sub-opts"><label htmlFor="pdp-every">{t(p + 'every')}</label>
              <select id="pdp-every" value={weeks} onChange={(e) => setWeeks(Number(e.target.value))}>{SHOP.subscriptionIntervalsWeeks.map((n) => <option key={n} value={n}>{n} {t(p + 'weeks')}</option>)}</select></div>
          )}
        </fieldset>
      )}
      <button type="button" className="btn btn-primary" onClick={() => {
        if (sizes && !size) { setSizeError(true); document.getElementById('pdp-size')?.focus(); return; }
        add({ sku, size, qty, sub: subscribable && mode === 'sub' ? weeks : 0 });
        openCart();
      }}>{t(p + 'add')}</button>
    </div>
  );
}
