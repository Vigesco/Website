import type { NextConfig } from 'next'

export default {
  output: 'export',
  trailingSlash: true,
  transpilePackages: ['@repo/layouts'],
} satisfies NextConfig
