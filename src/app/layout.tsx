import type { Metadata, Viewport } from 'next'
import localFont from 'next/font/local'
import { Analytics } from '@vercel/analytics/next'
import { SpeedInsights } from '@vercel/speed-insights/next'
import { Google } from '@/components/site/google'
import { Ready } from '@/components/site/ready'
import { site } from '@/content/site'
import { description, title } from '@/lib/seo'
import { boot } from '@/lib/boot'
import './globals.css'

const sans = localFont({ src: '../fonts/canvas-sans.woff2', weight: '200 900', variable: '--font-canvas', display: 'swap', declarations: [{ prop: 'font-stretch', value: '75% 125%' }] })

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title,
  description,
  alternates: { canonical: '/' },
  icons: { icon: [{ url: '/icon.svg', type: 'image/svg+xml' }, { url: '/favicon.ico', sizes: '48x48' }], apple: '/apple-touch-icon.png' },
  authors: [{ name: site.name, url: site.url }],
  openGraph: { type: 'profile', url: '/', siteName: site.name, title, description, firstName: 'Joel', lastName: 'Stephen' },
  twitter: { card: 'summary_large_image', title, description },
}
export const viewport: Viewport = { themeColor: [{ media: '(prefers-color-scheme: light)', color: '#eceff5' }, { media: '(prefers-color-scheme: dark)', color: '#0c121f' }] }

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={sans.variable} suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: boot }} />
        {children}
        <Ready />
        <Analytics />
        <Google />
        <SpeedInsights />
      </body>
    </html>
  )
}
