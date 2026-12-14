import { SiteFooter } from '@/components/site-footer';
import { SiteHeader } from '@/components/site-header';
import { PullToRefresh } from '@/components/pull-to-refresh';
import { PageTransition } from '@/components/page-transition';
import { CartDrawer } from '@/components/cart-drawer';
import { CheckoutDialog } from '@/components/checkout-dialog';
import { SearchDialog } from '@/components/search-dialog';
import { BackToTop } from '@/components/back-to-top';
import { MobileCartBar } from '@/components/mobile-cart-bar';
import { StickyCartPanel } from '@/components/sticky-cart-panel';
import { EnsoCursor } from '@/components/enso-cursor';

export default function CustomerLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SiteHeader />
      <main id="main" className="pt-[86px]">
        <PageTransition>{children}</PageTransition>
      </main>
      <SiteFooter />
      <CartDrawer />
      <CheckoutDialog />
      <SearchDialog />
      <BackToTop />
      <MobileCartBar />
      <StickyCartPanel />
      <PullToRefresh />
      <EnsoCursor />
    </>
  );
}
