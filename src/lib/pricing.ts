import { SHOP } from '@/config/site';

export interface CartLine { sku: number; size: string; qty: number; /** 0 = one-time, otherwise deliver every N weeks */ sub: number }

export const lineKey = (l: Pick<CartLine, 'sku' | 'size' | 'sub'>) => `${l.sku}|${l.size}|${l.sub}`;

/** Unit price in cents. Subscriptions get the configured discount, rounded to the cent. */
export function unitCents(priceUsd: number, sub: number): number {
  const base = priceUsd * 100;
  return sub ? Math.round((base * (100 - SHOP.subscriptionDiscountPct)) / 100) : base;
}

export function subtotalCents(lines: CartLine[], priceOf: (sku: number) => number): number {
  return lines.reduce((a, l) => a + unitCents(priceOf(l.sku), l.sub) * l.qty, 0);
}
