'use client';

import { useEffect, useRef, useState } from 'react';

export function PullToRefresh() {
  const startY = useRef<number | null>(null);
  const [pulling, setPulling] = useState(false);

  useEffect(() => {
    const onTouchStart = (e: TouchEvent) => {
      if (window.scrollY === 0) startY.current = e.touches[0]?.clientY ?? null;
    };
    const onTouchMove = (e: TouchEvent) => {
      if (startY.current === null) return;
      const delta = (e.touches[0]?.clientY ?? 0) - startY.current;
      if (delta > 60) setPulling(true);
    };
    const onTouchEnd = () => {
      if (pulling) window.location.reload();
      startY.current = null;
      setPulling(false);
    };
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('touchend', onTouchEnd);
    return () => {
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
    };
  }, [pulling]);

  if (!pulling) return null;
  return (
    <div className="fixed top-2 left-1/2 z-50 -translate-x-1/2 rounded-[0.25rem] border border-border bg-card px-4 py-2 text-xs text-foreground shadow-[0_18px_40px_-32px_rgba(28,27,25,0.6)]">
      Lepas untuk memuat ulang…
    </div>
  );
}