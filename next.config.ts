import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  compress: true, // Native equivalent of WP Rocket Enable Compression (GZIP/Brotli)
  experimental: {
    inlineCss: true, // Inline small Tailwind CSS directly to eliminate render-blocking stylesheet request
  },
  images: {
    formats: ['image/avif', 'image/webp'],
    minimumCacheTTL: 3600,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'www.lotterypost.com',
        pathname: '/images/logo/**',
      },
    ],
  },
  async headers() {
    return [
      {
        // Native equivalent of WP Rocket Browser Caching for static assets
        source: '/_next/static/(.*)',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
      {
        source: '/(.*)\\.(svg|png|ico|webp|jpg|jpeg|woff2)',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
      {
        // Edge CDN Cache Shield for HTML pages (1m fresh + fast SWR for live results)
        source: '/((?!api|_next|.*\\.(?:svg|png|ico|webp|jpg|jpeg|woff2)).*)',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=30, s-maxage=60, stale-while-revalidate=120',
          },
        ],
      },
    ];
  },
  async redirects() {
    return [
      {
        source: '/advanced-lottery-number-generator-board-lucky-number(/?)',
        destination: '/lucky-number-generator',
        permanent: true, // 301 redirect for SEO
      },
      {
        source: '/custom-lottery-luck-number-generator-create-own-lottery(/?)',
        destination: '/lucky-number-generator',
        permanent: true,
      },
      // Clean up legacy WordPress /tag/ and /category/ URLs crawled by Googlebot
      {
        source: '/category/uk-and-europe-lotto-lucky-generator(/?)',
        destination: '/lucky-number-generator',
        permanent: true,
      },
      {
        source: '/category/:slug*',
        destination: '/lucky-number-generator',
        permanent: true,
      },
      {
        source: '/tag/:slug*',
        destination: '/live-results',
        permanent: true,
      },
      {
        source: '/:slug*/feed(/?)',
        destination: '/:slug*',
        permanent: true,
      },
      // You can add limitless regex patterns here to catch old WordPress paths!
      // Example: migrating /florida/fantasy-5/ to /results/fl/fantasy-5
      // {
      //   source: '/:state/:game', // WP Structure
      //   destination: '/results/:state/:game', // Next.js Structure
      //   permanent: true,
      // }
    ];
  },
  async rewrites() {
    return [
      {
        source: '/api/download-chart',
        destination: '/api/download',
      },
    ];
  },
};

export default nextConfig;
