import type { NextConfig } from 'next';

// In production the API sits behind NGINX on the same domain, so images come
// from the same host without a port. We derive hostname from NEXT_PUBLIC_API_URL
// if set, otherwise fall back to localhost for local dev.
function getApiHostname(): string {
  const raw = process.env.NEXT_PUBLIC_API_URL ?? '';
  try {
    return new URL(raw).hostname;
  } catch {
    return 'localhost';
  }
}

const apiHostname = getApiHostname();

const nextConfig: NextConfig = {
  output: 'standalone',
  images: {
    remotePatterns: [
      // local dev — NestJS directly
      {
        protocol: 'http',
        hostname: 'localhost',
        port: '3000',
        pathname: '/uploads/**',
      },
      {
        protocol: 'http',
        hostname: '127.0.0.1',
        port: '3000',
        pathname: '/uploads/**',
      },
      // production — through NGINX (no port)
      ...(apiHostname !== 'localhost'
        ? [
            {
              protocol: 'http' as const,
              hostname: apiHostname,
              pathname: '/uploads/**',
            },
            {
              protocol: 'https' as const,
              hostname: apiHostname,
              pathname: '/uploads/**',
            },
          ]
        : []),
    ],
  },
  experimental: {
    externalDir: true,
  },
  transpilePackages: ['@common'],
};

export default nextConfig;
