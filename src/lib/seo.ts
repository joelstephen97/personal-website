import type { Metadata } from 'next'
import { entriesOf, PUBLISHED, type Page } from '@/content/pages'
import { tools } from '@/content/skills'
import { site } from '@/content/site'
import { nameOf, way } from '@/content/tree'
import { moment } from './day'

export const title = `${site.name} | Software and AI Engineer, Abu Dhabi`
/** Google cuts long ones, so what I do and where comes first. */
export const description = "I'm Joel Stephen, a software engineer and AI engineer at Opus in Abu Dhabi, UAE. I build canvases where people and AI work on the same thing."
export const url = (path: string) => (path === '/' ? site.url : `${site.url}${path}`)
export const picture = (p: Page) => `/og${p.path === '/work' ? '/work' : `/${p.path.split('/').at(-1)}`}.png`
/** Google asks for an article's picture in three shapes, and picks the one that fits. The height is for a width of 1,200. */
export const shapes = { '16x9': 675, '4x3': 900, '1x1': 1200 } as const
export const pictures = (p: Page) => [picture(p), ...(p.path.startsWith('/writing/') ? Object.keys(shapes).map((s) => picture(p).replace('.png', `-${s}.png`)) : [])]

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
    ...(p.kind === 'article' && { publishedTime: moment(p.published ?? PUBLISHED), modifiedTime: moment(p.updated), authors: [site.url] }),
  },
  twitter: { card: 'summary_large_image', title: p.title, description: p.description, images: [picture(p)] },
})

const me = { '@id': `${site.url}/#me` }
/** The name only. When the address is given as a second name, Google may show that instead. */
const website = { '@type': 'WebSite', '@id': `${site.url}/#site`, url: site.url, name: site.name, inLanguage: 'en', author: me, publisher: me }
/** Spelled out on every page, so each one says by itself who it is about. */
const person = {
  '@type': 'Person', '@id': me['@id'], name: site.name, alternateName: 'joelstephen97', givenName: 'Joel', familyName: 'Stephen', disambiguatingDescription: 'Software engineer and AI engineer at Opus (formerly AppliedAI) in Abu Dhabi, United Arab Emirates. Studied at BITS Pilani Dubai Campus.',
  url: site.url, email: `mailto:${site.email}`, description: 'Joel Stephen is a software engineer and AI engineer at Opus in Abu Dhabi, UAE, who builds React front ends, Python services and AI pipelines.',
  jobTitle: 'Member of Technical Staff', worksFor: { '@type': 'Organization', name: 'Opus', alternateName: 'AppliedAI' },
  hasOccupation: [
    ['Software Engineer', 'TypeScript, Python, FastAPI, PostgreSQL, Kafka, WebSockets'],
    ['AI Engineer', 'LLM pipelines, agents, RAG, evaluation, Anthropic and OpenAI models'],
    ['Frontend Engineer', 'React, Next.js, Vue, TypeScript, workflow canvases, real-time collaboration'],
  ].map(([name, skills]) => ({ '@type': 'Occupation', name, occupationLocation: { '@type': 'City', name: 'Abu Dhabi' }, skills })),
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
    // No dates here: Google puts them in front of the description, and there is no room to spare.
    { '@type': 'ProfilePage', '@id': `${site.url}/#page`, url: site.url, name: title, description, inLanguage: 'en', isPartOf: { '@id': website['@id'] }, primaryImageOfPage: { '@type': 'ImageObject', url: url('/og/canvas.png'), width: 1200, height: 1200 }, mainEntity: me },
  ],
}

/** Every step from home down to this page. */
export const trail = (p: Page) => way(p.path).map((path) => ({ name: path === '/' ? site.name : nameOf(path), path: path as string }))

const type = { about: 'AboutPage', hub: 'CollectionPage', article: 'Article', app: 'WebPage' } as const
export function jsonLdFor(p: Page) {
  const at = url(p.path)
  const keywords = [...new Set([...(p.path.startsWith('/writing/') ? p.root.by.split(', ') : []), ...p.blocks.flatMap((b) => b.tools ?? [])])].join(', ')
  const it = {
    '@type': p.path.startsWith('/writing/') ? 'BlogPosting' : type[p.kind], '@id': `${at}#page`, url: at, name: p.heading, description: p.description, inLanguage: 'en', isPartOf: { '@id': website['@id'] },
    image: pictures(p).map(url), datePublished: moment(p.published ?? PUBLISHED), dateModified: moment(p.updated), author: me, breadcrumb: { '@id': `${at}#trail` },
  }
  const more = {
    about: { mainEntity: me },
    hub: { mainEntity: { '@type': 'ItemList', itemListElement: entriesOf(p).filter((e) => e.to).map((e, i) => ({ '@type': 'ListItem', position: i + 1, name: e.title, url: url(e.to!) })) } },
    article: { headline: p.heading, publisher: me, mainEntityOfPage: at, about: p.root.title, ...(keywords && { keywords }) },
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
