'use client';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { lineKey, type CartLine } from '@/lib/pricing';

interface CartState {
  lines: CartLine[];
  add: (line: CartLine) => void;
  setQty: (key: string, delta: number) => void;
  remove: (key: string) => void;
  clear: () => void;
}

/** Cart lives in the browser (localStorage) for guests. Once accounts exist, sync it to the server on sign-in. */
export const useCart = create<CartState>()(
  persist(
    (set) => ({
      lines: [],
      add: (line) =>
        set((s) => {
          const hit = s.lines.find((l) => lineKey(l) === lineKey(line));
          if (hit) return { lines: s.lines.map((l) => (l === hit ? { ...l, qty: Math.min(20, l.qty + line.qty) } : l)) };
          return { lines: [...s.lines, line] };
        }),
      setQty: (key, delta) => set((s) => ({ lines: s.lines.map((l) => (lineKey(l) === key ? { ...l, qty: Math.max(1, Math.min(20, l.qty + delta)) } : l)) })),
      remove: (key) => set((s) => ({ lines: s.lines.filter((l) => lineKey(l) !== key) })),
      clear: () => set({ lines: [] }),
    }),
    { name: 'mn-cart', skipHydration: true },
  ),
);
