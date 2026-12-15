'use client';

import { useEffect, useState } from 'react';
import { CheckIcon, ClockIcon, XIcon } from 'lucide-react';
import { formatIDR, type Totals } from '@kizuna/shared';
import { api } from '@/lib/api';
import { useSession } from '@/stores/session';
import { Link } from '@/i18n/navigation';
import { Button } from '@/components/ui/button';

interface OrderStatus {
  id: string;
  status: 'pending_payment' | 'paid' | 'preparing' | 'ready' | 'completed' | 'cancelled';
  outletName: string;
  totals: Totals;
  paymentMethod: string;
  paymentType: string | null;
  createdAt: string;
}

const LABEL: Record<OrderStatus['status'], { title: string; body: string }> = {
  pending_payment: {
    title: 'Menunggu pembayaran',
    body: 'Selesaikan pembayaran di Midtrans. Halaman ini diperbarui otomatis setelah webhook diterima.'
  },
  paid: { title: 'Pembayaran diterima', body: 'Pesanan diteruskan ke dapur outlet. Simpan kode pesanan ini.' },
  preparing: { title: 'Sedang disiapkan', body: 'Dapur sedang menyiapkan pesanan Anda.' },
  ready: { title: 'Siap diambil', body: 'Pesanan siap. Tunjukkan kode pesanan di kasir.' },
  completed: { title: 'Selesai', body: 'Terima kasih. Semoga meal ini mempererat ikatan Anda.' },
  cancelled: { title: 'Pembayaran dibatalkan', body: 'Pesanan dibatalkan atau kedaluwarsa. Silakan buat pesanan baru.' }
};

export function OrderStatusView({ orderId }: { orderId: string }) {
  const [order, setOrder] = useState<OrderStatus | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(15 * 60);
  const addPoints = useSession((state) => state.addPoints);

  useEffect(() => {
    let active = true;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const load = async () => {
      try {
        const data = await api<OrderStatus>(`/orders/${encodeURIComponent(orderId)}/status`);
        if (!active) return;
        setOrder(data);
        setError(null);
        if (data.status === 'pending_payment') {
          timer = setTimeout(load, 3000);
        }
      } catch {
        if (!active) return;
        setError('Status pesanan belum dapat dimuat. Coba muat ulang halaman ini.');
        timer = setTimeout(load, 5000);
      }
    };

    void load();
    return () => {
      active = false;
      if (timer) clearTimeout(timer);
    };
  }, [orderId]);

  useEffect(() => {
    if (!order || order.status !== 'pending_payment') return;
    const created = new Date(order.createdAt).getTime();
    const tick = () => {
      const elapsed = Math.floor((Date.now() - created) / 1000);
      const left = Math.max(0, 15 * 60 - elapsed);
      setSecondsLeft(left);
      if (left === 0) {
        api(`/orders/${encodeURIComponent(orderId)}/status`, { method: 'POST', body: { status: 'cancelled' } }).catch(() => undefined);
      }
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [order, orderId]);

  useEffect(() => {
    if (order?.status !== 'paid') return;
    const key = `kk-points-${order.id}`;
    if (localStorage.getItem(key)) return;
    addPoints(order.totals.pointsEarned);
    localStorage.setItem(key, '1');
  }, [order, addPoints]);

  if (!order) {
    return (
      <div className="mx-auto max-w-md rounded-[0.5rem] border border-border bg-card px-8 py-12 text-center">
        <ClockIcon className="mx-auto size-6 animate-pulse text-gold" />
        <p className="mt-4 text-sm text-muted-foreground">{error ?? 'Memuat status pesanan…'}</p>
      </div>
    );
  }

  const meta = LABEL[order.status];
  const icon =
    order.status === 'cancelled' ? (
      <XIcon className="size-7" />
    ) : order.status === 'pending_payment' ? (
      <ClockIcon className="size-7 animate-pulse" />
    ) : (
      <CheckIcon className="size-7" />
    );

  return (
    <div className="mx-auto max-w-xl">
      <div className="rounded-[0.5rem] border border-border bg-card p-7 sm:p-9">
        <div className="flex items-start gap-4">
          <span
            className={`grid size-14 shrink-0 place-items-center border ${
              order.status === 'cancelled' ? 'border-vermilion text-vermilion' : 'border-indigo text-indigo'
            }`}
          >
            {icon}
          </span>
          <div>
            <p className="eyebrow text-[0.56rem]">注文 · Pesanan</p>
            <h2 className="mt-2 font-serif text-2xl leading-tight">{meta.title}</h2>
            <p className="mt-2 text-[0.82rem] leading-7 text-muted-foreground">{meta.body}</p>
          </div>
        </div>

        <dl className="mt-7 divide-y divide-border border-y border-border text-sm">
          <div className="flex justify-between gap-4 py-3">
            <dt className="text-muted-foreground">Kode pesanan</dt>
            <dd className="font-medium tracking-[0.08em]">{order.id}</dd>
          </div>
          <div className="flex justify-between gap-4 py-3">
            <dt className="text-muted-foreground">Outlet</dt>
            <dd>{order.outletName}</dd>
          </div>
          <div className="flex justify-between gap-4 py-3">
            <dt className="text-muted-foreground">Pembayaran</dt>
            <dd>
              {order.paymentMethod}
              {order.paymentType ? ` · ${order.paymentType}` : ''}
            </dd>
          </div>
          <div className="flex justify-between gap-4 py-3 text-base font-medium">
            <dt>Total</dt>
            <dd>{formatIDR(order.totals.total)}</dd>
          </div>
        </dl>

        <div className="mt-6 flex flex-wrap gap-2">
          {order.status === 'pending_payment' && (
            <>
              <Button size="sm" variant="outline" onClick={async () => {
                try {
                  const snap = await api<{ redirect_url: string }>('/payments/midtrans/snap', { method: 'POST', body: { orderId: order.id, finishUrl: `${window.location.origin}/id/order/${order.id}` } });
                  window.location.assign(snap.redirect_url);
                } catch (e) {
                  alert(e instanceof Error ? e.message : 'Gagal retry');
                }
              }}>Retry pembayaran</Button>
              <span className="self-center text-xs text-muted-foreground">Auto-cancel dalam {Math.floor(secondsLeft / 60)}:{String(secondsLeft % 60).padStart(2, '0')}</span>
            </>
          )}
          <Button size="sm" variant="ghost" className="text-vermilion" onClick={() => alert('Refund diminta (lokal)')}>Refund</Button>
          <Button size="sm" variant="ghost" onClick={() => alert('Rekonsiliasi (lokal)')}>Rekonsiliasi</Button>
          <Button asChild>
            <Link href="/menu">Pesan lagi</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/account">Buka akun</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
