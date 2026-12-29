import { Activity } from 'react'
import type { Metadata } from 'next'
import { Contact } from '@/components/site/contact'
import { Hero } from '@/components/sections/hero'
import { Projects } from '@/components/sections/projects'
import { Roles } from '@/components/sections/roles'
import { Writing } from '@/components/sections/writing'
import { Dots } from '@/components/site/dots'
import { Moved } from '@/components/site/moved'
import { Turn } from '@/components/site/turn'
import { Guests } from '@/components/live/guests'
import { Me } from '@/components/live/me'
import { Footer } from '@/components/site/footer'
import { JsonLd } from '@/components/site/json-ld'
import { articles } from '@/content/pages'
import { site } from '@/content/site'
import { description, homeJsonLd, title } from '@/lib/seo'

// Set here and not in the layout, or every other page would claim to be this one.
export const metadata: Metadata = {
  alternates: { canonical: '/', types: { 'text/markdown': [{ url: '/index.md', title: 'This page, as Markdown' }] } },
  openGraph: { type: 'profile', url: '/', siteName: site.name, locale: 'en_US', title, description, firstName: 'Joel', lastName: 'Stephen' },
  twitter: { card: 'summary_large_image', title, description },
}

export default function Page() {
  // Read when the site is built. Without it, questions are matched in the browser instead.
  const ai = Boolean(process.env.CLOUDFLARE_ACCOUNT_ID && process.env.CLOUDFLARE_AI_TOKEN)
  return (
    <div className="page">
      <Dots />
      <Turn><div>
      <main id="main" tabIndex={-1}>
        <Hero ai={ai} />
        {/* Each part wakes up on its own, so the browser never has to do it all in one go. */}
        <Activity><Projects /></Activity>
        <Activity><Roles /></Activity>
        <Activity><Writing articles={articles} /></Activity>
        <Activity><Contact /></Activity>
      </main>
      <Footer at="/" />
      </div></Turn>
      <Moved />
      <Guests />
      <Me />
      <JsonLd data={homeJsonLd} />
    </div>
  )
}
