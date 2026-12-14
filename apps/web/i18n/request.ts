import { hasLocale } from 'next-intl';
import { getRequestConfig } from 'next-intl/server';
import { routing } from './routing';

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale = hasLocale(routing.locales, requested) ? requested : routing.defaultLocale;

  return {
    locale,
    messages: (await import(`../messages/${locale}.json`)).default,
    timeZone: 'Asia/Jakarta',
    formats: {
      number: {
        currency: { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 },
        points: { maximumFractionDigits: 0 }
      },
      dateTime: {
        long: { dateStyle: 'long' },
        'date-time': { dateStyle: 'medium', timeStyle: 'short' }
      }
    }
  };
});
