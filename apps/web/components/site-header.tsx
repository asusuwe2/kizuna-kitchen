'use client';

import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { MenuIcon, SearchIcon, ShoppingBagIcon } from 'lucide-react';
import { Link, usePathname } from '@/i18n/navigation';
import { BrandLogo } from '@/components/brand';
import { LocaleSwitcher } from '@/components/locale-switcher';
import { ThemeToggle } from '@/components/theme-toggle';
import { AccessibilitySettings } from '@/components/accessibility-settings';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { useCart, cartCount } from '@/stores/cart';
import { useSession } from '@/stores/session';
import { useUI } from '@/stores/ui';
import { cn } from '@/lib/utils';

const LINKS = [
  { href: '/', key: 'home', kanji: '家' },
  { href: '/menu', key: 'menu', kanji: '献立' },
  { href: '/outlets', key: 'outlets', kanji: '店' },
  { href: '/chefs', key: 'chefs', kanji: '匠' },
  { href: '/circle', key: 'circle', kanji: '絆' }
] as const;

export function SiteHeader() {
  const t = useTranslations('nav');
  const pathname = usePathname();
  const items = useCart((state) => state.items);
  const member = useSession((state) => state.member);
  const setCartOpen = useUI((state) => state.setCartOpen);
  const setSearchOpen = useUI((state) => state.setSearchOpen);
  const [mounted, setMounted] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const count = cartCount(items);

  useEffect(() => {
    setMounted(true);
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const isActive = (href: string) => (href === '/' ? pathname === '/' : pathname.startsWith(href));
  // Persisted cart/session values are read from localStorage on the client, so they are
  // rendered only after hydration to keep the markup identical to the server's.
  const accountHref = mounted && member ? '/account' : '/login';
  const accountLabel = mounted && member ? t('account') : t('login');

  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-border bg-background/90 text-foreground backdrop-blur-md">
      <div
        className={cn(
          'container-page flex items-center gap-4 transition-all duration-700 ease-[cubic-bezier(0.25,0.46,0.45,0.94)] sm:gap-5',
          scrolled ? 'h-[62px]' : 'h-[74px]'
        )}
      >
        <Link
          href="/"
          aria-label="Kizuna Kitchen — A Bond Through Every Taste"
          className="flex shrink-0 items-center gap-2.5"
        >
          <BrandLogo />
          <span className="flex flex-col leading-none">
            <span className="font-serif text-[0.95rem] font-medium tracking-[0.2em]">KIZUNA</span>
            <span className="mt-1 text-[0.5rem] font-medium tracking-[0.46em] text-muted-foreground">KITCHEN</span>
          </span>
        </Link>

        <nav aria-label="Navigasi utama" className="mx-auto hidden items-center gap-8 lg:flex">
          {LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={isActive(link.href) ? 'page' : undefined}
              className={cn(
                'group relative rounded-full px-3 py-2 text-[0.64rem] font-semibold tracking-[0.18em] uppercase transition-colors',
                'text-muted-foreground hover:text-foreground',
                isActive(link.href) && 'text-foreground'
              )}
            >
              <span className="relative z-10">{t(link.key)}</span>
              <span
                className={cn(
                  'absolute inset-x-2 bottom-0 h-px bg-primary transition-opacity duration-500',
                  isActive(link.href) ? 'opacity-100' : 'opacity-0 group-hover:opacity-40'
                )}
                aria-hidden="true"
              />
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-0.5">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setSearchOpen(true)}
            aria-label={t('search')}
          >
            <SearchIcon />
          </Button>
          <span className="hidden items-center gap-0.5 sm:flex">
            <ThemeToggle label={t('theme')} />
            <span className="hidden items-center gap-0.5 lg:flex">
              <AccessibilitySettings />
            </span>
            <LocaleSwitcher />
          </span>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setCartOpen(true)}
            aria-label={t('cart')}
            className="relative"
          >
            <ShoppingBagIcon />
            {mounted && count > 0 && (
              <span
                key={count}
                className="absolute top-0.5 right-0.5 grid min-w-[1.1rem] animate-[bump_350ms_cubic-bezier(0.25,0.46,0.45,0.94)] place-items-center rounded-full bg-vermilion px-1 text-[0.56rem] font-semibold text-[#f8f5ee]"
              >
                {count}
              </span>
            )}
          </Button>

          <Button asChild variant="outline" size="sm" className="ml-2 hidden lg:inline-flex">
            <Link href={accountHref}>{accountLabel}</Link>
          </Button>

          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="lg:hidden"
                aria-label={t('openMenu')}
              >
                <MenuIcon />
              </Button>
            </SheetTrigger>
            <SheetContent className="border-l border-foreground/10 bg-card">
              <SheetHeader>
                <SheetTitle className="flex items-center gap-3">
                  <span className="seal size-8 text-sm">絆</span> Kizuna Kitchen
                </SheetTitle>
              </SheetHeader>
              <nav className="flex flex-col px-6 py-4" aria-label="Navigasi seluler">
                {LINKS.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className="flex items-baseline justify-between border-b border-border py-4 font-serif text-lg transition-colors hover:text-vermilion"
                  >
                    <span>{t(link.key)}</span>
                    <span className="kanji text-xs opacity-70">{link.kanji}</span>
                  </Link>
                ))}
                <Link href={accountHref} onClick={() => setMobileOpen(false)} className="flex items-baseline justify-between border-b border-border py-4 font-serif text-lg">
                  <span>{accountLabel}</span>
                  <span className="kanji text-xs opacity-70">鍵</span>
                </Link>
                <div className="mt-7 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <ThemeToggle label={t('theme')} />
                    <LocaleSwitcher />
                  </div>
                  <Button asChild size="sm">
                    <Link href="/menu" onClick={() => setMobileOpen(false)}>
                      {t('order')}
                    </Link>
                  </Button>
                </div>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
