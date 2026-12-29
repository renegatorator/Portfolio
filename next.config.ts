import type { NextConfig } from 'next';

import { DEFAULT_LOCALE, SUPPORTED_LOCALES } from './src/constants/locales';

const nextConfig: NextConfig = {
  reactStrictMode: true,

  trailingSlash: false,

  // The locale redirect in src/middleware.ts compares the original request URL
  // with the locale-aware nextUrl. Normalizing both loses an explicit /en prefix.
  // Vercel rewrites default-locale routes onto /en before middleware, so the
  // public /en redirect on that host lives in vercel.json instead.
  skipProxyUrlNormalize: true,

  i18n: {
    defaultLocale: DEFAULT_LOCALE,
    locales: [...SUPPORTED_LOCALES],
    // Explicit /sl and /de URLs stay authoritative. Accept-Language no longer
    // redirects / to another locale, so shared and indexed URLs stay stable.
    localeDetection: false,
  },

  // Image optimization
  images: {
    formats: ['image/webp', 'image/avif'],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
  },

  // Pin www subdomain to the apex domain so Google doesn't index duplicate
  // www.* URLs (resolves Soft 404 / duplicate-canonical warnings in GSC).
  async redirects() {
    return [
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'www.renekrajnc.com' }],
        destination: 'https://renekrajnc.com/:path*',
        permanent: true,
      },
    ];
  },

  // Security headers
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'X-DNS-Prefetch-Control',
            value: 'on',
          },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload',
          },
          {
            key: 'X-Frame-Options',
            value: 'SAMEORIGIN',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'X-XSS-Protection',
            value: '1; mode=block',
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=(), interest-cohort=()',
          },
          {
            key: 'Content-Security-Policy',
            value: [
              "default-src 'self'",
              "script-src 'self' 'unsafe-eval' 'unsafe-inline' https://www.google.com/recaptcha/ https://www.gstatic.com/recaptcha/ https://www.recaptcha.net/recaptcha/",
              "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
              "font-src 'self' https://fonts.gstatic.com data:",
              "img-src 'self' data: https: blob:",
              "connect-src 'self' https://vitals.vercel-insights.com https://www.google.com/recaptcha/ https://www.recaptcha.net/recaptcha/",
              "frame-src 'self' https://www.google.com/recaptcha/ https://recaptcha.google.com/recaptcha/ https://www.recaptcha.net/recaptcha/",
              "frame-ancestors 'self'",
              "base-uri 'self'",
              "form-action 'self'",
              "object-src 'none'",
              'upgrade-insecure-requests',
            ].join('; '),
          },
        ],
      },
    ];
  },

  // Compression
  compress: true,

  // Performance optimizations
  poweredByHeader: false,
  productionBrowserSourceMaps: false,
  // generateEtags defaults to true — ETags enable 304 Not Modified responses
  // on repeat visits. Disabling them forces full HTML downloads every time.

  // Experimental features (optional)
  // experimental: {
  //   optimizeCss: true,
  // },
};

export default nextConfig;
