import { Career } from '@/components/sections/career'
import { Contact } from '@/components/sections/contact'
import { Hero } from '@/components/sections/hero'
import { Opus } from '@/components/sections/opus'
import { ScamShield } from '@/components/sections/scamshield'
import { Skills } from '@/components/sections/skills'
import { Dots } from '@/components/site/dots'
import { Dock, Header } from '@/components/site/nav'
import { Guests } from '@/components/live/guests'
import { Me } from '@/components/live/me'
import { jsonLd } from '@/lib/seo'

export default function Page() {
  // Read when the site is built. Without it, questions are matched in the browser instead.
  const ai = Boolean(process.env.CLOUDFLARE_ACCOUNT_ID && process.env.CLOUDFLARE_AI_TOKEN)
  return (
    <div className="page">
      <Dots />
      <Header />
      <main>
        <Hero ai={ai} />
        <Opus />
        <Career />
        <ScamShield />
        <Skills />
        <Contact />
      </main>
      <Dock />
      <Guests />
      <Me />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
    </div>
  )
}
