'use client';

import { useEffect, useState } from 'react';
import { ShoppingBagIcon } from 'lucide-react';
import { useCart, cartCount } from '@/stores/cart';
import { useUI } from '@/stores/ui';
import { formatIDR, calcTotals, menus } from '@kizuna/shared';

export function StickyCartPanel() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const items = useCart((state) => state.items);
  const setOpen = useUI((state) => state.setCartOpen);
  const count = cartCount(items);
  if (!mounted || count === 0) return null;

  const lines = Object.entries(items)
    .map(([id, qty]) => ({ item: menus.find((menu) => menu.id === id), qty }))
    .filter((line): line is { item: (typeof menus)[number]; qty: number } => Boolean(line.item));
  const totals = calcTotals({ lines: lines.map((line) => ({ price: line.item.price, qty: line.qty })) });

  return (
    <div className="fixed bottom-6 right-6 z-30 hidden w-64 rounded-[0.4rem] border border-border bg-card p-4 shadow-[0_26px_60px_-46px_rgba(28,27,25,0.5)] md:block">
      <p className="text-[0.56rem] tracking-[0.24em] text-gold uppercase">Keranjang</p>
      <div className="mt-2 flex items-center justify-between">
        <span className="text-sm text-muted-foreground">{count} item</span>
        <span className="font-roman text-[1.15rem] text-indigo">{formatIDR(totals.total)}</span>
      </div>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="mt-3 flex w-full items-center justify-center gap-2 rounded-[0.25rem] bg-primary py-2 text-[0.68rem] font-medium tracking-[0.14em] text-primary-foreground uppercase"
      >
        <ShoppingBagIcon className="size-4" /> Buka keranjang
      </button>
    </div>
  );
}