'use client';

import { useEffect, useMemo, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { useMutation } from '@tanstack/react-query';
import { CheckIcon } from 'lucide-react';
import { toast } from 'sonner';
import {
  calcTotals,
  checkoutSchema,
  formatIDR,
  menus,
  outlets,
  type CheckoutInput,
  type Totals
} from '@kizuna/shared';
import { useCart } from '@/stores/cart';
import { useSession } from '@/stores/session';
import { useUI } from '@/stores/ui';
import { api } from '@/lib/api';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { sakuraBurst } from '@/lib/sakura';
import { playSuccessSound } from '@/lib/sound';

interface OrderResult {
  orderId: string;
  totals: Totals;
  outletName: string;
  pointsEarned: number;
  mode: 'midtrans' | 'cash';
}

interface ApiOrder {
  id: string;
  totals: Totals;
  outletName: string;
  status: string;
}

const PAYMENT_METHODS = ['QRIS', 'Virtual Account', 'E-wallet', 'Kartu kredit', 'Tunai di kasir'] as const;
const ORDER_TYPES = [
  { value: 'dine-in', label: 'Dine-in' },
  { value: 'takeaway', label: 'Takeaway' },
] as const;

export function CheckoutDialog() {
  const t = useTranslations('checkout');
  const tCart = useTranslations('cart');
  const open = useUI((state) => state.checkoutOpen);
  const setOpen = useUI((state) => state.setCheckoutOpen);
  const { items, clear } = useCart();
  const member = useSession((state) => state.member);
  const locale = useLocale();

  const [promoValid, setPromoValid] = useState(false);
  const [promoHint, setPromoHint] = useState<'idle' | 'valid' | 'invalid'>('idle');
  const [usePoints, setUsePoints] = useState(false);
  const [order, setOrder] = useState<OrderResult | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [preferredPayment, setPreferredPayment] = useState<(typeof PAYMENT_METHODS)[number]>(PAYMENT_METHODS[0]);

  useEffect(() => {
    try {
      const stored = localStorage.getItem('kk-last-payment');
      if (stored && PAYMENT_METHODS.includes(stored as (typeof PAYMENT_METHODS)[number])) {
        setPreferredPayment(stored as (typeof PAYMENT_METHODS)[number]);
      }
    } catch {}
  }, []);

  const lines = useMemo(
    () =>
      Object.entries(items)
        .map(([id, qty]) => ({ item: menus.find((menu) => menu.id === id), qty }))
        .filter((line): line is { item: (typeof menus)[number]; qty: number } => Boolean(line.item)),
    [items]
  );

  const totals = calcTotals({
    lines: lines.map((line) => ({ price: line.item.price, qty: line.qty })),
    promoValid,
    usePoints
  });

  useEffect(() => {
    if (!open) {
      setOrder(null);
      setErrors({});
      setPromoHint('idle');
      setPromoValid(false);
      setUsePoints(false);
    }
  }, [open]);

  const mutation = useMutation({
    mutationFn: async (payload: CheckoutInput) => {
      const created = await api<ApiOrder>('/orders', { method: 'POST', body: payload });

      try {
        const history = JSON.parse(localStorage.getItem('kk_order_history') ?? '[]');
        history.unshift({
          id: created.id,
          items: payload.lines,
          outletName: created.outletName,
          total: created.totals.total,
          createdAt: new Date().toISOString()
        });
        localStorage.setItem('kk_order_history', JSON.stringify(history.slice(0, 20)));
      } catch {}

      if (payload.paymentMethod === 'Tunai di kasir') {
        return {
          order: {
            orderId: created.id,
            totals: created.totals,
            outletName: created.outletName,
            pointsEarned: created.totals.pointsEarned,
            mode: 'cash' as const
          },
          redirect: null
        };
      }

      const snap = await api<{ redirect_url: string }>('/payments/midtrans/snap', {
        method: 'POST',
        body: {
          orderId: created.id,
          finishUrl: `${window.location.origin}/${locale}/order/${created.id}`
        }
      });

      return { order: null, redirect: snap.redirect_url };
    },
    onSuccess: ({ order: result, redirect }) => {
      clear();
      if (redirect) {
        window.location.assign(redirect);
        return;
      }
      if (result) setOrder(result);
      sakuraBurst(22);
      playSuccessSound();
    },
    onError: (error: Error) => {
      toast.error(error.message);
    }
  });

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const payload = {
      orderType: form.get('orderType'),
      outletCode: form.get('outletCode'),
      promoCode: (form.get('promoCode') as string) || undefined,
      usePoints: usePoints && Boolean(member),
      paymentMethod: form.get('paymentMethod'),
      name: form.get('name'),
      email: form.get('email'),
      lines: lines.map((line) => ({ id: line.item.id, qty: line.qty }))
    };

    const parsed = checkoutSchema.safeParse(payload);
    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? 'form');
        nextErrors[key] ??= issue.message;
      }
      setErrors(nextErrors);
      return;
    }
    setErrors({});
    try { localStorage.setItem('kk-last-payment', String(parsed.data.paymentMethod)); } catch {}
    mutation.mutate(parsed.data);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-w-lg p-0">
        {order ? (
          <>
            <DialogHeader className="items-center pt-10 text-center">
              <div className="mb-2 grid size-14 place-items-center border border-matcha text-matcha">
                <CheckIcon className="size-7" />
              </div>
              <DialogTitle>{order.mode === 'cash' ? t('received') : t('success')}</DialogTitle>
              <DialogDescription>
                {t('order')} {order.orderId} · {order.outletName}
              </DialogDescription>
            </DialogHeader>
            <div className="px-6 pb-6">
              <div className="space-y-1 text-sm">
                <div className="flex justify-between text-muted-foreground">
                  <span>{t('items')}</span>
                  <span>
                    {lines.reduce((sum, line) => sum + line.qty, 0)} — selesai
                  </span>
                </div>
                <div className="flex items-baseline justify-between border-t border-border pt-2 font-medium">
                  <span>{order.mode === 'cash' ? 'Bayar di kasir' : t('paid')}</span>
                  <span className="font-roman text-[1.2rem] text-indigo">{formatIDR(order.totals.total)}</span>
                </div>
              </div>
              <p className="mt-3 text-xs text-muted-foreground">
                {order.mode === 'cash'
                  ? 'Tunjukkan kode ini di kasir. Poin ditambahkan setelah pembayaran.'
                  : `+${order.pointsEarned} ${t('pointsEarned')}`}
              </p>
              <p className="mt-3 text-[0.72rem] text-muted-foreground">
                Pembayaran online diproses oleh Midtrans. Status pesanan diperbarui otomatis lewat webhook.
              </p>
              <Button className="mt-6 w-full" onClick={() => setOpen(false)}>
                {t('done')}
              </Button>
              <p className="mt-3 text-center text-[0.72rem] text-muted-foreground">{t('receiptNote')}</p>
            </div>
          </>
        ) : (
          <>
            <DialogHeader>
              <p className="text-xs font-semibold tracking-[0.28em] text-gold uppercase">Checkout</p>
              <DialogTitle>{t('title')}</DialogTitle>
              <DialogDescription>{t('simulation')}</DialogDescription>
            </DialogHeader>

            <form onSubmit={onSubmit} className="space-y-4 px-6 pb-6" noValidate>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="name">Nama</Label>
                  <Input id="name" name="name" placeholder="Nama lengkap" aria-invalid={Boolean(errors.name)} required />
                  {errors.name && <p className="text-xs text-destructive">{errors.name}</p>}
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" name="email" type="email" placeholder="nama@email.com" aria-invalid={Boolean(errors.email)} required />
                  {errors.email && <p className="text-xs text-destructive">{errors.email}</p>}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="orderType">{t('orderType')}</Label>
                  <Select id="orderType" name="orderType" defaultValue="dine-in">
                    {ORDER_TYPES.map((type) => (
                      <option key={type.value} value={type.value}>
                        {type.label}
                      </option>
                    ))}
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="outletCode">{t('outlet')}</Label>
                  <Select id="outletCode" name="outletCode" defaultValue={outlets[0].code}>
                    {outlets.map((outlet) => (
                      <option key={outlet.code} value={outlet.code}>
                        {outlet.mall}
                      </option>
                    ))}
                  </Select>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="promoCode">{t('promo')}</Label>
                <div className="flex gap-2">
                  <Input id="promoCode" name="promoCode" placeholder="KIZUNA10" className="uppercase" />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      const input = document.getElementById('promoCode') as HTMLInputElement | null;
                      const valid = (input?.value ?? '').trim().toUpperCase() === 'KIZUNA10';
                      setPromoValid(valid);
                      setPromoHint(valid ? 'valid' : 'invalid');
                    }}
                  >
                    {t('apply')}
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground">
                  {promoHint === 'valid' ? t('promoApplied') : promoHint === 'invalid' ? t('promoInvalid') : t('promoHint')}
                </p>
              </div>

              {member && (
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={usePoints}
                    onChange={(event) => setUsePoints(event.target.checked)}
                    className="size-4 accent-[var(--primary)]"
                  />
                  {t('usePoints')} — {member.points} poin
                </label>
              )}

              <fieldset className="space-y-2">
                <legend className="mb-1 text-sm font-semibold">{t('payment')}</legend>
                {PAYMENT_METHODS.map((method, index) => (
                  <label
                    key={method}
                    className="flex cursor-pointer items-center justify-between rounded-[0.25rem] border border-border bg-card px-4 py-3 text-sm transition-colors has-[:checked]:border-indigo/60 has-[:checked]:bg-secondary/40"
                  >
                    <span className="flex items-center gap-3">
                      <input type="radio" name="paymentMethod" value={method} checked={method === preferredPayment} onChange={() => setPreferredPayment(method)} className="accent-[var(--primary)]" />
                      <span className="font-medium">{method}</span>
                    </span>
                    <span className="text-xs text-muted-foreground">{index === 0 ? 'Scan & bayar' : 'Midtrans'}</span>
                  </label>
                ))}
              </fieldset>

              <div className="space-y-1 rounded-[0.25rem] border border-border bg-secondary/25 p-4 text-sm">
                <div className="flex justify-between text-muted-foreground">
                  <span>{tCart('subtotal')}</span>
                  <span>{formatIDR(totals.subtotal)}</span>
                </div>
                {totals.promoDiscount > 0 && (
                  <div className="flex justify-between text-matcha">
                    <span>Promo</span>
                    <span>−{formatIDR(totals.promoDiscount)}</span>
                  </div>
                )}
                {totals.pointsDiscount > 0 && (
                  <div className="flex justify-between text-matcha">
                    <span>Poin</span>
                    <span>−{formatIDR(totals.pointsDiscount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-muted-foreground">
                  <span>{tCart('tax')}</span>
                  <span>{formatIDR(totals.tax)}</span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <span>{tCart('service')}</span>
                  <span>{formatIDR(totals.service)}</span>
                </div>
                <div className="flex items-baseline justify-between border-t border-border pt-2 text-sm font-medium">
                  <span>{tCart('total')}</span>
                  <span className="font-roman text-[1.2rem] text-indigo">{formatIDR(totals.total)}</span>
                </div>
              </div>

              <Button type="submit" className="w-full" disabled={mutation.isPending || lines.length === 0}>
                {mutation.isPending ? t('processing') : `${t('pay')} ${formatIDR(totals.total)}`}
              </Button>
              <p className="text-center text-[0.72rem] text-muted-foreground">{t('simulation')}</p>
            </form>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
