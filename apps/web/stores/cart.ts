'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface CartState {
  items: Record<string, number>;
  add: (id: string) => void;
  remove: (id: string) => void;
  setQty: (id: string, qty: number) => void;
  clear: () => void;
}

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      items: {},
      add: (id) => set((state) => ({ items: { ...state.items, [id]: (state.items[id] ?? 0) + 1 } })),
      remove: (id) =>
        set((state) => {
          const next = { ...state.items };
          delete next[id];
          return { items: next };
        }),
      setQty: (id, qty) =>
        set((state) => {
          const next = { ...state.items };
          if (qty <= 0) delete next[id];
          else next[id] = Math.min(qty, 99);
          return { items: next };
        }),
      clear: () => set({ items: {} })
    }),
    { name: 'kk-cart', version: 1 }
  )
);

export function cartCount(items: Record<string, number>): number {
  return Object.values(items).reduce((sum, qty) => sum + qty, 0);
}
