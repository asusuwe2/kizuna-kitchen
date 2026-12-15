'use client';

import { useEffect, useMemo, useState } from 'react';
import { SearchIcon, RotateCcwIcon } from 'lucide-react';
import { useCart } from '@/stores/cart';
import { useUI } from '@/stores/ui';
import { menus, formatIDR } from '@kizuna/shared';
import { Link } from '@/i18n/navigation';

type HistoryItem = { id: string; items: { id: string; qty: number }[]; outletName: string; total: number; createdAt: string };

export function OrderHistory() {
  const { setQty, clear } = useCart();
  const setCartOpen = useUI((state) => state.setCartOpen);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [query, setQuery] = useState('');

  useEffect(() => {
    try {
      setHistory(JSON.parse(localStorage.getItem('kk_order_history') ?? '[]'));
    } catch {}
  }, []);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return history;
    return history.filter((order) => (order.id + ' ' + order.outletName).toLowerCase().includes(needle));
  }, [history, query]);

  function reorder(order: HistoryItem) {
    clear();
    for (const line of order.items) {
      const item = menus.find((menu) => menu.id === line.id);
      if (item) setQty(line.id, line.qty);
    }
    setCartOpen(true);
  }

  if (history.length === 0) {
    return <p className="py-10 text-center text-muted-foreground">Belum ada riwayat pesanan.</p>;
  }

  return (
    <div className="space-y-4">
      <label className="flex items-center gap-2.5 rounded-[0.3rem] border border-border bg-card px-4 py-2.5">
        <SearchIcon className="size-4 shrink-0 text-gold" />
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Cari kode/outlet…"
          className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground/70"
        />
      </label>

      <ul className="divide-y divide-foreground/10">
        {filtered.map((order) => (
          <li key={order.id} className="py-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-medium tracking-[0.08em]">{order.id}</p>
                <p className="text-[0.72rem] text-muted-foreground">
                  {order.outletName} · {new Date(order.createdAt).toLocaleDateString('id-ID')}
                </p>
                <p className="mt-1 text-sm text-gold">{formatIDR(order.total)}</p>
              </div>
              <button
                type="button"
                onClick={() => reorder(order)}
                className="inline-flex items-center gap-1.5 rounded-[0.2rem] border border-border px-3 py-1.5 text-[0.62rem] font-medium tracking-[0.16em] text-foreground uppercase transition-colors hover:border-hinoki/45 hover:bg-secondary/30"
              >
                <RotateCcwIcon className="size-3.5" /> Pesan lagi
              </button>
            </div>
          </li>
        ))}
      </ul>
      {filtered.length === 0 && <p className="py-6 text-center text-muted-foreground">Tidak ada hasil.</p>}
    </div>
  );
}