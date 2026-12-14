import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { PageHero } from '@/components/page-hero';
import { OrderHistory } from '@/components/order-history';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  setRequestLocale(locale);
  return { title: 'Riwayat Pesanan', robots: { index: false } };
}

export default async function OrdersPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <>
      <PageHero
        kanji="注"
        tategaki="注文の記録"
        eyebrow="Akun"
        title="Riwayat Pesanan"
        lead="Semua pesanan Anda tersimpan di browser ini. Pesan lagi dengan satu klik."
        current="Pesanan"
        image="/img/ramen.jpg"
        imageAlt="Riwayat pesanan"
      />
      <section className="pb-20 pt-10">
        <div className="container-page max-w-3xl">
          <OrderHistory />
        </div>
      </section>
    </>
  );
}