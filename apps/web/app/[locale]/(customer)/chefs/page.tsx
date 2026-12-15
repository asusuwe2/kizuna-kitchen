import type { Metadata } from 'next';
import Image from 'next/image';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { chefs, glossary, outlets } from '@kizuna/shared';
import { Link } from '@/i18n/navigation';
import { Reveal } from '@/components/motion-primitives';
import { PageHero } from '@/components/page-hero';
import { Button } from '@/components/ui/button';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'chefs' });
  return { title: 'Chef & Dapur Halal', description: t('lead') };
}

export default async function ChefsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('chefs');
  const [lead, ...rest] = chefs;
  const leadOutlet = outlets.find((outlet) => outlet.code === lead.outlet);

  return (
    <>
      <PageHero
        kanji="匠"
        tategaki="料理の道"
        eyebrow={t('eyebrow')}
        title={t('title')}
        lead={t('lead')}
        current="Chef"
        image="/img/chef.jpg"
        imageAlt="Chef Kizuna Kitchen"
      />

      {/* The first hand */}
      <section className="section-tight">
        <div className="container-page grid items-center gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
          <Reveal>
            <div className="frame-offset relative">
              <div className="frame-gold overflow-hidden p-2">
                <div className="relative overflow-hidden rounded-[1.35rem]">
                  <Image
                    src="/img/chef.jpg"
                    alt={`${lead.name}, ${lead.role} Kizuna Kitchen`}
                    width={880}
                    height={1080}
                    priority
                    sizes="(max-width: 1024px) 90vw, 460px"
                    className="aspect-[4/5] w-full object-cover grayscale-[0.32] contrast-[1.03] transition-[filter,transform] duration-[1600ms] ease-[cubic-bezier(0.25,0.46,0.45,0.94)] hover:scale-[1.02] hover:grayscale-0"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-background via-background/20 to-transparent dark:from-[#121212] dark:via-[#121212]/25" />
                  <div className="absolute inset-x-0 bottom-0 p-6">
                    <span className="seal mb-4 inline-grid size-10 text-sm">絆</span>
                    <p className="font-serif text-[1.5rem] text-foreground">{lead.name}</p>
                    <p className="mt-1.5 text-[0.56rem] tracking-[0.28em] text-gold/85 uppercase">{lead.role}</p>
                    <p className="mt-3 text-[0.66rem] tracking-[0.14em] text-foreground/55">
                      {lead.years} {t('yearsUnit')} · {leadOutlet?.mall}
                    </p>
                  </div>
                  <span className="tategaki absolute top-5 right-4 text-[0.56rem] text-gold/50" aria-hidden="true">
                    一椀入魂
                  </span>
                </div>
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.08}>
            <p className="eyebrow">{t('specialty')} · {lead.specialty}</p>
            <h2 className="mt-5 font-serif text-[clamp(2rem,4vw,3rem)] leading-[1.1]">{lead.name}</h2>
            <p className="mt-3 text-[0.62rem] tracking-[0.24em] text-muted-foreground uppercase">
              {lead.role} · {leadOutlet?.mall}
            </p>
            <blockquote className="mt-8 border-l border-hinoki/50 pl-6 font-serif text-[clamp(1.15rem,2vw,1.5rem)] leading-[1.7]">
              “{lead.quote}”
            </blockquote>
            <dl className="mt-9 grid gap-6 border-t border-border pt-6 sm:grid-cols-3">
              {[
                { term: t('specialty'), value: lead.specialty },
                { term: t('years'), value: `${lead.years} ${t('yearsUnit')}` },
                { term: t('signature'), value: lead.sig }
              ].map((item) => (
                <div key={item.term}>
                  <dt className="text-[0.54rem] tracking-[0.26em] text-muted-foreground uppercase">{item.term}</dt>
                  <dd className="mt-2 font-serif text-[0.92rem]">{item.value}</dd>
                </div>
              ))}
            </dl>
            <Button asChild variant="outline" className="mt-8">
              <Link href="/menu">Lihat menu {lead.sig}</Link>
            </Button>
          </Reveal>
        </div>
      </section>

      {/* The brigade */}
      <section className="section-tight border-t border-foreground/10 bg-foreground/[0.02]">
        <div className="container-page">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-5">
            <div>
              <p className="eyebrow">弐 · {t('eyebrow')}</p>
              <h2 className="mt-5 max-w-xl font-serif text-[clamp(1.7rem,3.2vw,2.6rem)]">{t('title')}</h2>
            </div>
            <p className="max-w-xs text-[0.78rem] leading-6 text-muted-foreground">{t('lead')}</p>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {rest.map((chef, index) => {
              const outlet = outlets.find((item) => item.code === chef.outlet);
              return (
                <Reveal key={chef.name} delay={index * 0.05}>
                  <article className="card-lift group flex h-full flex-col overflow-hidden border border-foreground/10 bg-card">
                    <div className="relative flex h-40 items-center justify-center overflow-hidden border-b border-border bg-secondary/60">
                      <div className="hero-grid absolute inset-0 opacity-60" aria-hidden="true" />
                      <span
                        className="relative font-serif text-[4rem] leading-none font-medium tracking-[0.02em] text-indigo/70 transition-transform duration-1000 ease-[cubic-bezier(0.25,0.46,0.45,0.94)] group-hover:scale-105"
                        aria-hidden="true"
                      >
                        {chef.name.split(' ').slice(-1)[0].slice(0, 1)}
                      </span>
                      <span className="absolute top-3 left-4 font-roman text-[0.7rem] tracking-[0.22em] text-hinoki/80">
                        {String(index + 2).padStart(2, '0')}
                      </span>
                      <span className="seal absolute top-3 right-3 size-7 text-[0.52rem]">匠</span>
                    </div>
                    <div className="flex flex-1 flex-col p-5">
                      <h3 className="font-serif text-[1.1rem] leading-snug">{chef.name}</h3>
                      <p className="mt-1 text-[0.58rem] tracking-[0.18em] text-muted-foreground uppercase">
                        {chef.role} · {outlet?.mall}
                      </p>
                      <p className="mt-4 flex-1 border-l border-hinoki/40 pl-3 font-serif text-[0.82rem] leading-6 text-muted-foreground">
                        “{chef.quote}”
                      </p>
                      <dl className="mt-4 space-y-1.5 border-t border-border pt-3 text-[0.7rem] text-muted-foreground">
                        <div className="flex justify-between gap-3">
                          <dt>{t('specialty')}</dt>
                          <dd className="text-right text-foreground">{chef.specialty}</dd>
                        </div>
                        <div className="flex justify-between gap-3">
                          <dt>{t('signature')}</dt>
                          <dd className="text-right text-foreground">{chef.sig}</dd>
                        </div>
                        <div className="flex justify-between gap-3">
                          <dt>{t('years')}</dt>
                          <dd className="text-right text-foreground">
                            {chef.years} {t('yearsUnit')}
                          </dd>
                        </div>
                      </dl>
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Halal transparency */}
      <section id="transparansi" className="lacquer section my-8 sm:mx-5 lg:mx-8">
        <div className="container-page relative grid items-center gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
          <Reveal>
            <p className="eyebrow text-gold">清 · Halal &amp; Food Safety</p>
            <h2 className="mt-6 max-w-xl font-serif text-[clamp(1.8rem,3.4vw,2.7rem)] text-foreground">{t('halalTitle')}</h2>
            <p className="mt-5 max-w-xl text-[0.88rem] leading-8 text-foreground/55">{t('halalBody')}</p>
            <ul className="mt-8 divide-y divide-border border-y border-border">
              {['Sertifikat halal Indonesia untuk seluruh outlet', 'Daftar supplier teraudit per outlet', 'Checklist suhu & kebersihan dua kali per shift'].map(
                (item, index) => (
                  <li key={item} className="flex items-baseline gap-4 py-3.5 text-[0.84rem] text-foreground/70">
                    <span className="font-serif text-[0.6rem] tracking-[0.18em] text-gold">0{index + 1}</span>
                    {item}
                  </li>
                )
              )}
            </ul>
            <Button asChild variant="outline" size="sm" className="mt-8">
              <Link href="/halal">Sertifikat &amp; piagam pemasok</Link>
            </Button>
          </Reveal>
          <Reveal delay={0.08}>
            <div className="frame-gold overflow-hidden p-2">
              <Image
                src="/img/interior.jpg"
                alt="Interior Kizuna Kitchen dengan pencahayaan hangat dan ornamen enso"
                width={1392}
                height={752}
                sizes="(max-width: 1024px) 90vw, 520px"
                                    className="aspect-[4/3] w-full object-cover grayscale-[0.2] transition-[filter,transform] duration-[1600ms] ease-[cubic-bezier(0.25,0.46,0.45,0.94)] hover:scale-[1.02] hover:grayscale-0"
              />
            </div>
          </Reveal>
        </div>
      </section>

      {/* Glossary */}
      <section className="section-tight">
        <div className="container-page max-w-4xl">
          <div className="text-center">
            <p className="eyebrow justify-center">言葉 · Glosarium</p>
            <h2 className="mt-5 font-serif text-[clamp(1.7rem,3vw,2.4rem)]">{t('glossary')}</h2>
            <div className="gold-rule mx-auto mt-6 w-20" aria-hidden="true" />
          </div>
          <div className="mt-10 grid gap-x-12 md:grid-cols-2">
            {glossary.slice(0, 6).map((entry) => (
              <details key={entry.term} className="group border-b border-border py-4">
                <summary className="flex cursor-pointer list-none items-baseline justify-between gap-4">
                  <span className="font-serif text-[0.98rem]">{entry.term}</span>
                  <span className="font-serif text-gold transition-transform duration-300 group-open:rotate-45">+</span>
                </summary>
                <p className="mt-2 text-[0.8rem] leading-6 text-muted-foreground">{'body' in entry ? entry.body : ''}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
