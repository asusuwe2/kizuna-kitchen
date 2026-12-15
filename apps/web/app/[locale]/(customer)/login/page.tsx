import type { Metadata } from 'next';
import Image from 'next/image';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { LoginView } from '@/components/login-view';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'login' });
  return { title: 'Masuk', description: t('lead'), robots: { index: false } };
}

export default async function LoginPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <section className="relative overflow-hidden py-14 lg:py-20">
      <Image src="/img/interior.jpg" alt="" fill priority sizes="100vw" className="object-cover" />
      <div className="absolute inset-0 bg-background/85 dark:bg-background/88" aria-hidden="true" />
      <div className="hero-grid pointer-events-none absolute inset-0 opacity-[0.14] [mask-image:radial-gradient(ellipse_at_50%_10%,#000,transparent_70%)]" aria-hidden="true" />
      <span className="tategaki pointer-events-none absolute top-24 left-8 hidden text-[0.62rem] text-gold/45 xl:block" aria-hidden="true">
        おかえりなさい
      </span>
      <div className="container-page relative">
        <div className="mx-auto max-w-5xl">
          <LoginView />
        </div>
      </div>
    </section>
  );
}
