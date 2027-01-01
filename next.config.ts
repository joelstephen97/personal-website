import type { NextConfig } from 'next'
import { site } from './src/content/site'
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

// Old pages go to the page that covers the same thing. The old tools have no match, so they are an honest 404.
const moved = [
  ['/about', '/experience'],
  ['/work/opus', '/work'],
  ['/work/workflow-canvas', '/work/canvases'],
  ['/work/flower-meister', '/work/flower-trade-app'],
  ['/work/scamshield', '/scamshield'],
  ['/project', '/work'],
  ['/contact', '/#contact'],
  ['/cv', '/Joel-Stephen-CV.pdf'],
  ['/resume', '/Joel-Stephen-CV.pdf'],
  ['/joel-stephen-resume.pdf', '/Joel-Stephen-CV.pdf'],
] as const
// What the old address still answers itself: pages that were open during the move, the worker that removes the old site's worker,
// and the files that prove to Google and Bing that the old address is mine.
const old = [{ type: 'host' as const, value: site.before.replaceAll('.', '\\.') }]
const stay = ['_next/', 'api/', 'sw\\.js$', 'google251fc11ffa82487e\\.html$', 'a61b9e4558a78766c41121d455850959\\.txt$']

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
  redirects: async () => [
    // One step from an old address to the right page here, never two.
    ...moved.map(([source, to]) => ({ source, has: old, destination: site.url + to, permanent: true })),
    { source: `/:path((?!${stay.join('|')}).*)`, has: old, destination: `${site.url}/:path`, permanent: true },
    ...moved.map(([source, destination]) => ({ source, destination, permanent: true })),
  ],
}

export default config
