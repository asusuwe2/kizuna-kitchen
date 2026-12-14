'use client';

import { useEffect, useMemo, useState } from 'react';
import Fuse from 'fuse.js';
import { useLocale, useTranslations } from 'next-intl';
import { SearchIcon } from 'lucide-react';
import { chefs, menus, outlets } from '@kizuna/shared';
import { useUI } from '@/stores/ui';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Link } from '@/i18n/navigation';

interface Result {
  type: string;
  label: string;
  sub: string;
  href: string;
}

export function SearchDialog() {
  const locale = useLocale() as 'id' | 'en' | 'ja';
  const t = useTranslations('search');
  const tCommon = useTranslations('common');
  const open = useUI((state) => state.searchOpen);
  const setOpen = useUI((state) => state.setSearchOpen);
  const [query, setQuery] = useState('');

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [setOpen]);

  const index = useMemo<Result[]>(
    () => [
      ...menus.map((menu) => ({
        type: 'Menu',
        label: menu.name[locale],
        sub: menu.name.ja,
        href: '/menu?item=' + menu.id
      })),
      ...outlets.map((outlet) => ({
        type: 'Outlet',
        label: outlet.name,
        sub: outlet.city,
        href: '/outlets#' + outlet.code
      })),
      ...chefs.map((chef) => ({
        type: 'Chef',
        label: chef.name,
        sub: chef.specialty,
        href: '/chefs#' + chef.outlet
      }))
    ],
    [locale]
  );

  const fuse = useMemo(
    () =>
      new Fuse(index, {
        keys: ['label', 'sub', 'type'],
        threshold: 0.35,
        ignoreLocation: true
      }),
    [index]
  );

  const results = query.trim()
    ? fuse.search(query).map((result) => result.item)
    : index.filter((entry) => entry.type === 'Menu').slice(0, 5);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="top-24 max-w-2xl translate-y-0 p-0" showCloseButton={false}>
        <DialogTitle className="sr-only">{tCommon('search')}</DialogTitle>
        <div className="flex items-center gap-3 border-b px-5 py-4">
          <SearchIcon className="size-4 text-muted-foreground" />
          <Input
            autoFocus
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={tCommon('search') + '…'}
            className="h-9 border-0 bg-transparent px-0 focus-visible:ring-0"
          />
          <kbd className="rounded border bg-secondary px-1.5 py-0.5 text-[0.68rem]">Esc</kbd>
        </div>
        <div className="max-h-[48vh] overflow-y-auto p-2">
          {results.length === 0 ? (
            <div className="px-4 py-10 text-center">
              <p className="font-serif text-lg">{t('empty')}</p>
              <p className="text-sm text-muted-foreground">{t('emptyHint')}</p>
            </div>
          ) : (
            results.slice(0, 12).map((result) => (
              <Link
                key={result.type + result.href}
                href={result.href}
                onClick={() => {
                  setOpen(false);
                  setQuery('');
                }}
                className="flex items-center gap-3 rounded-full px-3 py-2.5 text-sm hover:bg-secondary"
              >
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">{result.label}</span>
                  <span className="block truncate text-xs text-muted-foreground">{result.sub}</span>
                </span>
                <span className="text-[0.65rem] tracking-[0.12em] text-muted-foreground uppercase">{result.type}</span>
              </Link>
            ))
          )}
        </div>
        <div className="flex gap-4 border-t px-5 py-3 text-[0.72rem] text-muted-foreground">
          <span>⌘K / Ctrl+K</span>
          <span>Esc</span>
        </div>
      </DialogContent>
    </Dialog>
  );
}
