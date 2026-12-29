import type { NextConfig } from 'next'

/** The docs zone. Its scripts and styles live under a prefix of their own, so the default zone can tell them apart from its own. */
export default {
  assetPrefix: '/docs-static',
} satisfies NextConfig
