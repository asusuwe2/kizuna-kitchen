'use client';

import { useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  BellIcon,
  CheckIcon,
  ChevronDownIcon,
  LogOutIcon,
  MoonIcon,
  PieChartIcon,
  SearchIcon,
  SunIcon,
  XIcon,
  type LucideIcon
} from 'lucide-react';
import { cn } from '@/lib/utils';

export type StudioRole =
  | 'owner'
  | 'hrd'
  | 'marketing'
  | 'manajer'
  | 'kasir'
  | 'chef'
  | 'inventory'
  | 'waiter'
  | 'finance';

export interface StudioNavItem {
  id: string;
  label: string;
  hint?: string;
  icon: LucideIcon;
  badge?: number;
  onSelect: () => void;
}

const ROLES: { id: StudioRole; label: string; team: string }[] = [
  { id: 'owner', label: 'Owner', team: 'HQ · kepemilikan' },
  { id: 'hrd', label: 'HRD', team: 'HQ · people' },
  { id: 'marketing', label: 'Marketing', team: 'HQ · growth' },
  { id: 'manajer', label: 'Manajer', team: 'Outlet · operasional' },
  { id: 'kasir', label: 'Kasir', team: 'Outlet · pembayaran' },
  { id: 'chef', label: 'Chef', team: 'Outlet · dapur' },
  { id: 'inventory', label: 'Inventory', team: 'Outlet · stok' },
  { id: 'waiter', label: 'Waiter', team: 'Outlet · layanan' },
  { id: 'finance', label: 'Finance', team: 'Outlet · keuangan' }
];

export function StudioShell({
  role,
  title,
  subtitle,
  user,
  nav,
  children,
  onSignOut
}: {
  role: StudioRole;
  title: string;
  subtitle: string;
  user: { name: string; code: string; outlet: string };
  nav?: { items: StudioNavItem[]; active: string };
  children: ReactNode;
  onSignOut: () => void;
}) {
  const [dark, setDark] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [clock, setClock] = useState('');

  useEffect(() => {
    const tick = () =>
      setClock(
        new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
      );
    tick();
    const timer = window.setInterval(tick, 30_000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        setSearchOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const activeRole = useMemo(() => ROLES.find((item) => item.id === role) ?? ROLES[0]!, [role]);
  const initials = user.name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className={cn('studio fixed inset-0 z-[70] overflow-y-auto overflow-x-hidden antialiased', dark && 'is-dark')}>
      <div className="studio-atmosphere" aria-hidden />

      <div className="relative mx-auto min-h-full w-full max-w-[1480px] px-3 pb-10 pt-4 sm:px-6 sm:pt-6">
        <header className="sticky top-3 z-40 sm:top-5">
          <div className="studio-glass flex h-[74px] items-center gap-3 rounded-[34px] px-4 sm:h-[84px] sm:px-6">
            <button
              type="button"
              onClick={() => setMenuOpen((value) => !value)}
              className="flex min-w-0 items-center gap-2.5 rounded-full pr-2 text-left"
              aria-label="Ganti peran internal"
              aria-expanded={menuOpen}
            >
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[#0f6b5b] text-[13px] font-semibold text-white shadow-[0_8px_20px_-10px_rgba(15,107,91,.8)]">
                絆
              </span>
              <span className="hidden min-w-0 sm:block">
                <span className="block truncate text-[0.82rem] font-semibold leading-tight tracking-tight">kizuna</span>
                <span className="block truncate text-[0.58rem] uppercase tracking-[0.16em] text-[var(--muted-foreground)]">
                  {activeRole.label} studio
                </span>
              </span>
              <ChevronDownIcon className="hidden size-3.5 text-[var(--muted-foreground)] sm:block" />
            </button>

            <div className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-center">
              <h1 key={`${role}-${title}`} className="studio-title max-w-[52vw] truncate text-[1.35rem] leading-none tracking-[-0.04em] sm:text-[2rem] lg:text-[2.4rem]">
                {title}
              </h1>
            </div>

            <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={() => setSearchOpen((value) => !value)}
                className="grid size-9 place-items-center rounded-full border border-black/5 bg-white/55 text-[var(--foreground)]/70 transition hover:scale-105 hover:bg-white/80 sm:size-10"
                aria-label="Cari di studio"
              >
                <SearchIcon className="size-4" />
              </button>
              <button
                type="button"
                onClick={() => setDark((value) => !value)}
                className="hidden size-10 place-items-center rounded-full border border-black/5 bg-white/55 text-[var(--foreground)]/70 transition hover:scale-105 hover:bg-white/80 sm:grid"
                aria-label={dark ? 'Mode terang' : 'Mode gelap'}
              >
                {dark ? <SunIcon className="size-4" /> : <MoonIcon className="size-4" />}
              </button>
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setMenuOpen((value) => !value)}
                  className="flex items-center gap-2 rounded-full border border-black/5 bg-white/55 py-1 pl-1 pr-1.5 transition hover:bg-white/80 sm:pr-3"
                  aria-label="Akun dan peran"
                >
                  <span className="grid size-8 place-items-center rounded-full bg-[#1b1f1c] text-[0.62rem] font-semibold text-white">
                    {initials || 'KK'}
                  </span>
                  <span className="hidden text-left sm:block">
                    <span className="block max-w-[110px] truncate text-[0.68rem] font-semibold leading-tight">{user.name}</span>
                    <span className="block text-[0.52rem] uppercase tracking-[0.14em] text-[var(--muted-foreground)]">{user.code}</span>
                  </span>
                </button>

                {menuOpen && (
                  <div className="studio-glass absolute right-0 top-[calc(100%+12px)] z-50 w-[300px] rounded-[26px] p-3">
                    <p className="px-2 pb-2 pt-1 text-[0.54rem] uppercase tracking-[0.2em] text-[var(--muted-foreground)]">7 peran internal</p>
                    <ul className="space-y-1">
                      {ROLES.map((item) => {
                        const current = item.id === role;
                        return (
                          <li key={item.id}>
                            <button
                              type="button"
                              onClick={() => {
                                if (current) return;
                                setMenuOpen(false);
                                onSignOut();
                              }}
                              className={cn(
                                'flex w-full items-center gap-3 rounded-2xl px-3 py-2 text-left transition',
                                current ? 'bg-[#0f6b5b]/10' : 'hover:bg-black/[0.04]'
                              )}
                              title={current ? 'Peran aktif' : 'Keluar lalu masuk sebagai peran ini'}
                            >
                              <span className={cn('grid size-7 place-items-center rounded-full text-[0.58rem]', current ? 'bg-[#0f6b5b] text-white' : 'bg-black/5 text-[var(--muted-foreground)]')}>
                                {current ? <CheckIcon className="size-3.5" /> : item.label[0]}
                              </span>
                              <span className="min-w-0 flex-1">
                                <span className="block text-[0.72rem] font-semibold leading-tight">{item.label}</span>
                                <span className="block text-[0.56rem] text-[var(--muted-foreground)]">{item.team}</span>
                              </span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                    <div className="mt-2 flex items-center justify-between border-t border-black/5 px-2 pt-2">
                      <span className="text-[0.58rem] text-[var(--muted-foreground)]">{user.outlet}</span>
                      <button type="button" onClick={onSignOut} className="inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-[0.62rem] font-semibold text-[var(--vermilion)] hover:bg-[var(--vermilion)]/10">
                        <LogOutIcon className="size-3.5" /> Keluar
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {searchOpen && (
            <div className="studio-glass mx-auto mt-2 flex w-full max-w-lg items-center gap-2 rounded-full px-4 py-2.5">
              <SearchIcon className="size-4 text-[var(--muted-foreground)]" />
              <input
                autoFocus
                placeholder="Cari modul, pesanan, atau nama staf…"
                className="h-7 w-full bg-transparent text-[0.78rem] outline-none placeholder:text-[var(--muted-foreground)]"
              />
              <button type="button" onClick={() => setSearchOpen(false)} aria-label="Tutup pencarian" className="rounded-full p-1 hover:bg-black/5">
                <XIcon className="size-4" />
              </button>
            </div>
          )}
        </header>

        <div className="mt-2 flex items-center justify-between px-2">
          <p className="max-w-[70%] text-[0.62rem] leading-5 text-[var(--muted-foreground)] sm:text-[0.68rem]">{subtitle}</p>
          <div className="flex items-center gap-2 text-[0.56rem] uppercase tracking-[0.16em] text-[var(--muted-foreground)]">
            <span className="hidden sm:inline">{clock} WIB</span>
            <span className="size-1.5 rounded-full bg-[#0f6b5b] shadow-[0_0_0_4px_rgba(15,107,91,.12)]" />
          </div>
        </div>

        <main id="studio-main" className="mx-auto w-full max-w-[1320px] pb-10 pt-4">
          <div key={`${role}-${nav?.active ?? title}`} className="studio-page">
            {children}
          </div>
        </main>

      </div>
    </div>
  );
}
