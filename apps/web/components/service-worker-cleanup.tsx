'use client';

import { useEffect } from 'react';

/**
 * Di mode dev, service worker lama dari build produksi bisa menyajikan JS usang.
 * Itu membuat React melaporkan hydration mismatch. Komponen ini membersihkannya.
 */
export function ServiceWorkerCleanup() {
  useEffect(() => {
    if (process.env.NODE_ENV === 'production') return;
    if ('serviceWorker' in navigator) {
      void navigator.serviceWorker.getRegistrations().then((registrations) => {
        for (const registration of registrations) void registration.unregister();
      });
    }
    if ('caches' in window) {
      void caches.keys().then((keys) => {
        for (const key of keys) void caches.delete(key);
      });
    }
  }, []);

  return null;
}
