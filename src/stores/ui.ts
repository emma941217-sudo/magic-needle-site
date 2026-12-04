'use client';
import { create } from 'zustand';

/** Which modal is open. Dialogs render once in the layout and read from here. */
interface UiState {
  login: boolean;
  cart: boolean;
  /** key into the purchasables table, e.g. 'p5', 'fm30', 'course-3', 'bundle' */
  buy: string | null;
  openLogin: () => void;
  openCart: () => void;
  openBuy: (id: string) => void;
  closeAll: () => void;
  close: (which: 'login' | 'cart' | 'buy') => void;
}

export const useUi = create<UiState>((set) => ({
  login: false,
  cart: false,
  buy: null,
  openLogin: () => set({ login: true }),
  openCart: () => set({ cart: true }),
  openBuy: (id) => set({ buy: id }),
  closeAll: () => set({ login: false, cart: false, buy: null }),
  close: (which) => set(which === 'buy' ? { buy: null } : { [which]: false } as Partial<UiState>),
}));
