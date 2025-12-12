import type {NextConfig} from 'next';

const nextConfig: NextConfig = {
  /* config options here */
  output: 'export', // Add this line for static export
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'picsum.photos',
        port: '',
        pathname: '/**',
      },
    ],
    unoptimized: true, // Required for static export if using next/image
  },
  // Removed async redirects() function
  compiler: {
    // This is required to make React 19 work with Next.js 15.x
    react: {
      runtime: 'automatic',
    },
  },
};

export default nextConfig;
