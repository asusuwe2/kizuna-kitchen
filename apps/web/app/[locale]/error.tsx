'use client';

import { useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Link } from '@/i18n/navigation';

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <section className="section">
      <div className="container-page max-w-xl text-center">
        <div className="relative mx-auto mb-8 grid size-32 place-items-center rounded-full border border-hinoki/30">
          <span className="font-serif text-3xl text-indigo">!</span>
        </div>
        <p className="eyebrow justify-center">ご迷惑 · Mohon maaf</p>
        <h1 className="mt-5 font-serif text-[1.9rem] leading-snug">Tampaknya ada gangguan pada jaringan.</h1>
        <p className="mt-4 text-[0.9rem] leading-8 text-muted-foreground">
          Kami menjaga amanah data Anda. Silakan coba kembali, atau hubungi kami langsung melalui WhatsApp — kami
          akan membantu sampai pesanan Anda selesai.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Button onClick={reset}>Coba lagi</Button>
          <Button asChild variant="outline">
            <a href="https://wa.me/622151508800" target="_blank" rel="noreferrer">
              Hubungi via WhatsApp
            </a>
          </Button>
          <Button asChild variant="ghost">
            <Link href="/">Kembali ke beranda</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
