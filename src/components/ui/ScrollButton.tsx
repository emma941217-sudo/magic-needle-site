'use client';
import type { ReactNode } from 'react';

/** Smooth-scrolls to an element on the same page. `setSelect` can also pre-select the first <select> inside the target. */
export function ScrollButton({ target, setSelect, className, children }: { target: string; setSelect?: string; className?: string; children: ReactNode }) {
  return (
    <button type="button" className={className} onClick={() => {
      const el = document.getElementById(target);
      if (!el) return;
      if (setSelect) { const sel = el.querySelector('select'); if (sel) { sel.value = setSelect; sel.dispatchEvent(new Event('change', { bubbles: true })); } }
      el.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    }}>{children}</button>
  );
}
