'use client';

import Image from 'next/image';
import { useLocale, useTranslations } from 'next-intl';
import { MinusIcon, PlusIcon, ShoppingBagIcon } from 'lucide-react';
import { toast } from 'sonner';
import { calcTotals, formatIDR, menus } from '@kizuna/shared';
import { useCart } from '@/stores/cart';
import { useUI } from '@/stores/ui';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Link } from '@/i18n/navigation';

export function CartDrawer() {
  const locale = useLocale() as 'id' | 'en' | 'ja';
  const t = useTranslations('cart');
  const tCommon = useTranslations('common');
  const tNav = useTranslations('nav');
  const open = useUI((state) => state.cartOpen);
  const setOpen = useUI((state) => state.setCartOpen);
  const setCheckoutOpen = useUI((state) => state.setCheckoutOpen);
  const { items, setQty, remove } = useCart();

  const lines = Object.entries(items)
    .map(([id, qty]) => ({ item: menus.find((menu) => menu.id === id), qty }))
    .filter((line): line is { item: (typeof menus)[number]; qty: number } => Boolean(line.item));

  const totals = calcTotals({ lines: lines.map((line) => ({ price: line.item.price, qty: line.qty })) });

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetContent className="gap-0 p-0">
        <SheetHeader>
          <SheetTitle>{t('title')}</SheetTitle>
        </SheetHeader>

        {lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
            <div className="grid size-16 place-items-center rounded-[0.25rem] border border-hinoki/40 font-serif text-2xl text-hinoki">
              絆
            </div>
            <p className="font-serif text-lg">{t('emptyTitle')}</p>
            <p className="text-sm text-muted-foreground">{t('emptyBody')}</p>
            <Button asChild variant="outline" size="sm" className="mt-2">
              <Link href="/menu" onClick={() => setOpen(false)}>
                {tNav('menu')}
              </Link>
            </Button>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-6 py-2">
              {lines.map(({ item, qty }) => (
                <div key={item.id} className="flex items-center gap-4 border-b py-4 last:border-0">
                  <div className="relative size-16 shrink-0 overflow-hidden border">
                    <Image src={`/img/${item.img}`} alt={item.name[locale]} fill sizes="64px" className="object-cover" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{item.name[locale]}</p>
                    <p className="font-roman text-[0.82rem] tracking-[0.02em] text-muted-foreground">{formatIDR(item.price)}</p>
                    <div className="mt-2 inline-flex items-center border">
                      <button
                        type="button"
                        aria-label={`${tCommon('add')} ${item.name[locale]}`}
                        className="grid size-7 place-items-center"
                        onClick={() => setQty(item.id, qty - 1)}
                      >
                        <MinusIcon className="size-3.5" />
                      </button>
                      <span className="min-w-6 text-center text-xs font-semibold">{qty}</span>
                      <button
                        type="button"
                        aria-label={`${tCommon('add')} ${item.name[locale]}`}
                        className="grid size-7 place-items-center"
                        onClick={() => setQty(item.id, qty + 1)}
                      >
                        <PlusIcon className="size-3.5" />
                      </button>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-roman text-[0.98rem] tracking-[0.02em]">{formatIDR(item.price * qty)}</p>
                    <button
                      type="button"
                      className="mt-2 text-[0.72rem] underline underline-offset-2"
                      onClick={() => {
                        remove(item.id);
                        toast(item.name[locale], {
                          description: t('remove'),
                          action: { label: 'Undo', onClick: () => useCart.getState().setQty(item.id, qty) }
                        });
                      }}
                    >
                      {t('remove')}
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t border-border bg-card px-6 py-5">
              <div className="space-y-1 text-sm text-muted-foreground">
                <div className="flex justify-between">
                  <span>{t('subtotal')}</span>
                  <span>{formatIDR(totals.subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span>{t('tax')}</span>
                  <span>{formatIDR(totals.tax)}</span>
                </div>
                <div className="flex justify-between">
                  <span>{t('service')}</span>
                  <span>{formatIDR(totals.service)}</span>
                </div>
                <div className="mt-2 flex items-baseline justify-between border-t border-border pt-2 text-sm font-medium text-foreground">
                  <span>{t('total')}</span>
                  <span className="font-roman text-[1.2rem] text-indigo">{formatIDR(totals.total)}</span>
                </div>
              </div>
              <Button
                className="mt-4 w-full"
                onClick={() => {
                  setOpen(false);
                  setCheckoutOpen(true);
                }}
              >
                <ShoppingBagIcon /> Lanjut ke pembayaran
              </Button>
              <p className="mt-3 text-center text-[0.72rem] text-muted-foreground">Pembayaran aman melalui Midtrans.</p>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
