import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  rewrites() {
    return [{ source: '/api/:path*', destination: 'http://localhost:3000/api/:path*' }];
  },
};

export default nextConfig;
