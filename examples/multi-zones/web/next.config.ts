import type { NextConfig } from 'next'

/** Where the docs zone runs. Visitors never see this address. */
const docs = process.env.DOCS_URL ?? 'http://localhost:3201'

/** The default zone. It owns every path that no other zone has, and it is the only one people reach directly. */
export default {
  rewrites: async () => [
    { source: '/docs', destination: `${docs}/docs` },
    { source: '/docs/:path+', destination: `${docs}/docs/:path+` },
    { source: '/docs-static/:path+', destination: `${docs}/docs-static/:path+` },
  ],
} satisfies NextConfig
