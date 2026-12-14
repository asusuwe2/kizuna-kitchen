'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { useLocale, useTranslations } from 'next-intl';
import { FlameIcon, HeartIcon } from 'lucide-react';
import type { MenuItem } from '@kizuna/shared';
import { formatIDR } from '@kizuna/shared';
import { AddToCart } from '@/components/add-to-cart';
import { useFavorites } from '@/stores/favorites';
import { sakuraBurst } from '@/lib/sakura';
import { cn } from '@/lib/utils';

export function MenuCard({ item, onDetail }: { item: MenuItem; onDetail?: (item: MenuItem) => void }) {
  const locale = useLocale() as 'id' | 'en' | 'ja';
  const t = useTranslations('common');
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const favorites = useFavorites((state) => state.ids);
  const toggleFavorite = useFavorites((state) => state.toggle);
  const favorite = mounted ? favorites.includes(item.id) : false;

  return (
    <article className="card-lift group relative flex h-full flex-col overflow-hidden border border-border bg-card">
      <div className="relative aspect-[5/4] overflow-hidden bg-secondary">
        <Image
          src={`/img/${item.img}`}
          alt={item.name[locale]}
          fill
          sizes="(max-width: 768px) 90vw, (max-width: 1200px) 45vw, 360px"
          className="object-cover transition-transform duration-[1600ms] ease-[cubic-bezier(0.25,0.46,0.45,0.94)] group-hover:scale-[1.03]"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/5" />

        <div className="absolute top-3.5 left-3.5 flex flex-wrap items-center gap-2">
          <span className="hanko px-2 py-1 text-[0.44rem] font-medium tracking-[0.16em] uppercase">
            {t('halal')}
          </span>
          {item.popular && (
            <span className="border border-[#f8f5ee]/25 bg-black/35 px-2 py-1 text-[0.46rem] tracking-[0.18em] text-[#f8f5ee]/90 uppercase backdrop-blur-sm">
              {t('popular')}
            </span>
          )}
          {item.spicy > 0 && (
            <span className="flex items-center gap-1 text-[0.58rem] text-[#f8f5ee]/90">
              <FlameIcon className="size-3" /> {item.spicy}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => {
            toggleFavorite(item.id);
            if (!favorite) sakuraBurst(10);
          }}
          aria-pressed={favorite}
          aria-label={`${t('favorite')}: ${item.name[locale]}`}
          className="absolute top-3 right-3 grid size-9 place-items-center rounded-full border border-[#f8f5ee]/20 bg-black/25 text-[#f8f5ee]/85 backdrop-blur-sm transition-colors hover:text-vermilion"
        >
          <HeartIcon className={cn('size-4', favorite && 'fill-current text-vermilion')} />
        </button>

        <span className="absolute bottom-3.5 left-3.5 font-serif text-[0.66rem] tracking-[0.18em] text-[#f8f5ee]/85">
          {item.name.ja}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-serif text-[1.08rem] leading-snug">{item.name[locale]}</h3>
        <p className="mt-2 line-clamp-2 flex-1 text-[0.78rem] leading-6 text-muted-foreground">{item.desc[locale]}</p>

        <div className="mt-4 flex items-end justify-between gap-3 border-t border-border pt-4">
          <span className="font-roman text-[1.15rem] tracking-[0.02em] text-indigo">
            {formatIDR(item.price)}
          </span>
          <div className="flex items-center gap-3">
            {onDetail && (
              <button
                type="button"
                onClick={() => onDetail(item)}
                className="text-[0.58rem] tracking-[0.18em] text-muted-foreground uppercase transition-colors hover:text-hinoki"
              >
                {t('details')}
              </button>
            )}
            <AddToCart id={item.id} name={item.name[locale]} image={`/img/${item.img}`} />
          </div>
        </div>
      </div>
    </article>
  );
}
