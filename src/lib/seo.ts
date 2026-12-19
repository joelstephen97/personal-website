import { site } from '@/content/site'
import { tools } from '@/content/skills'

export const title = `${site.name}, ${site.role}`
export const description = 'I build canvases where people and AI work on the same thing at the same time. React front ends, Python services and AI pipelines, in production since 2019.'

export const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'WebSite', '@id': `${site.url}/#site`, url: site.url, name: site.name, inLanguage: 'en', author: { '@id': `${site.url}/#me` } },
    { '@type': 'ProfilePage', '@id': `${site.url}/#page`, url: site.url, name: title, mainEntity: { '@id': `${site.url}/#me` } },
    {
      '@type': 'Person', '@id': `${site.url}/#me`, name: site.name, url: site.url, email: `mailto:${site.email}`,
      jobTitle: 'Senior Frontend Engineer', worksFor: { '@type': 'Organization', name: 'Opus', alternateName: 'AppliedAI' },
      address: { '@type': 'PostalAddress', addressLocality: 'Abu Dhabi', addressCountry: 'AE' },
      alumniOf: { '@type': 'CollegeOrUniversity', name: 'BITS Pilani Dubai Campus' },
      award: 'Opus Impact Award 2026',
      knowsLanguage: ['English', 'Hindi', 'Malayalam'],
      knowsAbout: Object.keys(tools),
      sameAs: [site.github, site.work, site.linkedin],
    },
    { '@type': 'SoftwareApplication', name: 'ScamShield', applicationCategory: 'BrowserApplication', operatingSystem: 'Chrome', url: site.scamshield, author: { '@id': `${site.url}/#me` } },
  ],
}
