'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';

export function WebPushToggle() {
  const [status, setStatus] = useState<string>('');

  async function enable() {
    if (!('Notification' in window)) { setStatus('Tidak didukung'); return; }
    const perm = await Notification.requestPermission();
    setStatus(perm);
    if (perm === 'granted') {
      new Notification('Kizuna Kitchen', { body: 'Notifikasi aktif (lokal)' });
    }
  }

  return (
    <div className="flex items-center gap-2">
      <Button size="sm" variant="outline" onClick={enable}>Aktifkan notifikasi (lokal)</Button>
      {status && <span className="text-xs text-muted-foreground">{status}</span>}
    </div>
  );
}