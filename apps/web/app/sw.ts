/// <reference lib="webworker" />
declare const self: ServiceWorkerGlobalScope;
import { defaultCache } from '@serwist/next/worker';
import { CacheableResponsePlugin, ExpirationPlugin, NetworkFirst, Serwist } from 'serwist';

/**
 * Cache default memakai stale-while-revalidate untuk /_next/static.
 * Itu bisa menyajikan JS lama setelah deploy dan memicu hydration mismatch.
 * Aturan di bawah dipasang lebih dulu supaya chunk Next.js selalu diambil dari jaringan.
 */
const buildAssets = {
  matcher: ({ url, request }: { url: URL; request: Request }) =>
    url.origin === self.location.origin &&
    url.pathname.startsWith('/_next/static/') &&
    (request.destination === 'script' || request.destination === 'style' || request.destination === 'worker'),
  handler: new NetworkFirst({
    cacheName: 'next-build-assets',
    networkTimeoutSeconds: 5,
    plugins: [
      new CacheableResponsePlugin({ statuses: [0, 200] }),
      new ExpirationPlugin({ maxEntries: 200, maxAgeSeconds: 30 * 24 * 60 * 60, purgeOnQuotaError: true })
    ]
  })
};

const serwist = new Serwist({
  precacheEntries: (self as unknown as { __SW_MANIFEST: any }).__SW_MANIFEST,
  skipWaiting: true,
  clientsClaim: true,
  navigationPreload: true,
  runtimeCaching: [buildAssets, ...defaultCache]
});

serwist.addEventListeners();

/**
 * Saat service worker baru aktif setelah deploy, buang cache versi lama.
 * Precache baru dan cache chunk build tetap dipakai.
 */
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => !key.startsWith('serwist-precache') && key !== 'next-build-assets')
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});
