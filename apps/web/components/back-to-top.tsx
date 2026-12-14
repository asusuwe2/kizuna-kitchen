'use client';

import { useEffect, useState } from 'react';
import { ArrowUpIcon } from 'lucide-react';

export function BackToTop() {
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const onScroll = () => setShown(window.scrollY > 420);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (!shown) return null;

  return (
    <button
      type="button"
      aria-label="Kembali ke atas"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      className="fixed bottom-5 right-5 z-30 grid size-11 place-items-center rounded-[0.25rem] border border-border bg-card text-hinoki shadow-[0_20px_44px_-30px_rgba(28,27,25,0.55)] transition-transform hover:-translate-y-0.5"
    >
      <span aria-hidden="true" className="absolute inset-1 rounded-[0.15rem] border border-hinoki/20" />
      <ArrowUpIcon className="size-4" />
    </button>
  );
}