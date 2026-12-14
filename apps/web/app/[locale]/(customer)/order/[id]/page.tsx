import type { Metadata } from 'next';
import Image from 'next/image';
import { setRequestLocale } from 'next-intl/server';
import { OrderStatusView } from '@/components/order-status-view';

export const metadata: Metadata = { title: 'Status pesanan — Kizuna Kitchen', robots: { index: false } };

export default async function OrderPage({ params }: { params: Promise<{ locale: string; id: string }> }) {
  const { locale, id } = await params;
  setRequestLocale(locale);

  return (
    <section className="relative overflow-hidden py-14 lg:py-20">
      <Image src="/img/interior.jpg" alt="" fill priority sizes="100vw" className="object-cover" />
      <div className="absolute inset-0 bg-background/85 dark:bg-background/88" aria-hidden="true" />
      <div className="hero-grid pointer-events-none absolute inset-0 opacity-[0.14] [mask-image:radial-gradient(ellipse_at_50%_10%,#000,transparent_70%)]" aria-hidden="true" />
      <div className="container-page relative">
        <OrderStatusView orderId={id} />
      </div>
    </section>
  );
}
