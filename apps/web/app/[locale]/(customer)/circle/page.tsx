import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { CircleView } from '@/components/circle-view';
import { MemberCard } from '@/components/member-card';
import { PageHero } from '@/components/page-hero';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'circle' });
  return { title: 'Kizuna Circle', description: t('lead') };
}

export default async function CirclePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('circle');

  return (
    <>
      <PageHero
        kanji="縁"
        tategaki="縁を結ぶ"
        eyebrow={t('eyebrow')}
        title={t('title')}
        lead={t('lead')}
        current="Kizuna Circle"
        preview={<MemberCard />}
      />

      <section className="pb-16">
        <div className="container-page">
          <CircleView />
        </div>
      </section>
    </>
  );
}
