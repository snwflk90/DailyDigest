import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  images: {
    // Allow images from any domain (RSS feeds come from many sources)
    remotePatterns: [
      { protocol: 'https', hostname: '**' },
      { protocol: 'http', hostname: '**' },
    ],
  },
}

export default nextConfig
