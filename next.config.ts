import type { NextConfig } from 'next'
import { policy } from './src/lib/policy'

// Not a secret. The live server only accepts the real site, so other builds stay solo unless told otherwise.
const live = process.env.NEXT_PUBLIC_LIVE_URL || (process.env.VERCEL_ENV === 'production' ? 'wss://site-live.joelstephen.workers.dev/live' : '')

const headers = [
  { key: 'Content-Security-Policy', value: policy({ live, google: Boolean(process.env.NEXT_PUBLIC_GA_ID) }) },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
  { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
]

const config: NextConfig = {
  env: { NEXT_PUBLIC_LIVE_URL: live },
  reactCompiler: true,
  poweredByHeader: false,
  // The styles travel inside the page. A phone on a slow network shows the words about a second sooner.
  experimental: { inlineCss: true },
  headers: async () => [{ source: '/(.*)', headers }],
  // AI assistants that ask for Markdown get the same page as plain text. Files, pictures and the API are left alone.
  rewrites: async () => ({
    beforeFiles: [
      // The same thing by address, for assistants that can't set a header.
      { source: '/:path([^.]+).md', destination: '/md/:path' },
      { source: '/:path((?!_next/|api/|og/|md(?:/|$))[^.]*)', has: [{ type: 'header', key: 'accept', value: '(.*)text/markdown(.*)' }], destination: '/md/:path' },
    ],
    afterFiles: [], fallback: [],
  }),
  // Old addresses go to the page that covers the same thing. The old tools have no match, so they are an honest 404.
  redirects: async () => [
    { source: '/about', destination: '/experience', permanent: true },
    { source: '/work/opus', destination: '/work', permanent: true },
    { source: '/work/workflow-canvas', destination: '/work/canvases', permanent: true },
    { source: '/work/flower-meister', destination: '/work/flower-trade-app', permanent: true },
    { source: '/work/scamshield', destination: '/scamshield', permanent: true },
    { source: '/project', destination: '/work', permanent: true },
    { source: '/contact', destination: '/#contact', permanent: true },
    { source: '/cv', destination: '/Joel-Stephen-CV.pdf', permanent: true },
    { source: '/resume', destination: '/Joel-Stephen-CV.pdf', permanent: true },
    { source: '/joel-stephen-resume.pdf', destination: '/Joel-Stephen-CV.pdf', permanent: true },
  ],
}

export default config
