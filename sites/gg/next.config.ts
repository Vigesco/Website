import type { NextConfig } from 'next'

export default {
  output: 'export',
  agentRules: false,
  experimental: { agentUpgrade: false },
  trailingSlash: true,
  transpilePackages: ['@repo/layouts'],
} satisfies NextConfig
