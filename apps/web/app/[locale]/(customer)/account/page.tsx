import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { AccountView } from '@/components/account-view';
import { PageHero } from '@/components/page-hero';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'account' });
  return { title: t('title'), description: t('lead'), robots: { index: false } };
}

export default async function AccountPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('account');

  return (
    <>
      <PageHero
        kanji="会"
        tategaki="会員の記録"
        eyebrow={t('eyebrow')}
        title={t('title')}
        lead={t('lead')}
        current="Akun"
        image="/img/drink.jpg"
        imageAlt="Minuman Kizuna Kitchen"
      />
      <section className="pb-20 pt-10">
        <div className="container-page">
          <AccountView />
        </div>
      </section>
    </>
  );
}
