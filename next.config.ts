import type { NextConfig } from 'next';

if (!process.env.NEXT_PUBLIC_API_URL) {
  throw new Error('NEXT_PUBLIC_API_URL is not defined');
}

const nextConfig: NextConfig = {
  images: {
    domains: ['system10x.btlz-api.ru', 'localhost'],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'system10x.btlz-api.ru',
        pathname: '/uploads/**',
      },
      {
        protocol: 'http',
        hostname: 'localhost',
        pathname: '/uploads/**',
      },
      {
        protocol: 'https',
        hostname: '*.wbbasket.ru',
      },
    ],
  },
};

export default nextConfig;
