import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { MenuExplorer } from '@/components/menu-explorer';
import { PageHero } from '@/components/page-hero';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'menu' });
  return { title: 'Menu Halal', description: t('lead') };
}

export default async function MenuPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('menu');

  return (
    <>
      <PageHero
        kanji="献立"
        tategaki="旬の味"
        eyebrow={t('eyebrow')}
        title={t('title')}
        lead={t('lead')}
        current="Menu"
        image="/img/ramen.jpg"
        imageAlt="Ramen Kizuna Kitchen"
      />

      <section className="pb-16 pt-9">
        <div className="container-page">
          <MenuExplorer />
          <p className="mt-10 border-t pt-4 text-[0.72rem] tracking-[0.03em] text-muted-foreground">
            Harga belum termasuk pajak 10% dan service 5%. Ketersediaan menu dapat berbeda per outlet.
          </p>
        </div>
      </section>
    </>
  );
}
