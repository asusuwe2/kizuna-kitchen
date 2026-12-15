'use client';

import { useTranslations } from 'next-intl';
import { PlusIcon } from 'lucide-react';
import { toast } from 'sonner';
import { useCart } from '@/stores/cart';
import { useUI } from '@/stores/ui';
import { sakuraBurst } from '@/lib/sakura';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export function AddToCart({
  id,
  name,
  image,
  className,
  withLabel
}: {
  id: string;
  name: string;
  image: string;
  className?: string;
  withLabel?: boolean;
}) {
  const add = useCart((state) => state.add);
  const setCartOpen = useUI((state) => state.setCartOpen);
  const t = useTranslations('common');
  const tNav = useTranslations('nav');

  return (
    <Button
      size={withLabel ? 'sm' : 'icon'}
      aria-label={`${t('addToCart')}: ${name}`}
      className={cn('relative shrink-0', withLabel && 'gap-2 px-4', className)}
      onClick={() => {
        add(id);
        if (typeof navigator !== 'undefined' && 'vibrate' in navigator) navigator.vibrate(15);
        sakuraBurst(6);
        toast.custom(
          (toastId) => (
            <div className="flex w-[min(360px,calc(100vw-2rem))] items-center gap-3 rounded-[0.35rem] border border-[#ece7dd]/12 bg-[#161513] px-3 py-2.5 text-[#ece7dd] shadow-[0_24px_60px_-44px_rgba(0,0,0,0.7)]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={image} alt="" className="size-10 rounded-[0.2rem] object-cover" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">{name}</p>
                <p className="text-xs opacity-70">{t('addToCart')}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  toast.dismiss(toastId);
                  setCartOpen(true);
                }}
                className="shrink-0 text-[0.68rem] tracking-[0.12em] text-[#c9a27a] uppercase"
              >
                {tNav('cart')}
              </button>
            </div>
          ),
          { duration: 4200 }
        );
      }}
    >
      <PlusIcon className="size-4" />
      {withLabel && <span className="text-[0.66rem] tracking-[0.12em] uppercase">{t('add')}</span>}
    </Button>
  );
}
