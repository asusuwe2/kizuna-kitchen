'use client';

import { useDeferredValue, useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import { useLocale, useTranslations } from 'next-intl';
import { useQuery } from '@tanstack/react-query';
import { SearchIcon } from 'lucide-react';
import { categories, menuListSchema, menus, formatIDR, type MenuItem } from '@kizuna/shared';
import { MenuCard } from '@/components/menu-card';
import { AddToCart } from '@/components/add-to-cart';
import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/select';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { cn } from '@/lib/utils';

type SortKey = 'popular' | 'low' | 'high' | 'name';

export function MenuExplorer() {
  const locale = useLocale() as 'id' | 'en' | 'ja';
  const t = useTranslations('menu');
  const tCommon = useTranslations('common');
  const [category, setCategory] = useState('all');
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<SortKey>('popular');
  const [selected, setSelected] = useState<MenuItem | null>(null);
  const [recentIds, setRecentIds] = useState<string[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem('kk_recently_viewed');
      if (raw) setRecentIds(JSON.parse(raw));
    } catch {}
  }, []);

  useEffect(() => {
    if (!selected) return;
    setRecentIds((prev) => {
      const next = [selected.id, ...prev.filter((id) => id !== selected.id)].slice(0, 8);
      try { localStorage.setItem('kk_recently_viewed', JSON.stringify(next)); } catch {}
      return next;
    });
  }, [selected]);

  const { data = menus } = useQuery({
    queryKey: ['menus'],
    queryFn: async () => {
      const response = await fetch('/api/menus');
      if (!response.ok) throw new Error('Gagal memuat menu');
      return menuListSchema.parse(await response.json());
    },
    initialData: menus
  });

  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get('item');
    if (!id) return;
    const match = menus.find((menu) => menu.id === id);
    if (match) setSelected(match);
    window.history.replaceState({}, '', window.location.pathname);
  }, []);

  // Typing stays responsive: filtering the full catalogue runs at low priority.
  const deferredQuery = useDeferredValue(query);

  const filtered = useMemo(() => {
    let items = data.slice();
    if (category !== 'all') items = items.filter((item) => item.cat === category);
    if (deferredQuery.trim()) {
      const needle = deferredQuery.toLowerCase();
      items = items.filter((item) =>
        (item.name[locale] + ' ' + item.name.ja + ' ' + item.desc[locale]).toLowerCase().includes(needle)
      );
    }
    if (sort === 'low') items.sort((a, b) => a.price - b.price);
    else if (sort === 'high') items.sort((a, b) => b.price - a.price);
    else if (sort === 'name') items.sort((a, b) => a.name[locale].localeCompare(b.name[locale]));
    else items.sort((a, b) => Number(b.popular) - Number(a.popular));
    return items;
  }, [data, category, deferredQuery, sort, locale]);

  // Sideways rows: one rail per category, in catalogue order.
  const groups = useMemo(() => {
    const map = new Map<string, MenuItem[]>();
    for (const item of filtered) {
      if (!map.has(item.cat)) map.set(item.cat, []);
      map.get(item.cat)!.push(item);
    }
    return categories
      .filter((entry) => entry.id !== 'all')
      .filter((entry) => map.has(entry.id))
      .map((entry) => ({ id: entry.id, label: entry.label[locale], items: map.get(entry.id)! }));
  }, [filtered, locale]);

  const pairing = selected ? menus.find((menu) => menu.id === selected.pairing) : null;
  const recentItems = useMemo(
    () => recentIds.map((id) => data.find((item) => item.id === id)).filter(Boolean) as MenuItem[],
    [recentIds, data]
  );
  const counts = useMemo(() => {
    const map = new Map<string, number>();
    for (const item of data) map.set(item.cat, (map.get(item.cat) ?? 0) + 1);
    return map;
  }, [data]);

  const categoryOptions = [
    { id: 'all', label: t('allCategories') },
    ...categories.filter((entry) => entry.id !== 'all').map((item) => ({ id: item.id, label: item.label[locale] }))
  ];

  return (
    <>
      <div>
        {/* Controls — search, sort, then a single sideways row of categories */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <label className="flex flex-1 items-center gap-2.5 rounded-[0.3rem] border border-border bg-card px-4 py-2.5">
            <SearchIcon className="size-4 shrink-0 text-gold" />
            <span className="sr-only">{tCommon('search')}</span>
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={t('searchPlaceholder')}
              className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground/70"
            />
          </label>
          <Select value={sort} onChange={(event) => setSort(event.target.value as SortKey)} className="h-10 w-full sm:w-[190px]">
            <option value="popular">{t('sortPopular')}</option>
            <option value="low">{t('sortLow')}</option>
            <option value="high">{t('sortHigh')}</option>
            <option value="name">{t('sortName')}</option>
          </Select>
        </div>

        <nav className="no-scrollbar mt-4 -mx-1 flex gap-2 overflow-x-auto px-1 pb-1" aria-label={t('filter')}>
          {categoryOptions.map((item) => {
            const count = item.id === 'all' ? data.length : counts.get(item.id) ?? 0;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={category === item.id}
                onClick={() => setCategory(item.id)}
                className={cn(
                  'flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-[0.66rem] font-medium tracking-[0.1em] whitespace-nowrap transition-colors',
                  category === item.id
                    ? 'border-indigo/45 bg-indigo/[0.07] text-indigo'
                    : 'border-foreground/10 bg-foreground/[0.025] text-muted-foreground hover:border-foreground/25 hover:text-foreground'
                )}
              >
                {item.label}
                <span className="text-[0.58rem] opacity-55">{count}</span>
              </button>
            );
          })}
        </nav>

        {recentItems.length > 0 && (
          <div className="mt-6">
            <p className="mb-3 text-[0.56rem] tracking-[0.24em] text-muted-foreground uppercase">Baru dilihat</p>
            <div className="no-scrollbar flex gap-3 overflow-x-auto pb-2">
              {recentItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelected(item)}
                  className="flex shrink-0 items-center gap-2 rounded-full border border-border bg-card py-1.5 pr-3 pl-1.5 text-[0.72rem] hover:border-hinoki/45"
                >
                  <span className="relative size-8 overflow-hidden rounded-full">
                    <Image src={`/img/${item.img}`} alt={item.name[locale]} width={32} height={32} className="size-full object-cover" />
                  </span>
                  <span className="max-w-[120px] truncate">{item.name[locale]}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="mt-7 flex items-baseline justify-between border-b border-border pb-3">
          <p className="text-[0.62rem] tracking-[0.22em] text-muted-foreground uppercase" aria-live="polite">
            {filtered.length} {t('results')}
          </p>
          <p className="font-serif text-[0.68rem] tracking-[0.18em] text-gold">Geser ke samping →</p>
        </div>

        {filtered.length === 0 ? (
          <div className="mt-10 rounded-[0.4rem] border border-dashed border-border px-6 py-16 text-center">
            <p className="font-serif text-xl">{t('empty')}</p>
            <p className="mt-1 text-sm text-muted-foreground">{t('emptyHint')}</p>
          </div>
        ) : (
          <div key={`${category}-${sort}`} className="mt-9 animate-[rise_500ms_cubic-bezier(0.22,1,0.36,1)] space-y-11">
            {groups.map((group) => (
              <section key={group.id} aria-label={group.label} className="[content-visibility:auto] [contain-intrinsic-size:auto_420px]">
                <div className="mb-4 flex items-baseline justify-between gap-4">
                  <h2 className="font-serif text-[1.35rem] leading-none">{group.label}</h2>
                  <span className="text-[0.58rem] tracking-[0.2em] text-muted-foreground uppercase">
                    {group.items.length} menu
                  </span>
                </div>
                <div className="no-scrollbar -mx-1 flex snap-x snap-mandatory gap-5 overflow-x-auto px-1 pb-2">
                  {group.items.map((item) => (
                    <div key={item.id} className="w-[268px] shrink-0 snap-start sm:w-[300px]">
                      <MenuCard item={item} onDetail={setSelected} />
                    </div>
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}
      </div>

      <Sheet open={Boolean(selected)} onOpenChange={(open) => !open && setSelected(null)}>
        <SheetContent
          side="right"
          className="max-w-3xl p-0"
          onTouchStart={(event) => {
            (event.currentTarget as HTMLElement).dataset.touchStart = String(event.touches[0]?.clientY ?? 0);
          }}
          onTouchEnd={(event) => {
            const start = Number((event.currentTarget as HTMLElement).dataset.touchStart ?? 0);
            const end = event.changedTouches[0]?.clientY ?? 0;
            if (end - start > 80) setSelected(null);
          }}
        >
          {selected && (
            <div className="grid md:grid-cols-[0.9fr_1.1fr]">
              <div className="relative min-h-[200px] overflow-hidden bg-secondary sm:min-h-[240px] md:min-h-full">
                <Image
                  src={`/img/${selected.img}`}
                  alt={selected.name[locale]}
                  fill
                  sizes="(max-width: 768px) 100vw, 420px"
                  className="object-cover"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/20" />
                <span className="absolute bottom-5 left-5 font-serif text-[0.7rem] tracking-[0.2em] text-[#f8f5ee]/90">
                  {selected.name.ja}
                </span>
                <span className="seal absolute top-4 left-4 size-9 text-xs">献</span>
              </div>

              <div className="p-6 sm:p-7">
                <SheetHeader className="p-0">
                  <p className="eyebrow w-fit text-[0.52rem]">
                    {tCommon('halal')}
                    {selected.cal > 0 ? ` · ${selected.cal} kcal` : ''}
                  </p>
                  <SheetTitle className="mt-3 font-serif text-[1.6rem] leading-tight">{selected.name[locale]}</SheetTitle>
                  <p className="mt-1 text-[0.78rem] text-muted-foreground">{selected.desc[locale]}</p>
                </SheetHeader>

                <div className="mt-5 flex flex-wrap gap-2 text-[0.58rem] tracking-[0.16em] text-muted-foreground uppercase">
                  {selected.veg && <span className="border border-border px-2 py-1">{t('veg')}</span>}
                  {selected.spicy > 0 && <span className="border border-vermilion/40 px-2 py-1 text-vermilion">{t('spicyFilter')} {selected.spicy}</span>}
                  <span className="border border-border px-2 py-1">{selected.nuts ? 'Kacang' : t('nutsFree')}</span>
                </div>

                <div className="mt-6 divide-y divide-border border-y border-border">
                  <details open className="group py-3">
                    <summary className="flex cursor-pointer list-none items-center justify-between text-[0.62rem] tracking-[0.18em] uppercase">
                      {t('story')}
                      <span className="text-gold transition-transform group-open:rotate-45">+</span>
                    </summary>
                    <p className="mt-2 text-[0.8rem] leading-6 text-muted-foreground">{selected.story[locale]}</p>
                  </details>
                  <details className="group py-3">
                    <summary className="flex cursor-pointer list-none items-center justify-between text-[0.62rem] tracking-[0.18em] uppercase">
                      {t('pairing')}
                      <span className="text-gold transition-transform group-open:rotate-45">+</span>
                    </summary>
                    <p className="mt-2 text-[0.8rem] leading-6 text-muted-foreground">
                      {pairing ? `${pairing.name[locale]} — ${formatIDR(pairing.price)}` : '—'}
                    </p>
                  </details>
                  <details className="group py-3">
                    <summary className="flex cursor-pointer list-none items-center justify-between text-[0.62rem] tracking-[0.18em] uppercase">
                      Alergen & kalori
                      <span className="text-gold transition-transform group-open:rotate-45">+</span>
                    </summary>
                    <div className="mt-2 space-y-1 text-[0.8rem] leading-6 text-muted-foreground">
                      <p>Kalori: {selected.cal > 0 ? `${selected.cal} kcal` : 'Tidak dicantumkan di menu resmi'}</p>
                      <p>Alergen: {selected.nuts ? 'Mengandung kacang' : 'Konfirmasi ke staf untuk alergi'}</p>
                      <p>Vegetarian: {selected.veg ? 'Ya' : 'Tidak'}</p>
                      <p>Level pedas: {selected.spicy}/3</p>
                    </div>
                  </details>
                </div>

                {selected.spicy > 0 && (
                  <p className="mt-3 text-[0.66rem] text-muted-foreground">
                    Level pedas: {selected.spicy}/3 · bisa disesuaikan saat memesan.
                  </p>
                )}

                <div className="sticky bottom-0 mt-6 flex flex-wrap items-end justify-between gap-3 border-t border-border bg-card/95 pt-4 pb-1 backdrop-blur">
                  <div>
                    <span className="block text-[0.54rem] tracking-[0.2em] text-muted-foreground uppercase">{tCommon('from')}</span>
                    <span className="font-roman text-[1.4rem] text-indigo">{formatIDR(selected.price)}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <AddToCart id={selected.id} name={selected.name[locale]} image={`/img/${selected.img}`} withLabel />
                    <Button onClick={() => setSelected(null)} variant="outline">
                      {tCommon('close')}
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </SheetContent>
      </Sheet>
    </>
  );
}
