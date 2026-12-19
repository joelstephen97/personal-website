export const site = {
  url: 'https://joelstephen.vercel.app',
  name: 'Joel Stephen',
  role: 'Senior Frontend Engineer at Opus',
  city: 'Abu Dhabi',
  intro: "I build canvases where people and AI work on the same thing at the same time. I've shipped production software since 2019, from React front ends to Python services and AI pipelines.",
  cv: '/Joel-Stephen-CV.pdf',
  email: 'joel.stephen.work@gmail.com',
  github: 'https://github.com/joelstephen97',
  work: 'https://github.com/joel-aaico',
  linkedin: 'https://www.linkedin.com/in/joelthomasstephen',
  scamshield: 'https://github.com/joelstephen97/scamshield',
  store: 'https://chromewebstore.google.com/detail/fojjjofjimbfoddafoampojopijnlihl',
  shieldSite: 'https://joelstephen97.github.io/scamshield/',
} as const

export const sections = [
  { id: 'top', name: 'Start' },
  { id: 'opus', name: 'Opus' },
  { id: 'career', name: 'Career' },
  { id: 'writing', name: 'Writing' },
  { id: 'scamshield', name: 'ScamShield' },
  { id: 'skills', name: 'Skills' },
  { id: 'contact', name: 'Contact' },
] as const
export type SectionId = (typeof sections)[number]['id']
