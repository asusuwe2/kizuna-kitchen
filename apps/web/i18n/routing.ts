import { defineRouting } from 'next-intl/routing';

export const routing = defineRouting({
  locales: ['id', 'en', 'ja'],
  defaultLocale: 'id',
  localePrefix: 'always',
  localeDetection: true
});

export type AppLocale = (typeof routing.locales)[number];
