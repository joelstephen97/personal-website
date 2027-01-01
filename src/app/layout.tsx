import type { Metadata, Viewport } from 'next'
import localFont from 'next/font/local'
import { Analytics } from '@vercel/analytics/next'
import { SpeedInsights } from '@vercel/speed-insights/next'
import { Google } from '@/components/site/google'
import { Header } from '@/components/site/header'
import { Ready } from '@/components/site/ready'
import { site } from '@/content/site'
import { description, title } from '@/lib/seo'
import { bar, boot } from '@/lib/boot'
import './globals.css'

// The letters the site is written in. This file is part of the first load, so it holds nothing else.
const sans = localFont({ src: '../fonts/canvas-sans-core.woff2', weight: '400 900', variable: '--font-canvas', display: 'swap', adjustFontFallback: false, declarations: [{ prop: 'font-stretch', value: '100% 125%' }, { prop: 'unicode-range', value: 'U+20-7E, U+A0, U+A3, U+A9, U+B0, U+B7, U+D7, U+2013-2014, U+2018-2019, U+201C-201D, U+2022, U+2026, U+20AC, U+2191, U+2193, U+2212' }] })
// Accents and rare signs. Fetched only when a page or a visitor uses one.
const more = localFont({ src: '../fonts/canvas-sans-more.woff2', weight: '400 900', variable: '--font-more', display: 'swap', preload: false, adjustFontFallback: false, declarations: [{ prop: 'font-stretch', value: '100% 125%' }, { prop: 'unicode-range', value: 'U+A1-A2, U+A4-A8, U+AA-AC, U+AE-AF, U+B1-B4, U+B6, U+B8-D6, U+D8-FF, U+102, U+131, U+152-153, U+2C6, U+2DA, U+2DC, U+300-301, U+303-304, U+308-309, U+323, U+201A, U+201E, U+2039-203A, U+2044, U+2122' }] })

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title,
  description,
  applicationName: site.name,
  creator: site.name,
  // Search and AI answers may quote as much of the text as they like.
  robots: { index: true, follow: true, 'max-snippet': -1, 'max-image-preview': 'large', 'max-video-preview': -1 },
  icons: { icon: [{ url: '/icon-192.png', type: 'image/png', sizes: '192x192' }, { url: '/favicon.ico', sizes: '48x48' }, { url: '/icon.svg', type: 'image/svg+xml', sizes: 'any' }], apple: '/apple-touch-icon.png' },
  authors: [{ name: site.name, url: site.url }],
}
export const viewport: Viewport = { viewportFit: 'cover', themeColor: [{ media: '(prefers-color-scheme: light)', color: bar.light }, { media: '(prefers-color-scheme: dark)', color: bar.dark }] }

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${sans.variable} ${more.variable}`} suppressHydrationWarning>
      <body>
        {/* Tells an assistant that reads one page where the guide to all of them is. React puts it in the head. */}
        <link rel="describedby" href="/llms.txt" type="text/plain" />
        <script dangerouslySetInnerHTML={{ __html: boot }} />
        <a href="#main" className="skip">Skip to content</a>
        <Header />
        {children}
        <Ready />
        <Analytics />
        <Google />
        <SpeedInsights />
      </body>
    </html>
  )
}
