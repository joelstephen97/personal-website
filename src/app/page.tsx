import { Activity } from 'react'
import type { Metadata } from 'next'
import { Career } from '@/components/sections/career'
import { Contact } from '@/components/sections/contact'
import { Hero } from '@/components/sections/hero'
import { Opus } from '@/components/sections/opus'
import { ScamShield } from '@/components/sections/scamshield'
import { Skills } from '@/components/sections/skills'
import { Writing } from '@/components/sections/writing'
import { Dots } from '@/components/site/dots'
import { Dock } from '@/components/site/nav'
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
  alternates: { canonical: '/' },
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
        <Activity><Opus /></Activity>
        <Activity><Career /></Activity>
        <Activity><Writing articles={articles} /></Activity>
        <Activity><ScamShield /></Activity>
        <Activity><Skills /></Activity>
        <Activity><Contact /></Activity>
      </main>
      <Footer at="/" className="pb-28 wide:pb-12" />
      </div></Turn>
      <Dock />
      <Guests />
      <Me />
      <JsonLd data={homeJsonLd} />
    </div>
  )
}
