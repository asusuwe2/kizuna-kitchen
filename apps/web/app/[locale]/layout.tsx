import type { Metadata, Viewport } from 'next';
import { notFound } from 'next/navigation';
import { hasLocale } from 'next-intl';
import { getMessages, getTranslations, setRequestLocale } from 'next-intl/server';
import { routing } from '@/i18n/routing';
import { Providers } from '@/components/providers';
import { ServiceWorkerCleanup } from '@/components/service-worker-cleanup';
import '../globals.css';

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#F7F5F0' },
    { media: '(prefers-color-scheme: dark)', color: '#121212' }
  ]
};

export async function generateMetadata({
  params
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'home' });
  return {
    metadataBase: new URL('https://kizunakitchen.id'),
    title: {
      default: 'Kizuna Kitchen — Restoran Jepang Halal',
      template: '%s — Kizuna Kitchen'
    },
    description: t('lead'),
    applicationName: 'Kizuna Kitchen',
    manifest: '/manifest.webmanifest',
    icons: { icon: '/brand/Kizuna Kitchen Logo Light.png', apple: '/brand/Kizuna Kitchen Logo Light.png' },
    openGraph: {
      title: 'Kizuna Kitchen — A Bond Through Every Taste',
      description: t('lead'),
      locale,
      type: 'website',
      images: ['/img/ramen.jpg']
    },
    alternates: {
      languages: { id: '/id', en: '/en', ja: '/ja' }
    }
  };
}

export default async function LocaleLayout({
  children,
  params
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();

  setRequestLocale(locale);
  const messages = await getMessages();

  return (
    <html lang={locale} suppressHydrationWarning>
      <body>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-0 focus:left-4 focus:z-[80] focus:rounded-b-lg focus:bg-foreground focus:px-4 focus:py-2.5 focus:text-background"
        >
          Lewati ke konten
        </a>
        <Providers locale={locale} messages={messages}>
          <ServiceWorkerCleanup />
          {children}
          <div id="kk-sakura" aria-hidden="true" className="pointer-events-none fixed inset-0 z-[60] overflow-hidden" />
        </Providers>
      </body>
    </html>
  );
}
