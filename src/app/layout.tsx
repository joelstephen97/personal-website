import type { Metadata, Viewport } from 'next'
import localFont from 'next/font/local'
import { Analytics } from '@vercel/analytics/next'
import { SpeedInsights } from '@vercel/speed-insights/next'
import { Google } from '@/components/site/google'
import { Header } from '@/components/site/header'
import { Ready } from '@/components/site/ready'
import { site } from '@/content/site'
import { description, title } from '@/lib/seo'
import { boot } from '@/lib/boot'
import './globals.css'

const sans = localFont({ src: '../fonts/canvas-sans.woff2', weight: '400 900', variable: '--font-canvas', display: 'swap', declarations: [{ prop: 'font-stretch', value: '100% 125%' }] })

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title,
  description,
  applicationName: site.name,
  creator: site.name,
  // Search and AI answers may quote as much of the text as they like.
  robots: { index: true, follow: true, 'max-snippet': -1, 'max-image-preview': 'large', 'max-video-preview': -1 },
  icons: { icon: [{ url: '/icon.svg', type: 'image/svg+xml' }, { url: '/favicon.ico', sizes: '48x48' }], apple: '/apple-touch-icon.png' },
  authors: [{ name: site.name, url: site.url }],
}
export const viewport: Viewport = { themeColor: [{ media: '(prefers-color-scheme: light)', color: '#eceff5' }, { media: '(prefers-color-scheme: dark)', color: '#0c121f' }] }

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={sans.variable} suppressHydrationWarning>
      <body>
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
