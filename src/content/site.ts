export const site = {
  url: 'https://joelstephen.dev',
  /** Where the site used to live. Every page there sends people here. */
  before: 'joelstephen.vercel.app',
  name: 'Joel Stephen',
  role: 'Member of Technical Staff at Opus',
  city: 'Abu Dhabi',
  short: "I'm a frontend and AI engineer. I build canvases where people and AI work on the same thing at the same time. In production since 2019.",
  intro: "I'm a software, frontend and AI engineer. I build canvases where people and AI work on the same thing at the same time. I've shipped production software since 2019, from React front ends to Python services and AI pipelines.",
  cv: '/Joel-Stephen-CV.pdf',
  email: 'joel.stephen.work@gmail.com',
  github: 'https://github.com/joelstephen97',
  work: 'https://github.com/joel-aaico',
  linkedin: 'https://www.linkedin.com/in/joelthomasstephen',
  scamshield: 'https://github.com/joelstephen97/scamshield',
  store: 'https://chromewebstore.google.com/detail/fojjjofjimbfoddafoampojopijnlihl',
  firefox: 'https://addons.mozilla.org/en-US/firefox/addon/scam-phishing-blocker-scamshie/',
  shieldSite: 'https://joelstephen97.github.io/scamshield/',
} as const

/** Where a visitor can be on the home page. The live server knows these ids, so they stay even when a name changes. */
export const sections = [
  { id: 'top', name: 'the start' },
  { id: 'opus', name: 'Work' },
  { id: 'career', name: 'Experience' },
  { id: 'writing', name: 'Writing' },
  { id: 'contact', name: 'Contact' },
] as const
export type SectionId = (typeof sections)[number]['id']
