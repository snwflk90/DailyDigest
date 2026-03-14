/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    // Allow images from any domain (RSS feeds come from many sources)
    remotePatterns: [
      { protocol: 'https', hostname: '**' },
      { protocol: 'http', hostname: '**' },
    ],
  },
}

module.exports = nextConfig
