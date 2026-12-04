'use client';
import type { ReactNode } from 'react';
import { useUi } from '@/stores/ui';

/** Opens the shared purchase dialog for an item in the purchasables table (packages, plans, courses, bundle). */
export function BuyButton({ item, className, children }: { item: string; className?: string; children: ReactNode }) {
  const openBuy = useUi((s) => s.openBuy);
  return <button type="button" className={className} onClick={() => openBuy(item)}>{children}</button>;
}
