'use client'
import { moreIcon } from '@/content/icons'
import { more } from '@/content/work'
import { Card, Note } from '@/components/canvas/card'
import { Pop } from '@/components/site/contact'

/** My studies, certificates and languages, and a product of my own. */
export const Also = () => (
  <ul aria-label="Also worth knowing" className="mt-8 grid gap-4 md:grid-cols-2 wide:mt-10 wide:grid-cols-4">
    {more.map((c, i) => <Pop key={c.title} i={i}><div className="raise h-full"><Card className="h-full" wrap title={c.title} by={c.by} icon={moreIcon[c.icon]} hue={c.hue}><Note>{c.text}</Note></Card></div></Pop>)}
  </ul>
)
