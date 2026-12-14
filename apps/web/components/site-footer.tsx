import Image from 'next/image';
import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { BrandLockup } from '@/components/brand';

export async function SiteFooter() {
  const t = await getTranslations('nav');

  return (
    <footer className="relative mt-24 overflow-hidden border-t border-[#ece7dd]/10 bg-[#161513] text-[#ece7dd]">
      <div className="hero-grid pointer-events-none absolute inset-0 opacity-[0.14] kk-decor" aria-hidden="true" />
      <span className="tategaki pointer-events-none absolute top-24 right-8 hidden text-[0.7rem] text-[#c9a27a]/40 xl:block" aria-hidden="true">
        絆は食卓に宿る
      </span>

      <div className="container-page relative">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#ece7dd]/10 py-5 text-[0.58rem] tracking-[0.24em] text-[#ece7dd]/40 uppercase">
          <span>Kizuna Kitchen · Jakarta</span>
          <span>Halal Indonesia · 10:00–22:00</span>
        </div>

        <div className="grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-[1.6fr_0.8fr_0.9fr_1.1fr]">
          <div>
            <BrandLockup className="text-[#ece7dd] [&_.text-muted-foreground]:text-[#ece7dd]/45" />
            <p className="mt-8 max-w-[24ch] font-roman text-[1.75rem] leading-[1.35] text-[#ece7dd]">
              “A Bond Through<br />Every Taste.”
            </p>
            <p className="mt-4 max-w-[32ch] text-[0.82rem] leading-7 text-[#ece7dd]/50">
              Setiap hidangan punya cerita. Setiap meja punya ikatan yang ingin dirawat.
            </p>
            <div className="mt-6 flex items-center gap-3">
              <Image
                src="/brand/halal-indonesia.svg"
                alt="Halal Indonesia"
                width={657}
                height={1175}
                className="h-12 w-auto shrink-0"
              />
              <p className="max-w-[22ch] text-[0.72rem] leading-6 text-[#ece7dd]/45">
                Halal adalah janji, bukan stiker.
              </p>
            </div>
          </div>

          <div>
            <h4 className="mb-5 font-serif text-[0.6rem] tracking-[0.3em] text-[#c9a27a] uppercase">献立 · Jelajahi</h4>
            {[
              ['/menu', t('menu')],
              ['/outlets', t('outlets')],
              ['/chefs', t('chefs')],
              ['/circle', t('circle')]
            ].map(([href, label]) => (
              <Link key={href} href={href} className="block py-1.5 text-[0.86rem] text-[#ece7dd]/65 transition-colors hover:text-[#ece7dd]">
                {label}
              </Link>
            ))}
          </div>

          <div>
            <h4 className="mb-5 font-serif text-[0.6rem] tracking-[0.3em] text-[#c9a27a] uppercase">会社 · Perusahaan</h4>
            <Link href="/halal" className="block py-1.5 text-[0.86rem] text-[#ece7dd]/65 transition-colors hover:text-[#ece7dd]">
              Halal &amp; Thayyib
            </Link>
            <Link href="/chefs#transparansi" className="block py-1.5 text-[0.86rem] text-[#ece7dd]/65 transition-colors hover:text-[#ece7dd]">
              Transparansi dapur
            </Link>
            <Link href="/#filosofi" className="block py-1.5 text-[0.86rem] text-[#ece7dd]/65 transition-colors hover:text-[#ece7dd]">
              Filosofi 絆
            </Link>
            <Link href="/#newsletter" className="block py-1.5 text-[0.86rem] text-[#ece7dd]/65 transition-colors hover:text-[#ece7dd]">
              Karier &amp; kontak
            </Link>
          </div>

          <div>
            <h4 className="mb-5 font-serif text-[0.6rem] tracking-[0.3em] text-[#c9a27a] uppercase">連絡 · Hubungi</h4>
            <p className="text-[0.86rem] leading-7 text-[#ece7dd]/65">
              Kizuna Kitchen HQ
              <br />
              Jl. Jend. Sudirman Kav. 52-53
              <br />
              Jakarta Selatan 12190
            </p>
            <p className="mt-4 text-[0.86rem] leading-7 text-[#ece7dd]/65">
              hello@kizunakitchen.id
              <br />
              +62 21 5150 8800
            </p>
            <div className="mt-7 flex gap-2">
              {['IG', 'TT', 'WA'].map((label) => (
                <a
                  key={label}
                  href="#"
                  aria-label={label}
                  className="grid size-10 place-items-center border border-[#ece7dd]/15 text-[0.56rem] tracking-[0.1em] text-[#ece7dd]/70 transition-colors hover:border-[#c9a27a]/60 hover:text-[#c9a27a]"
                >
                  {label}
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#ece7dd]/10 py-7">
          <p className="font-serif text-[1.05rem] tracking-[0.04em] text-[#ece7dd]/85">Itadakimasu. Bismillah.</p>
          <span className="text-[0.6rem] tracking-[0.2em] text-[#ece7dd]/35 uppercase">© 2026 Kizuna Kitchen</span>
        </div>
      </div>
    </footer>
  );
}
