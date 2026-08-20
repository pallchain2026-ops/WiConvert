/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    serverActions: {
      bodySizeLimit: '10mb', // Set this to whatever maximum file size you want (e.g., 10MB, 20MB)
    },
  },
};

module.exports = nextConfig;