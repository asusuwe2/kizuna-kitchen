import Image from 'next/image';

import { cn } from '@/lib/utils';

export function BrandLogo({ className }: { className?: string }) {
  return (
    <Image
      src="/brand/Kizuna%20Kitchen%20Logo%20Light.png"
      alt=""
      width={338}
      height={338}
      priority
      className={cn('size-9 shrink-0 object-contain', className)}
    />
  );
}

export function BrandMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 44 44" aria-hidden="true" className={cn('size-9 shrink-0 text-foreground', className)}>
      <circle
        cx="22"
        cy="22"
        r="18.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeDasharray="104 13"
        transform="rotate(-116 22 22)"
      />
      <circle cx="22" cy="15.5" r="5.4" fill="#C83836" />
      <path d="M13 27h18c0 5-4 8.6-9 8.6S13 32 13 27Z" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <path
        d="M17 5.5c-1.6 2 1.6 2.6 0 4.6M27 5.5c-1.6 2 1.6 2.6 0 4.6"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        opacity="0.7"
      />
    </svg>
  );
}

export function BrandLockup({ className, subtitle = true }: { className?: string; subtitle?: boolean }) {
  return (
    <span className={cn('flex items-center gap-2.5', className)}>
      <BrandMark />
      <span className="flex flex-col leading-none">
        <span className="font-serif text-[0.95rem] font-medium tracking-[0.2em]">KIZUNA</span>
        {subtitle && (
          <span className="mt-1 text-[0.5rem] font-medium tracking-[0.46em] text-muted-foreground">KITCHEN</span>
        )}
      </span>
    </span>
  );
}
