import Image from 'next/image';
import type { ReactNode } from 'react';
import { Link } from '@/i18n/navigation';

/** Shared quiet stage for interior pages (menu, outlets, chefs, circle, account). */
export function PageHero({
  kanji,
  tategaki,
  eyebrow,
  title,
  lead,
  current,
  image,
  imageAlt,
  preview
}: {
  kanji: string;
  tategaki: string;
  eyebrow: string;
  title: string;
  lead: string;
  current: string;
  image?: string;
  imageAlt?: string;
  /** Rendered instead of the framed photo, e.g. a membership card. */
  preview?: ReactNode;
}) {
  return (
    <section className="relative overflow-hidden pt-4 pb-10 sm:pt-6 lg:pb-14">
      <div className="container-page">
        <div className="relative overflow-hidden rounded-[0.6rem] border border-border bg-card px-6 py-12 sm:px-10 lg:px-14 lg:py-16">
          <Image
            src="/img/interior.jpg"
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-background/85 dark:bg-background/88" aria-hidden="true" />
          <div className="hero-grid pointer-events-none absolute inset-0 opacity-80 kk-decor" aria-hidden="true" />
          <span
            className="pointer-events-none absolute -right-4 -bottom-16 font-serif text-[9rem] leading-none text-foreground/[0.035] select-none sm:text-[14rem] kk-decor"
            aria-hidden="true"
          >
            {kanji}
          </span>

          <nav
            className="relative flex items-center gap-3 text-[0.56rem] tracking-[0.24em] text-muted-foreground uppercase"
            aria-label="Breadcrumb"
          >
            <Link href="/" className="transition-colors hover:text-foreground">
              Beranda
            </Link>
            <span className="h-px w-5 bg-border" aria-hidden="true" />
            <span className="text-foreground">{current}</span>
          </nav>

          <div className="relative mt-10 grid items-center gap-12 lg:mt-12 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16">
            <div>
              <p className="eyebrow">{eyebrow}</p>
              <h1 className="mt-6 max-w-[18ch] text-[clamp(2.1rem,4.6vw,3.7rem)] leading-[1.12] font-medium">
                {title}
              </h1>
              <p className="mt-6 max-w-xl text-[0.93rem] leading-8 text-muted-foreground">{lead}</p>
              <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-border pt-4 text-[0.56rem] tracking-[0.22em] text-muted-foreground uppercase">
                <span>Halal Indonesia</span>
                <span className="h-3 w-px bg-border" aria-hidden="true" />
                <span>15 Outlet</span>
                <span className="h-3 w-px bg-border" aria-hidden="true" />
                <span>Est. 2019</span>
              </div>
            </div>

            {image || preview ? (
              <div className="relative mx-auto w-full max-w-[380px]">
                <div className="frame-gold p-2">
                  <div className={`relative overflow-hidden rounded-[0.25rem]${image ? ' steam-reveal' : ''}`}>
                    {preview ?? (
                      <Image
                        src={image as string}
                        alt={imageAlt ?? ''}
                        width={760}
                        height={840}
                        priority
                        sizes="(max-width: 1024px) 80vw, 380px"
                        className="aspect-[10/11] w-full object-cover"
                      />
                    )}
                  </div>
                </div>
                {image && (
                  <span className="tategaki pointer-events-none absolute top-5 right-4 text-[0.54rem] text-white/80 kk-decor" aria-hidden="true">
                    {tategaki}
                  </span>
                )}
                <p className="mt-3 flex items-baseline justify-between border-t border-border pt-2 text-[0.56rem] tracking-[0.2em] text-muted-foreground uppercase">
                  <span>Kizuna Kitchen</span>
                  <span className="font-serif text-foreground">
                    {kanji} · {current}
                  </span>
                </p>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
