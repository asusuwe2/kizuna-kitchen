import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { OutletsExplorer } from '@/components/outlets-explorer';
import { PageHero } from '@/components/page-hero';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'outlets' });
  return { title: '15 Outlet Jabodetabek', description: t('lead') };
}

export default async function OutletsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('outlets');

  return (
    <>
      <PageHero
        kanji="店"
        tategaki="店舗案内"
        eyebrow={t('eyebrow')}
        title={t('title')}
        lead={t('lead')}
        current="Outlet"
        image="/img/interior.jpg"
        imageAlt="Interior Kizuna Kitchen"
      />

      <section className="pb-16 pt-9">
        <div className="container-page">
          <OutletsExplorer />
          <div className="lacquer relative mt-10 overflow-hidden border border-hinoki/25 p-7 sm:p-10">
            <span className="tategaki pointer-events-none absolute top-8 right-8 hidden text-[0.62rem] text-gold/40 sm:block" aria-hidden="true">
              営業の記録
            </span>
            <p className="eyebrow text-gold">営業 · Catatan Operasional</p>
            <h2 className="mt-4 font-serif text-2xl text-foreground">Jam mal adalah jam kami</h2>
            <p className="mt-3 max-w-3xl text-[0.88rem] leading-8 text-foreground/60">
              Dapur memulai prep time 08:00 dan closing 22:00–22:30. Reservasi terakhir diterima 30 menit sebelum tutup. Status buka/tutup
              dihitung dari jam lokal perangkat.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
