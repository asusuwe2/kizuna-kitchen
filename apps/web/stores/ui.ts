'use client';

import { create } from 'zustand';

interface UIState {
  cartOpen: boolean;
  searchOpen: boolean;
  checkoutOpen: boolean;
  setCartOpen: (open: boolean) => void;
  setSearchOpen: (open: boolean) => void;
  setCheckoutOpen: (open: boolean) => void;
}

export const useUI = create<UIState>((set) => ({
  cartOpen: false,
  searchOpen: false,
  checkoutOpen: false,
  setCartOpen: (cartOpen) => set({ cartOpen }),
  setSearchOpen: (searchOpen) => set({ searchOpen }),
  setCheckoutOpen: (checkoutOpen) => set({ checkoutOpen })
}));
