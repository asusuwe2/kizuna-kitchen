'use client';

import { useEffect, useState } from 'react';
import { isStoreOpen, openStatus } from '@kizuna/shared';

export function StatusPill() {
  const [minutes, setMinutes] = useState<number | null>(null);

  useEffect(() => {
    const sync = () => {
      const now = new Date();
      setMinutes(now.getHours() * 60 + now.getMinutes());
    };
    sync();
    const timer = window.setInterval(sync, 60_000);
    return () => window.clearInterval(timer);
  }, []);

  const open = minutes === null ? true : isStoreOpen(minutes);
  const status = minutes === null ? { open: true, label: '10:00–22:00' } : openStatus(minutes);

  return (
    <span className="inline-flex items-center gap-2 border border-border bg-transparent px-3 py-1.5 text-[0.7rem] tracking-[0.04em]">
      <span className={`size-1.5 rounded-full ${open ? 'bg-matcha' : 'bg-vermilion'}`} />
      {open ? 'Buka sekarang' : 'Tutup'} · {status.label}
    </span>
  );
}
