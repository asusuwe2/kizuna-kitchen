'use client';

import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { useSession } from '@/stores/session';
import { tierFor } from '@/lib/tier';
import { Link } from '@/i18n/navigation';
import { Button } from '@/components/ui/button';

export function CircleTeaser() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const t = useTranslations('circle');
  const tNav = useTranslations('nav');
  const rawMember = useSession((state) => state.member);
  const member = mounted ? rawMember : null;
  const points = member?.points ?? 680;
  const tier = tierFor(points);
  const progress = Math.min(100, Math.round(((points - tier.base) / (tier.max - tier.base)) * 100));
  const circumference = 264;

  return (
    <div className="relative overflow-hidden border border-hinoki/25 bg-card p-7">
      <div className="hero-grid absolute inset-0 opacity-[0.5] kk-decor" aria-hidden="true" />
      <span className="seal absolute top-5 right-5 size-9 text-xs">会</span>
      <div className="relative">
        <div className="flex items-start justify-between gap-4">
          <div>
            <span className="text-[0.58rem] tracking-[0.26em] text-hinoki uppercase">{tier.name}</span>
            <h3 className="mt-1 font-serif text-2xl">{member?.name ?? 'Tamu Kizuna'}</h3>
            {member?.code && <span className="text-[0.68rem] tracking-[0.14em] text-muted-foreground">{member.code}</span>}
          </div>
          <div className="text-right">
            <strong className="block font-roman text-[2.4rem] leading-none text-indigo">{points}</strong>
            <span className="text-[0.66rem] tracking-[0.16em] text-muted-foreground uppercase">{t('points')}</span>
          </div>
        </div>

        <div className="mt-6 flex items-center gap-4">
          <svg viewBox="0 0 100 100" className="size-20 -rotate-90" aria-hidden="true">
            <circle cx="50" cy="50" r="42" fill="none" stroke="color-mix(in srgb, var(--foreground) 12%, transparent)" strokeWidth="2" />
            <circle
              cx="50"
              cy="50"
              r="42"
              fill="none"
              stroke="var(--hinoki)"
              strokeWidth="2"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={circumference - (circumference * progress) / 100}
            />
          </svg>
          <div>
            <strong className="text-sm">
              {tier.next ? `${tier.max - points} ${t('toNext')} ${tier.next}` : 'Tingkat tertinggi'}
            </strong>
            <p className="text-xs text-muted-foreground">{progress}% menuju tingkat berikutnya</p>
          </div>
        </div>

        <div className="mt-6 flex gap-2">
          {Array.from({ length: 9 }).map((_, index) => (
            <span
              key={index}
              className="grid size-6 place-items-center rounded-[0.15rem] border border-hinoki/30 font-serif text-[0.5rem] text-hinoki/60"
              aria-hidden="true"
            >
              {index < Math.min(5, Math.floor(points / 100)) ? '印' : ''}
            </span>
          ))}
        </div>
        <p className="mt-3 text-[0.68rem] leading-6 text-muted-foreground">
          Stempel kelima menyalakan satu porsi untuk tetangga.
        </p>

        <div className="mt-6 flex gap-2">
          <Button asChild size="sm">
            <Link href="/circle">{tNav('circle')}</Link>
          </Button>
          {!member && (
            <Button asChild size="sm" variant="outline">
              <Link href="/login">{tNav('login')}</Link>
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
