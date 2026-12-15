import type { Metadata } from 'next';
import Image from 'next/image';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { PageHero } from '@/components/page-hero';
import { Reveal } from '@/components/motion-primitives';
import { Button } from '@/components/ui/button';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'chefs' });
  return { title: 'Halal & Thayyib', description: t('halalBody') };
}

const CHARTER = [
  {
    no: '01',
    title: 'Halal, bukan sekadar label',
    body: 'Setiap pemasok menandatangani piagam: asal bahan, proses, dan dokumennya terbuka untuk diaudit kapan saja.'
  },
  {
    no: '02',
    title: 'Satu dapur, satu standar',
    body: 'Tanpa alkohol dan tanpa silang bahan. Peralatan halal dipisahkan dan diperiksa pada setiap pergantian shift.'
  },
  {
    no: '03',
    title: 'Thayyib — baik, bukan hanya boleh',
    body: 'Bergizi, bersih, dan etis. Kami menolak bahan yang merugikan tubuh, pekerja, atau lingkungan.'
  },
  {
    no: '04',
    title: 'Mottainai',
    body: 'Tidak ada yang terbuang percuma. Sisa makanan yang layak dibagikan melalui mitra food-sharing kami.'
  }
];

export default async function HalalPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <>
      <PageHero
        kanji="清"
        tategaki="ハラルの約束"
        eyebrow="Halal &amp; Thayyib · 清浄"
        title="Halal adalah janji, bukan stiker."
        lead="Sertifikat, pemasok, dan dapur kami dapat diperiksa. Halaman ini merangkum apa yang kami janjikan — dan bagaimana Anda dapat memverifikasinya."
        current="Halal & Thayyib"
        image="/img/shun.jpg"
        imageAlt="Bahan halal ditata di atas papan kayu hinoki"
      />

      <section className="section-tight">
        <div className="container-page grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
          <Reveal>
            <div className="washi-panel relative p-8 sm:p-10">
              <Image
                src="/brand/halal-indonesia.svg"
                alt="Halal Indonesia"
                width={657}
                height={1175}
                className="absolute top-6 right-6 h-20 w-auto"
              />
              <p className="text-[0.56rem] tracking-[0.28em] text-hinoki uppercase">Sertifikat</p>
              <h2 className="mt-4 max-w-[16ch] font-serif text-[1.8rem] leading-[1.3]">
                Berlaku untuk seluruh 15 outlet.
              </h2>
              <p className="mt-4 max-w-sm text-[0.86rem] leading-7 text-muted-foreground">
                Sertifikat halal Indonesia mencakup menu, dapur, dan rantai pemasok. Salinan sertifikat tersedia di setiap
                outlet dan dapat ditunjukkan oleh staf kapan pun Anda memintanya.
              </p>
              <dl className="mt-7 space-y-3 border-t border-border pt-5 text-[0.8rem]">
                <div className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">Cakupan</dt>
                  <dd>Menu · dapur · pemasok</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">Audit pemasok</dt>
                  <dd>Dua kali setahun</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">Checklist harian</dt>
                  <dd>Setiap shift</dd>
                </div>
              </dl>
              <p className="mt-5 text-[0.7rem] leading-6 text-muted-foreground">
                Ingin memeriksa dokumen tertentu? Tanyakan langsung ke staf outlet atau hubungi kami sebelum datang.
              </p>
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            <p className="eyebrow">約 · Piagam Pemasok</p>
            <h2 className="mt-6 max-w-[20ch] text-[clamp(1.8rem,3.2vw,2.5rem)]">Empat janji yang kami tanda tangani.</h2>
            <p className="mt-5 max-w-xl text-[0.92rem] leading-9 text-muted-foreground">
              Piagam ini bukan brosur. Ia adalah perjanjian kerja dengan setiap petani, nelayan, dan pemasok yang
              mengirim bahan ke dapur kami.
            </p>
            <ol className="mt-8 divide-y divide-border border-y border-border">
              {CHARTER.map((item) => (
                <li key={item.no} className="flex gap-5 py-5">
                  <span className="font-roman text-[0.8rem] tracking-[0.18em] text-hinoki">{item.no}</span>
                  <div>
                    <h3 className="font-serif text-[1rem]">{item.title}</h3>
                    <p className="mt-1 max-w-lg text-[0.83rem] leading-7 text-muted-foreground">{item.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </Reveal>
        </div>
      </section>

      <section className="section-tight border-y border-border bg-card/50">
        <div className="container-page max-w-3xl text-center">
          <span className="mx-auto grid size-14 place-items-center rounded-full border border-moss/40 font-serif text-[0.9rem] text-moss">
            勿
          </span>
          <p className="eyebrow mt-6 justify-center">勿体無い · Mottainai</p>
          <h2 className="mt-5 text-[clamp(1.7rem,3vw,2.3rem)]">Rezeki tidak boleh terbuang.</h2>
          <p className="mx-auto mt-5 max-w-xl text-[0.92rem] leading-9 text-muted-foreground">
            Kami memasak berdasarkan perkiraan yang dihitung setiap pagi, mengolah kembali bagian bahan yang masih
            layak, dan menyalurkan porsi yang tidak terjual melalui mitra food-sharing di sekitar outlet.
          </p>
          <div className="mt-9 flex flex-wrap justify-center gap-3">
            <Button asChild>
              <Link href="/menu">Lihat menu</Link>
            </Button>
            <Button asChild variant="outline">
              <a href="https://wa.me/622151508800" target="_blank" rel="noreferrer">
                Tanya lewat WhatsApp
              </a>
            </Button>
          </div>
        </div>
      </section>

      <section className="section-tight">
        <div className="container-page">
          <div className="grid gap-8 border-t border-border pt-8 sm:grid-cols-3">
            {[
              { term: 'Sumber', body: 'Ikan nelayan pesisir, sayur dataran tinggi, beras yang kami kenal asalnya.' },
              { term: 'Proses', body: 'Dapur terbuka tanpa alkohol; setiap langkah dapat Anda lihat.' },
              { term: 'Transparansi', body: 'Jejak bahan dapat ditanyakan di meja, sebelum Anda memesan.' }
            ].map((item) => (
              <div key={item.term}>
                <h3 className="text-[0.58rem] tracking-[0.26em] text-hinoki uppercase">{item.term}</h3>
                <p className="mt-2 text-[0.84rem] leading-7 text-muted-foreground">{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
