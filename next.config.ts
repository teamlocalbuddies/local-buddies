import type { NextConfig } from 'next'

// Same rule as src/lib/profile-photo.ts: photos are saved under production/, preview/ or development/.
const BLOB_ENV = process.env.VERCEL_ENV ?? 'development'

const nextConfig: NextConfig = {
  experimental: {
    serverActions: {
      // Profile photos are uploaded with a Server Action (uploadProfilePhotoAction). The default
      // limit is 1 MB; photos can be up to 2 MB (MAX_IMAGE_BYTES), plus the rest of the form.
      bodySizeLimit: '3mb'
    }
  },
  images: {
    // Profile photos are served from our Vercel Blob store (public URLs).
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '*.public.blob.vercel-storage.com',
        pathname: `/${BLOB_ENV}/profile-photos/**`
      },
      {
        // Photos saved before the environment folder existed.
        protocol: 'https',
        hostname: '*.public.blob.vercel-storage.com',
        pathname: '/profile-photos/**'
      }
    ]
  },
  async redirects() {
    return [{ source: '/onboarding/verify-id', destination: '/verify-id', permanent: true }]
  },
  // Cache Components is intentionally OFF for now to keep the mental model simple
  // (pages that read cookies/DB are rendered per request). See AGENTS.md.
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css'
      }
    }
  }
}

export default nextConfig
