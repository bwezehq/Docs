/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      // Demo product photos in db/init.sql
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
      // Product images you upload to your backend's storage
      {
        protocol: 'https',
        hostname: '**.bweze.app',
      },
    ],
  },
};

module.exports = nextConfig;
