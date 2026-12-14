'use client';

import { useEffect, useState, type ReactNode } from 'react';
import {
  ChevronRightIcon,
  ClockIcon,
  LogOutIcon,
  MenuIcon,
  StoreIcon,
  XIcon,
  type LucideIcon
} from 'lucide-react';
import { cn } from '@/lib/utils';

export interface ConsoleModule {
  id: string;
  label: string;
  hint: string;
  icon: LucideIcon;
  group: 'operasional' | 'saya';
}

const GROUP_LABEL: Record<ConsoleModule['group'], string> = {
  operasional: 'Operasional outlet',
  saya: 'Untuk saya'
};

export function StaffConsole({
  name,
  roleLabel,
  outletName,
  outletCode,
  title,
  subtitle,
  modules,
  active,
  onSelect,
  onSignOut,
  children
}: {
  name: string;
  roleLabel: string;
  outletName: string;
  outletCode: string;
  title: string;
  subtitle: string;
  modules: ConsoleModule[];
  active: string;
  onSelect: (id: string) => void;
  onSignOut: () => void;
  children: ReactNode;
}) {
  const [drawer, setDrawer] = useState(false);
  const [clock, setClock] = useState('');

  useEffect(() => {
    const tick = () => setClock(new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }));
    tick();
    const timer = window.setInterval(tick, 30_000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setDrawer(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const initials = name
    .split(/[\s-]+/)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const groups: ConsoleModule['group'][] = ['operasional', 'saya'];

  const nav = (
    <div className="flex h-full flex-col gap-6 px-4 py-5">
      <div className="flex items-center gap-2.5 px-1">
        <span className="grid size-9 place-items-center rounded-xl bg-[#0f6b5b] text-[0.8rem] font-semibold text-white">絆</span>
        <div className="min-w-0">
          <p className="text-[0.84rem] font-semibold leading-tight tracking-tight">Kizuna</p>
          <p className="truncate text-[0.56rem] uppercase tracking-[0.18em] text-muted-foreground">{roleLabel}</p>
        </div>
      </div>

      <div className="rounded-2xl border border-black/[0.06] bg-white/70 p-3">
        <div className="flex items-center gap-2.5">
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[#1b1f1c] text-[0.6rem] font-semibold text-white">
            {initials || 'KK'}
          </span>
          <div className="min-w-0">
            <p className="truncate text-[0.72rem] font-semibold leading-tight">{name}</p>
            <p className="truncate font-mono text-[0.58rem] text-muted-foreground">{outletCode}</p>
          </div>
        </div>
        <div className="mt-2.5 flex items-center gap-1.5 border-t border-black/[0.06] pt-2.5 text-[0.6rem] text-muted-foreground">
          <StoreIcon className="size-3 shrink-0" />
          <span className="truncate">{outletName}</span>
        </div>
      </div>

      <nav className="flex-1 space-y-5 overflow-y-auto" aria-label="Menu ruang kerja">
        {groups.map((group) => {
          const items = modules.filter((item) => item.group === group);
          if (items.length === 0) return null;
          return (
            <div key={group}>
              <p className="px-2 pb-1.5 text-[0.54rem] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                {GROUP_LABEL[group]}
              </p>
              <ul className="space-y-1">
                {items.map((item) => {
                  const Icon = item.icon;
                  const current = item.id === active;
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => {
                          onSelect(item.id);
                          setDrawer(false);
                        }}
                        aria-current={current ? 'page' : undefined}
                        className={cn(
                          'group flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left transition',
                          current ? 'bg-[#0f6b5b] text-white shadow-[0_12px_26px_-18px_rgba(15,107,91,.95)]' : 'hover:bg-black/[0.045]'
                        )}
                      >
                        <Icon className={cn('size-4 shrink-0', current ? 'text-white' : 'text-[#0f6b5b]/70')} />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[0.72rem] font-semibold leading-tight">{item.label}</span>
                          <span className={cn('block truncate text-[0.56rem]', current ? 'text-white/70' : 'text-muted-foreground')}>
                            {item.hint}
                          </span>
                        </span>
                        <ChevronRightIcon className={cn('size-3.5 shrink-0', current ? 'text-white/70' : 'text-muted-foreground/50')} />
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </nav>

      <div className="space-y-1.5">
        <button
          type="button"
          onClick={onSignOut}
          className="flex w-full items-center gap-2 rounded-xl border border-black/[0.08] px-2.5 py-2 text-[0.68rem] font-semibold text-[var(--vermilion,#c0392b)] transition hover:bg-[var(--vermilion,#c0392b)]/8"
        >
          <LogOutIcon className="size-3.5" />
          Keluar dari portal
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[linear-gradient(180deg,#f4f2ec_0%,#eeece4_100%)] text-foreground">
      <div className="mx-auto flex min-h-screen w-full max-w-[1560px]">
        <aside className="sticky top-0 hidden h-screen w-[268px] shrink-0 border-r border-black/[0.07] bg-white/55 backdrop-blur-xl lg:block">
          {nav}
        </aside>

        {drawer && (
          <div className="fixed inset-0 z-[80] lg:hidden">
            <button type="button" aria-label="Tutup menu" className="absolute inset-0 bg-black/35" onClick={() => setDrawer(false)} />
            <div className="absolute left-0 top-0 h-full w-[280px] bg-[#f7f5ef] shadow-2xl">
              <button
                type="button"
                onClick={() => setDrawer(false)}
                aria-label="Tutup menu"
                className="absolute right-3 top-4 grid size-8 place-items-center rounded-full bg-black/5 hover:bg-black/10"
              >
                <XIcon className="size-4" />
              </button>
              {nav}
            </div>
          </div>
        )}

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 border-b border-black/[0.07] bg-[#f4f2ec]/85 backdrop-blur-xl">
            <div className="flex items-center gap-3 px-4 py-3.5 sm:px-7">
              <button
                type="button"
                onClick={() => setDrawer(true)}
                aria-label="Buka menu"
                className="grid size-9 shrink-0 place-items-center rounded-xl border border-black/[0.08] bg-white/70 lg:hidden"
              >
                <MenuIcon className="size-4" />
              </button>

              <div className="min-w-0 flex-1">
                <p className="truncate text-[0.54rem] uppercase tracking-[0.18em] text-muted-foreground">
                  {roleLabel} · {outletCode}
                </p>
                <h1 className="truncate font-serif text-[1.25rem] leading-tight sm:text-[1.5rem]">{title}</h1>
              </div>

              <div className="hidden items-center gap-1.5 rounded-full border border-black/[0.07] bg-white/65 px-3 py-1.5 text-[0.62rem] text-muted-foreground sm:flex">
                <ClockIcon className="size-3.5" />
                {clock} WIB
              </div>
              <span className="hidden items-center gap-1.5 rounded-full bg-[#0f6b5b]/10 px-3 py-1.5 text-[0.62rem] font-semibold text-[#0f6b5b] md:flex">
                <span className="size-1.5 rounded-full bg-[#0f6b5b]" aria-hidden />
                {outletName}
              </span>
            </div>
            <p className="truncate px-4 pb-3 text-[0.66rem] leading-5 text-muted-foreground sm:px-7">{subtitle}</p>
          </header>

          <main id="staff-main" className="flex-1 px-3 pb-12 pt-4 sm:px-7 sm:pt-5">
            <div key={active} className="studio-page mx-auto w-full max-w-[1240px]">
              {children}
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
