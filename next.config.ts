import type { NextConfig } from 'next'

const headers = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
  { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
]

const config: NextConfig = {
  reactCompiler: true,
  poweredByHeader: false,
  headers: async () => [{ source: '/(.*)', headers }],
  // The old site had a page for each of these. All of it now lives on one page.
  redirects: async () => [
    { source: '/about', destination: '/', permanent: true },
    { source: '/experience', destination: '/#career', permanent: true },
    { source: '/work', destination: '/#opus', permanent: true },
    { source: '/work/opus', destination: '/#opus', permanent: true },
    { source: '/work/:slug', destination: '/#career', permanent: true },
    { source: '/contact', destination: '/#contact', permanent: true },
    { source: '/project', destination: '/', permanent: true },
    { source: '/project/:slug', destination: '/', permanent: true },
    { source: '/joel-stephen-resume.pdf', destination: '/Joel-Stephen-CV.pdf', permanent: true },
  ],
}

export default config
