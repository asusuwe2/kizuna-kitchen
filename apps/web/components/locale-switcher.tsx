'use client';

import { useLocale } from 'next-intl';
import { usePathname, useRouter } from '@/i18n/navigation';
import { routing } from '@/i18n/routing';

const LABELS: Record<string, string> = { id: 'ID', en: 'EN', ja: 'JA' };

export function LocaleSwitcher() {
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();

  return (
    <select
      aria-label="Bahasa / Language"
      value={locale}
      onChange={(event) => router.replace(pathname, { locale: event.target.value as 'id' | 'en' | 'ja' })}
      className="h-9 cursor-pointer rounded-[0.2rem] border border-border bg-transparent px-2 text-[0.7rem] font-medium tracking-[0.1em] outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
    >
      {routing.locales.map((item) => (
        <option key={item} value={item}>
          {LABELS[item]}
        </option>
      ))}
    </select>
  );
}
