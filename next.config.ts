import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    // mídia no Vercel Blob (ver src/lib/media.ts)
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'jqasq1wltwcisilt.public.blob.vercel-storage.com',
        pathname: '/**',
      },
    ],
  },
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },
};

export default nextConfig;
