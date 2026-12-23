import type { NextConfig } from 'next';

const remotePatterns: NonNullable<NextConfig['images']>['remotePatterns'] = [
  { protocol: 'https', hostname: 'images.unsplash.com' },
];

// Uploaded photos, from this project's public bucket only
if (process.env.SUPABASE_URL) {
  remotePatterns.push(new URL('/storage/v1/object/public/journal-media/**', process.env.SUPABASE_URL));
}

const nextConfig: NextConfig = {
  images: { remotePatterns },
};

export default nextConfig;
