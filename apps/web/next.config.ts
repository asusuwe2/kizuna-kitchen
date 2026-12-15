import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';
import withSerwist from '@serwist/next';

const withNextIntl = createNextIntlPlugin('./i18n/request.ts');

const nextConfig: NextConfig = {
  allowedDevOrigins: ['127.0.0.1', 'localhost'],
  transpilePackages: ['@kizuna/shared'],
  images: {
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [360, 640, 768, 1024, 1280, 1536],
    imageSizes: [64, 128, 256, 384]
  },
  experimental: {
    optimizePackageImports: ['lucide-react', 'motion']
  },
  async headers() {
    const base = [
      {
        source: '/:path*',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=0, s-maxage=60, stale-while-revalidate=300' }
        ]
      }
    ];
    // Di mode dev, HTML dan chunk JS tidak boleh di-cache.
    // Kalau di-cache, browser memakai JS lama dengan HTML baru dan React melaporkan hydration mismatch.
    if (process.env.NODE_ENV === 'development') {
      return [
        ...base,
        { source: '/:path*', headers: [{ key: 'Cache-Control', value: 'no-store' }] },
        { source: '/_next/:path*', headers: [{ key: 'Cache-Control', value: 'no-store' }] }
      ];
    }
    return base;
  }
};

export default withSerwist({
  swSrc: 'app/sw.ts',
  swDest: 'public/sw.js',
  disable: process.env.NODE_ENV === 'development'
})(withNextIntl(nextConfig));
