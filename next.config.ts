import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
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
