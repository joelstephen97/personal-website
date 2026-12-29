import type { Metadata } from 'next'
import { entriesOf, HOME_UPDATED, PUBLISHED, type Page } from '@/content/pages'
import { tools } from '@/content/skills'
import { site } from '@/content/site'
import { nameOf, way } from '@/content/tree'

export const title = `${site.name} | Frontend Engineer, Abu Dhabi`
export const description = 'Joel Stephen is a software and frontend engineer in Abu Dhabi, on the technical staff at Opus. I build canvases for workflows, docs and AI, in React and Python.'
export const url = (path: string) => (path === '/' ? site.url : `${site.url}${path}`)
export const picture = (p: Page) => `/og${p.path === '/work' ? '/work' : `/${p.path.split('/').at(-1)}`}.png`

/** Next replaces these objects whole instead of merging them, so each page gets a complete set, its own address included. */
export const metadataFor = (p: Page): Metadata => ({
  title: p.title,
  description: p.description,
  alternates: {
    canonical: p.path,
    types: { 'text/markdown': [{ url: `${p.path}.md`, title: `${p.name}, as Markdown` }], ...(p.path.startsWith('/writing') && { 'application/atom+xml': [{ url: '/feed.xml', title: 'Articles by Joel Stephen' }] }) },
  },
  openGraph: {
    type: p.kind === 'article' ? 'article' : 'website', url: p.path, siteName: site.name, locale: 'en_US', title: p.title, description: p.description,
    images: [{ url: picture(p), width: 1200, height: 630, alt: p.heading }],
    ...(p.kind === 'article' && { publishedTime: p.published ?? PUBLISHED, modifiedTime: p.updated, authors: [site.url] }),
  },
  twitter: { card: 'summary_large_image', title: p.title, description: p.description, images: [picture(p)] },
})

const me = { '@id': `${site.url}/#me` }
const website = { '@type': 'WebSite', '@id': `${site.url}/#site`, url: site.url, name: site.name, alternateName: 'joelstephen.vercel.app', inLanguage: 'en', author: me, publisher: me }
/** Spelled out on every page, so each one says by itself who it is about. */
const person = {
  '@type': 'Person', '@id': me['@id'], name: site.name, alternateName: 'joelstephen97', givenName: 'Joel', familyName: 'Stephen', disambiguatingDescription: 'Software engineer at Opus (formerly AppliedAI) in Abu Dhabi',
  url: site.url, email: `mailto:${site.email}`, description,
  jobTitle: 'Member of Technical Staff', worksFor: { '@type': 'Organization', name: 'Opus', alternateName: 'AppliedAI' },
  hasOccupation: { '@type': 'Occupation', name: 'Frontend Engineer', occupationLocation: { '@type': 'City', name: 'Abu Dhabi' }, skills: 'React, Next.js, Vue, TypeScript, Python, workflow canvases, real-time collaboration' },
  address: { '@type': 'PostalAddress', addressLocality: 'Abu Dhabi', addressCountry: 'AE' },
  alumniOf: { '@type': 'CollegeOrUniversity', name: 'BITS Pilani Dubai Campus' },
  award: 'Opus Impact Award 2026',
  knowsLanguage: ['English', 'Hindi', 'Malayalam'],
  knowsAbout: ['Workflow canvases', 'Real-time collaboration', 'Canvas performance', 'Process mapping', ...Object.keys(tools)],
  sameAs: [site.github, site.work, site.linkedin],
}
const shield = {
  '@type': 'SoftwareApplication', '@id': `${site.url}/scamshield#app`, name: 'ScamShield', alternateName: 'Scam & Phishing Blocker: ScamShield', applicationCategory: 'BrowserApplication',
  operatingSystem: 'Chrome, Edge, Brave, Opera, Firefox', url: url('/scamshield'), installUrl: site.store, sameAs: [site.store, site.firefox, site.scamshield, site.shieldSite],
  license: 'https://www.gnu.org/licenses/gpl-3.0.html', isAccessibleForFree: true, offers: { '@type': 'Offer', price: 0, priceCurrency: 'USD' }, author: me,
}

export const homeJsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    website, person, shield,
    { '@type': 'ProfilePage', '@id': `${site.url}/#page`, url: site.url, name: title, description, inLanguage: 'en', isPartOf: { '@id': website['@id'] }, dateCreated: PUBLISHED, dateModified: HOME_UPDATED, mainEntity: me },
  ],
}

/** Every step from home down to this page. */
export const trail = (p: Page) => way(p.path).map((path) => ({ name: path === '/' ? site.name : nameOf(path), path: path as string }))

const type = { about: 'AboutPage', hub: 'CollectionPage', article: 'Article', app: 'WebPage' } as const
export function jsonLdFor(p: Page) {
  const at = url(p.path)
  const it = {
    '@type': p.path.startsWith('/writing/') ? 'BlogPosting' : type[p.kind], '@id': `${at}#page`, url: at, name: p.heading, description: p.description, inLanguage: 'en', isPartOf: { '@id': website['@id'] },
    image: url(picture(p)), datePublished: p.published ?? PUBLISHED, dateModified: p.updated, author: me, breadcrumb: { '@id': `${at}#trail` },
  }
  const more = {
    about: { mainEntity: me },
    hub: { mainEntity: { '@type': 'ItemList', itemListElement: entriesOf(p).filter((e) => e.to).map((e, i) => ({ '@type': 'ListItem', position: i + 1, name: e.title, url: url(e.to!) })) } },
    article: { headline: p.heading, publisher: me, mainEntityOfPage: at, about: p.root.title, keywords: [...new Set([...(p.path.startsWith('/writing/') ? p.root.by.split(', ') : []), ...p.blocks.flatMap((b) => b.tools ?? [])])].join(', ') },
    app: { mainEntity: { '@id': shield['@id'] } },
  }[p.kind]
  return {
    '@context': 'https://schema.org',
    '@graph': [
      website, person, ...(p.kind === 'app' ? [shield] : []), { ...it, ...more },
      { '@type': 'BreadcrumbList', '@id': `${at}#trail`, itemListElement: trail(p).map((t, i) => ({ '@type': 'ListItem', position: i + 1, name: t.name, item: url(t.path) })) },
    ],
  }
}
