import { Link } from '@/i18n/navigation';
import { Button } from '@/components/ui/button';

export default function NotFound() {
  return (
    <section className="section">
      <div className="container-page max-w-xl text-center">
        <div className="relative mx-auto mb-8 grid size-36 place-items-center rounded-full border-2 border-border">
          <span className="font-serif text-4xl text-indigo">404</span>
          <span className="absolute bottom-5 text-[0.65rem] tracking-[0.2em] text-muted-foreground uppercase">
            sumpit hilang
          </span>
        </div>
        <p className="text-xs font-semibold tracking-[0.28em] text-gold uppercase">Mangkuk ini kosong</p>
        <h1 className="mt-3 font-serif text-3xl">Halaman yang kamu cari tidak ada</h1>
        <p className="mt-4 text-muted-foreground">
          Mungkin tautannya berubah, atau hidangannya sudah tidak di menu. Mari kembali ke meja.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Button asChild>
            <Link href="/">Kembali ke beranda</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/menu">Lihat menu</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
