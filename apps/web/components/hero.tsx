'use client';

import { useEffect, useRef } from 'react';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRightIcon } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { Button } from '@/components/ui/button';

const EASE = 'power2.out';

export function Hero() {
  const t = useTranslations('home');
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    try {
      if (JSON.parse(localStorage.getItem('kk-a11y') ?? '{}').quietMode) return;
    } catch {}
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      const timeline = gsap.timeline({ defaults: { ease: EASE } });
      timeline
        .from('[data-hero-bg]', { scale: 1.08, duration: 3.4, ease: 'power1.out' }, 0)
        .from('[data-hero-shade]', { opacity: 0.4, duration: 2.2 }, 0)
        .from('[data-hero-eyebrow]', { opacity: 0, y: 12, duration: 1.4 }, 0.15)
        .from('[data-hero-line]', { yPercent: 30, opacity: 0, duration: 1.8, stagger: 0.18 }, 0.35)
        .from('[data-hero-rule]', { scaleX: 0, duration: 1.8, ease: 'power1.inOut' }, 1.05)
        .from('[data-hero-fade]', { opacity: 0, y: 14, duration: 1.5, stagger: 0.16 }, 1.15)
        .from('[data-hero-photo]', { opacity: 0, y: 30, duration: 2.2 }, 0.7);

      gsap.to('[data-hero-bg]', {
        yPercent: 6,
        ease: 'none',
        scrollTrigger: { trigger: sectionRef.current, start: 'top top', end: 'bottom top', scrub: true }
      });
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative -mt-[86px] flex min-h-[100svh] items-center overflow-hidden bg-background text-foreground"
    >
      <div data-hero-bg className="absolute inset-0 will-change-transform">
        <Image
          src="/img/interior.jpg"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
      </div>
      <div
        data-hero-shade
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(100deg, color-mix(in srgb, var(--background) 90%, transparent) 0%, color-mix(in srgb, var(--background) 82%, transparent) 48%, color-mix(in srgb, var(--background) 62%, transparent) 100%)'
        }}
        aria-hidden="true"
      />
      <div className="hero-grid pointer-events-none absolute inset-0 opacity-70 kk-decor" aria-hidden="true" />

      <div className="container-page relative z-10 grid items-center gap-14 pt-32 pb-16 lg:grid-cols-[1.02fr_0.98fr] lg:gap-16 lg:pt-36 lg:pb-20">
        <div>
          <div className="flex items-start justify-between gap-6">
            <p data-hero-eyebrow className="eyebrow">
              {t('eyebrow')}
            </p>
            <Image
              src="/brand/halal-indonesia.svg"
              alt="Halal Indonesia"
              width={657}
              height={1175}
              priority
              className="hanko-stamp hidden h-20 w-auto shrink-0 sm:block"
            />
          </div>

          <div className="mt-8 max-w-[34rem]">
            <h1 className="text-[clamp(2.5rem,4.4vw,4rem)] leading-[1.14] font-medium tracking-[0.005em]">
              <span data-hero-line className="block">
                {t('title1')}
              </span>
              <span data-hero-line className="mt-1 block text-indigo">
                {t('titleAccent')}
              </span>
            </h1>
          </div>

          <p data-hero-fade className="mt-6 font-serif text-[0.92rem] tracking-[0.26em] text-muted-foreground uppercase">
            Halal. Otentik. Terikat.
          </p>

          <div data-hero-rule className="gold-rule mt-7 w-28 origin-left" aria-hidden="true" />

          <p data-hero-fade className="mt-6 max-w-[32rem] text-[0.94rem] leading-8 text-muted-foreground">
            {t('lead')}
          </p>

          <div data-hero-fade className="mt-9 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
            <Button asChild size="lg" className="w-full sm:w-auto">
              <Link href="/menu">
                {t('ctaOrder')} <ArrowRightIcon />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="w-full text-foreground sm:w-auto">
              <Link href="/outlets">{t('ctaOutlets')}</Link>
            </Button>
          </div>

          <dl
            data-hero-fade
            className="mt-10 grid max-w-md grid-cols-3 gap-4 border-t border-border pt-5 text-[0.6rem] tracking-[0.18em] text-muted-foreground uppercase"
          >
            {[
              { term: 'Halal', value: 'Indonesia' },
              { term: 'Outlet', value: '15' },
              { term: 'Jam buka', value: '10–22' }
            ].map((item) => (
              <div key={item.term}>
                <dt>{item.term}</dt>
                <dd className="mt-1 font-roman text-lg tracking-[0.06em] text-foreground normal-case">{item.value}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div data-hero-photo className="relative mx-auto w-full max-w-[430px] lg:mx-0 lg:ml-auto">
          <figure className="relative">
            <div className="frame-gold p-2">
              <div className="steam-reveal relative overflow-hidden rounded-[0.3rem]">
                <Image
                  src="/img/hands.jpg"
                  alt="Dashi dituang perlahan ke mangkuk keramik di dapur terbuka Kizuna"
                  width={880}
                  height={1184}
                  priority
                  sizes="(max-width: 1024px) 88vw, 420px"
                  className="aspect-[3/4] w-full object-cover"
                />
              </div>
            </div>
            <span className="tategaki pointer-events-none absolute top-6 right-5 text-[0.58rem] text-white/80 kk-decor" aria-hidden="true">
              一期一会
            </span>
            <figcaption className="mt-4 flex items-baseline justify-between gap-4 border-t border-border pt-3">
              <span className="font-serif text-[0.78rem] tracking-[0.06em] text-foreground">Dashi, dituang perlahan.</span>
              <span className="text-[0.56rem] tracking-[0.24em] text-muted-foreground uppercase">Dapur terbuka · Gion</span>
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
