'use client';

import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { CheckIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

const STEP_KEYS = ['received', 'cooking', 'ready', 'finished'] as const;

export function OrderTracker() {
  const t = useTranslations('tracker');
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    if (current >= STEP_KEYS.length - 1) return;
    const timer = window.setTimeout(() => setCurrent((value) => value + 1), 2400);
    return () => window.clearTimeout(timer);
  }, [current]);

  return (
    <ol className="mt-5 space-y-0" aria-live="polite">
      {STEP_KEYS.map((key, index) => {
        const done = index < current;
        const active = index === current;
        return (
          <li key={key} className={cn('relative grid grid-cols-[30px_1fr] gap-3.5 pb-5', index === STEP_KEYS.length - 1 && 'pb-0')}>
            {index < STEP_KEYS.length - 1 && <span className="absolute top-8 bottom-0.5 left-[14px] w-px bg-border" aria-hidden="true" />}
            <span
              className={cn(
                'grid size-8 place-items-center rounded-full border bg-card text-xs font-semibold transition',
                active && 'border-indigo text-indigo',
                done && 'border-matcha bg-matcha text-white'
              )}
            >
              {done ? <CheckIcon className="size-4" /> : index + 1}
            </span>
            <div className={cn('transition-opacity', !done && !active && 'opacity-50')}>
              <strong className="text-sm">{t(key)}</strong>
              <p className="text-xs text-muted-foreground">{t(`${key}Desc` as 'receivedDesc')}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
