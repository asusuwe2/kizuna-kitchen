import type { Metadata } from 'next';
import Image from 'next/image';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { ArrowRightIcon, ChefHatIcon } from 'lucide-react';
import { chefs, outlets, reviews } from '@kizuna/shared';
import { Link } from '@/i18n/navigation';
import { Hero } from '@/components/hero';
import { FeaturedRail } from '@/components/featured-rail';
import { CircleTeaser } from '@/components/circle-teaser';
import { NewsletterForm } from '@/components/newsletter-form';
import { Reveal, CountUp } from '@/components/motion-primitives';
import { Button } from '@/components/ui/button';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'home' });
  return { title: 'Restoran Jepang Halal · 15 Outlet', description: t('lead') };
}

const LAYERS = [
  {
    no: '01',
    kanji: '源',
    title: 'Sumber',
    body: 'Ikan dari nelayan pesisir, sayur dataran tinggi, beras yang kami kenal asalnya.'
  },
  {
    no: '02',
    kanji: '厨',
    title: 'Proses',
    body: 'Dapur terbuka, satu dapur halal, tanpa alkohol. Setiap langkah dapat Anda lihat.'
  },
  {
    no: '03',
    kanji: '健',
    title: 'Thayyib',
    body: 'Bergizi, etis, tidak berlebihan. Rasa yang baik untuk tubuh dan untuk tetangga.'
  },
  {
    no: '04',
    kanji: '証',
    title: 'Transparansi',
    body: 'Jejak bahan dapat diperiksa kapan saja. Halal adalah janji, bukan stiker.'
  }
];

const SHUN = [
  { kanji: '魚', title: 'Ikan nelayan lokal', body: 'Kerapu, kembung, dan salmon bersertifikat — dipilih pada pagi hari.' },
  { kanji: '野', title: 'Sayur dataran tinggi', body: 'Dari Lembang dan Dieng, diolah dengan teknik Jepang yang tenang.' },
  { kanji: '出汁', title: 'Dashi sendiri', body: 'Kombu dan shiitake, direndam semalam. Tanpa penyedap instan.' }
];

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('home');
  const tNav = await getTranslations('nav');
  const tCommon = await getTranslations('common');
  const chef = chefs[0];
  const chefOutlet = outlets.find((outlet) => outlet.code === chef.outlet);

  return (
    <>
      <Hero />

      {/* Ledger — numbers stated quietly */}
      <section className="relative pb-12 pt-4">
        <div className="container-page">
          <dl className="grid border-y border-border sm:grid-cols-2 lg:grid-cols-4">
            {[
              { value: 15, suffix: '', label: t('stat1'), kanji: '一' },
              { value: 525, suffix: '', label: t('stat2'), kanji: '二' },
              { value: 100, suffix: '%', label: t('stat3'), kanji: '三' },
              { value: 49, suffix: '/50', label: t('stat4'), kanji: '四' }
            ].map((stat, index) => (
              <div
                key={stat.label}
                className={`px-1 py-7 sm:px-6 lg:px-8 ${index > 0 ? 'border-t border-border sm:border-t-0 sm:border-l' : ''}`}
              >
                <dt className="flex items-center gap-3 text-[0.56rem] tracking-[0.24em] text-muted-foreground uppercase">
                  <span className="kanji text-[0.66rem]">{stat.kanji}</span>
                  {stat.label}
                </dt>
                <dd className="mt-3 font-roman text-[2.35rem] leading-none tracking-[0.01em] text-indigo">
                  <CountUp value={stat.value} suffix={stat.suffix} />
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* The bond — manifesto and the four layers */}
      <section id="filosofi" className="section relative overflow-hidden">
        <span
          className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 font-serif text-[22rem] leading-none text-foreground/[0.03] select-none kk-decor"
          aria-hidden="true"
        >
          絆
        </span>

        <div className="container-page relative grid gap-16 lg:grid-cols-[1fr_0.95fr] lg:gap-20">
          <Reveal>
            <p className="eyebrow">{t('philosophyEyebrow')}</p>
            <h2 className="mt-7 max-w-[20ch] text-[clamp(1.85rem,3.4vw,2.75rem)] leading-[1.28]">{t('philosophyTitle')}</h2>
            <div className="gold-rule mt-7 w-20" aria-hidden="true" />
            <p className="mt-7 max-w-xl text-[0.93rem] leading-9 text-muted-foreground">{t('philosophyBody')}</p>

            <blockquote className="mt-10 border-l-2 border-vermilion/60 pl-6">
              <p className="font-serif text-[clamp(1.2rem,2.2vw,1.6rem)] leading-[1.7] text-foreground">
                “Di meja ini, tidak ada yang perlu khawatir.”
              </p>
              <footer className="mt-3 text-[0.58rem] tracking-[0.28em] text-muted-foreground uppercase">
                Manifesto Kizuna · 安心
              </footer>
            </blockquote>

            <p className="mt-9 font-roman text-[1.45rem] tracking-[0.02em] text-hinoki">“A Bond Through Every Taste.”</p>
          </Reveal>

          <Reveal delay={0.12}>
            <p className="text-[0.56rem] tracking-[0.28em] text-muted-foreground uppercase">四層 · Empat lapis halal</p>
            <ol className="relative mt-6 space-y-8 pl-8">
              <span className="bond-line" aria-hidden="true" />
              {LAYERS.map((layer) => (
                <li key={layer.no} className="relative">
                  <span
                    className="seal-outline absolute -left-8 top-0.5 size-[15px] bg-background text-[0.42rem]"
                    aria-hidden="true"
                  />
                  <div className="flex items-baseline gap-3">
                    <span className="font-roman text-[0.8rem] tracking-[0.18em] text-hinoki">{layer.no}</span>
                    <h3 className="font-serif text-[1.05rem]">{layer.title}</h3>
                    <span className="kanji ml-auto text-[0.7rem] text-moss">{layer.kanji}</span>
                  </div>
                  <p className="mt-1.5 max-w-sm text-[0.84rem] leading-7 text-muted-foreground">{layer.body}</p>
                </li>
              ))}
            </ol>
            <p className="mt-8 border-t border-border pt-4 text-[0.74rem] leading-6 text-muted-foreground">
              Benang merah ini menghubungkan petani, dapur kami, dan meja Anda.
            </p>
          </Reveal>
        </div>
      </section>

      {/* Shun Nusantara — local ingredients, Japanese technique */}
      <section className="section-tight border-y border-border bg-card/50">
        <div className="container-page grid items-center gap-12 lg:grid-cols-[0.95fr_1.05fr] lg:gap-20">
          <Reveal>
            <div className="frame-gold p-2">
              <div className="steam-reveal relative overflow-hidden rounded-[0.25rem]">
                <Image
                  src="/img/shun.jpg"
                  alt="Bahan lokal Indonesia ditata di atas papan hinoki: ikan segar, sayur dataran tinggi, shiitake, dan kombu"
                  width={1184}
                  height={880}
                  sizes="(max-width: 1024px) 92vw, 520px"
                  className="aspect-[4/3] w-full object-cover"
                />
              </div>
            </div>
            <p className="mt-3 flex items-baseline justify-between border-t border-border pt-2 text-[0.56rem] tracking-[0.22em] text-muted-foreground uppercase">
              <span>旬 · Bahan musim ini</span>
              <span className="text-moss">Lembang · Jakarta</span>
            </p>
          </Reveal>

          <Reveal delay={0.1}>
            <p className="eyebrow">旬 · Shun Nusantara</p>
            <h2 className="mt-6 max-w-[18ch] text-[clamp(1.8rem,3.2vw,2.6rem)]">Kami anak Indonesia yang belajar dari Jepang.</h2>
            <p className="mt-5 max-w-xl text-[0.92rem] leading-9 text-muted-foreground">
              Dengan hormat. Dashi kami seduh perlahan, sayurnya datang dari dataran tinggi, ikannya dari nelayan
              yang kami kenal. Teknik Jepang hanya alat — bahan dan tanahnya tetap milik Indonesia.
            </p>

            <dl className="mt-8 divide-y divide-border border-y border-border">
              {SHUN.map((item) => (
                <div key={item.title} className="flex items-baseline gap-5 py-4">
                  <dt className="w-16 shrink-0 font-serif text-[0.72rem] tracking-[0.12em] text-moss">{item.kanji}</dt>
                  <dd>
                    <span className="block font-serif text-[0.96rem]">{item.title}</span>
                    <span className="mt-0.5 block text-[0.8rem] leading-6 text-muted-foreground">{item.body}</span>
                  </dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
      </section>

      {/* The main table */}
      <section className="section-tight">
        <div className="container-page">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-5">
            <div>
              <p className="eyebrow">{t('featuredEyebrow')}</p>
              <h2 className="mt-5 max-w-xl text-[clamp(1.7rem,3.2vw,2.5rem)]">{t('featuredTitle')}</h2>
            </div>
            <Button asChild variant="outline" size="sm">
              <Link href="/menu">
                {tCommon('viewAll')} <ArrowRightIcon />
              </Link>
            </Button>
          </div>
          <FeaturedRail />
        </div>
      </section>

      {/* Our rooms — one ink panel */}
      <section className="section">
        <div className="container-page">
          <div className="sumi-panel relative overflow-hidden px-6 py-12 sm:px-10 lg:px-14 lg:py-16">
            <div className="hero-grid pointer-events-none absolute inset-0 opacity-20 kk-decor" aria-hidden="true" />
            <div className="relative grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
              <Reveal>
                <p className="text-[0.56rem] tracking-[0.3em] text-[#c9a27a] uppercase">{t('outletsEyebrow')}</p>
                <h2 className="mt-6 max-w-[16ch] font-serif text-[clamp(1.8rem,3.4vw,2.7rem)] text-[#ece7dd]">{t('outletsTitle')}</h2>
                <p className="mt-5 max-w-sm text-[0.9rem] leading-8 text-[#ece7dd]/60">
                  Lima belas ruang makan di Jabodetabek, satu standar rasa dan satu standar pelayanan.
                </p>
                <Button asChild variant="outline" size="sm" className="mt-8 border-[#ece7dd]/25 text-[#ece7dd] hover:border-[#c9a27a]/60 hover:bg-[#ece7dd]/5">
                  <Link href="/outlets">
                    {tCommon('viewAll')} <ArrowRightIcon />
                  </Link>
                </Button>
              </Reveal>

              <Reveal delay={0.1}>
                <ul className="divide-y divide-[#ece7dd]/12 border-y border-[#ece7dd]/15">
                  {outlets.slice(0, 4).map((outlet, index) => (
                    <li key={outlet.code}>
                      <Link
                        href={`/outlets#${outlet.code}`}
                        className="group flex items-center gap-5 py-5 transition-colors hover:text-[#c9a27a]"
                      >
                        <span className="font-roman text-[0.78rem] tracking-[0.2em] text-[#c9a27a]/80">0{index + 1}</span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate font-serif text-[1.15rem] text-[#ece7dd] transition-colors group-hover:text-[#c9a27a]">
                            {outlet.mall}
                          </span>
                          <span className="mt-1 block text-[0.68rem] tracking-[0.14em] text-[#ece7dd]/40 uppercase">
                            {outlet.city} · {outlet.floor}
                          </span>
                        </span>
                        <span className="hidden text-[0.62rem] tracking-[0.18em] text-[#ece7dd]/35 uppercase sm:block">10:00–22:00</span>
                        <ArrowRightIcon className="size-4 text-[#c9a27a] transition-transform duration-700 group-hover:translate-x-1" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* Dapur adalah sekolah */}
      <section className="section-tight">
        <div className="container-page grid items-center gap-14 lg:grid-cols-[minmax(280px,400px)_1fr] lg:gap-20">
          <Reveal>
            <figure>
              <div className="frame-gold p-2">
                <div className="relative overflow-hidden rounded-[0.25rem]">
                  <Image
                    src="/img/chef.jpg"
                    alt={`${chef.name}, ${chef.role} Kizuna Kitchen, sedang bekerja di dapur terbuka`}
                    width={880}
                    height={1184}
                    sizes="(max-width: 1024px) 90vw, 400px"
                    className="aspect-[3/4] w-full object-cover grayscale-[0.28] contrast-[1.02] transition-[filter,transform] duration-[1400ms] ease-[cubic-bezier(0.25,0.46,0.45,0.94)] hover:grayscale-0"
                  />
                </div>
              </div>
              <figcaption className="mt-3 flex items-baseline justify-between border-t border-border pt-2 text-[0.56rem] tracking-[0.22em] text-muted-foreground uppercase">
                <span>{chef.role}</span>
                <span>{chefOutlet?.mall}</span>
              </figcaption>
            </figure>
          </Reveal>

          <Reveal delay={0.08}>
            <p className="eyebrow">{t('chefEyebrow')}</p>
            <h2 className="mt-6 max-w-[16ch] text-[clamp(1.85rem,3.3vw,2.7rem)]">Dapur adalah sekolah.</h2>
            <p className="mt-3 flex items-center gap-2 text-[0.66rem] tracking-[0.2em] text-muted-foreground uppercase">
              <ChefHatIcon className="size-3.5 text-hinoki" /> {chef.name} · {chef.role}
            </p>
            <blockquote className="mt-8 border-l border-hinoki/50 pl-6 font-serif text-[1.28rem] leading-[1.75]">
              “{chef.quote}”
            </blockquote>
            <p className="mt-6 max-w-xl text-[0.92rem] leading-9 text-muted-foreground">
              Dari pencuci piring sampai kepala koki, setiap orang di sini adalah shokunin — perajin yang menjaga satu
              amanah. Kami belajar dengan hormat, mengulang dengan sabar, dan tidak pernah berhenti memperbaiki.
            </p>
            <dl className="mt-9 grid gap-6 border-t border-border pt-6 sm:grid-cols-3">
              {[
                { term: 'Spesialisasi', value: chef.specialty },
                { term: 'Pengalaman', value: `${chef.years} tahun` },
                { term: 'Hidangan andalan', value: chef.sig }
              ].map((item) => (
                <div key={item.term}>
                  <dt className="text-[0.54rem] tracking-[0.26em] text-muted-foreground uppercase">{item.term}</dt>
                  <dd className="mt-2 font-serif text-[0.92rem]">{item.value}</dd>
                </div>
              ))}
            </dl>
            <Button asChild variant="outline" className="mt-9">
              <Link href="/chefs">
                {tNav('chefs')} <ArrowRightIcon />
              </Link>
            </Button>
          </Reveal>
        </div>
      </section>

      {/* Goshuincho — the bond, not the discount */}
      <section className="section-tight border-y border-border bg-card/50">
        <div className="container-page grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-20">
          <Reveal>
            <p className="eyebrow">{t('circleEyebrow')}</p>
            <h2 className="mt-6 max-w-[18ch] text-[clamp(1.85rem,3.4vw,2.7rem)]">{t('circleTitle')}</h2>
            <p className="mt-5 max-w-lg text-[0.92rem] leading-9 text-muted-foreground">
              Buku stempel digital, seperti goshuincho. Setiap cap bukan potongan harga — ia menandai satu ikatan yang
              saling menguatkan: Sanpō-yoshi, baik bagi tamu, bagi kami, dan bagi tetangga.
            </p>
            <ol className="mt-8 space-y-4 border-t border-border pt-6 text-[0.86rem] text-foreground/75">
              {[
                '1 poin setiap Rp10.000',
                'Stempel kelima: matcha gratis dan 1 porsi disalurkan',
                'Reward makanan, minuman, merchandise'
              ].map((item, index) => (
                <li key={item} className="flex items-baseline gap-5">
                  <span className="font-roman text-[0.8rem] tracking-[0.18em] text-hinoki">0{index + 1}</span>
                  {item}
                </li>
              ))}
            </ol>
            <Button asChild variant="outline" className="mt-9">
              <Link href="/circle">{tNav('circle')}</Link>
            </Button>
          </Reveal>
          <Reveal delay={0.1}>
            <CircleTeaser />
          </Reveal>
        </div>
      </section>

      {/* Guest voices */}
      <section className="section-tight">
        <div className="container-page">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-5">
            <div>
              <p className="eyebrow">{t('reviewsEyebrow')}</p>
              <h2 className="mt-5 text-[clamp(1.7rem,3vw,2.4rem)]">{t('reviewsTitle')}</h2>
            </div>
            <p className="text-[0.58rem] tracking-[0.24em] text-muted-foreground uppercase">★ 4,9 / 5 · 2.418 ulasan</p>
          </div>
          <div className="marquee" aria-label="Ulasan pelanggan">
            <div className="marquee-track">
              {[...reviews, ...reviews].map((review, index) => (
                <figure key={index} className="w-[min(350px,80vw)] border border-border bg-card p-7">
                  <div className="flex items-center justify-between">
                    <div className="text-[0.6rem] tracking-[0.3em] text-hinoki">★★★★★</div>
                    <span className="font-roman text-3xl leading-none text-foreground/15" aria-hidden="true">
                      ”
                    </span>
                  </div>
                  <blockquote className="mt-4 font-serif text-[0.98rem] leading-8">“{review.text}”</blockquote>
                  <figcaption className="mt-6 flex justify-between border-t border-border pt-4 text-[0.6rem] tracking-[0.14em] text-muted-foreground uppercase">
                    <strong className="font-medium text-foreground">{review.name}</strong>
                    <span>{outlets.find((outlet) => outlet.code === review.outlet)?.mall}</span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="newsletter" className="section-tight">
        <div className="container-page">
          <div className="relative mx-auto max-w-3xl overflow-hidden border border-border bg-card px-6 py-14 text-center sm:px-12">
            <span className="hanko absolute top-6 right-6 hidden size-11 text-[0.6rem] sm:grid" aria-hidden="true">
              便
            </span>
            <p className="eyebrow justify-center">便り · Newsletter</p>
            <h2 className="mt-6 text-[clamp(1.65rem,3vw,2.3rem)]">{t('newsletterTitle')}</h2>
            <p className="mx-auto mt-4 max-w-lg text-[0.9rem] leading-8 text-muted-foreground">{t('newsletterBody')}</p>
            <div className="mx-auto mt-8 max-w-md">
              <NewsletterForm />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
