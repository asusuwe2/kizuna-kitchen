'use client';

import { useEffect, useState } from 'react';
import { ShoppingBagIcon } from 'lucide-react';
import { useCart, cartCount } from '@/stores/cart';
import { useUI } from '@/stores/ui';
import { formatIDR, calcTotals, menus } from '@kizuna/shared';

export function MobileCartBar() {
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
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card px-4 py-3 md:hidden">
      <button type="button" onClick={() => setOpen(true)} className="flex w-full items-center justify-between gap-3">
        <span className="flex items-center gap-2">
          <span className="grid size-9 place-items-center rounded-[0.2rem] bg-vermilion text-[#f8f5ee]">
            <ShoppingBagIcon className="size-4" />
          </span>
          <span className="text-sm font-semibold">{count} item</span>
        </span>
        <span className="font-roman text-[1.15rem] text-indigo">{formatIDR(totals.total)}</span>
      </button>
    </div>
  );
}