/** One colour per project. Its lines, and everything that comes out of it, share that colour. */
export const hue = { joel: 'var(--person)', pd: 'var(--pd)', wc: 'var(--wc)', sf: 'var(--sf)', ss: 'var(--ss)' } as const

export type ProjectId = 'pd' | 'wc' | 'sf' | 'ss'
export const projects: { id: ProjectId; title: string; by: string }[] = [
  { id: 'pd', title: 'Process Discovery', by: 'I lead the engineering' },
  { id: 'wc', title: 'Opus canvases', by: 'I led four of them' },
  { id: 'sf', title: 'Software Factory', by: 'I lead this project' },
  { id: 'ss', title: 'ScamShield', by: 'My own project' },
]

/** In the words of the award itself, as I put them on LinkedIn. */
export const award = {
  title: 'Opus Impact Award 2026',
  text: 'For the best team with the most successful product at Opus. My team won it for Process Discovery, which we took from a prototype to a production-ready system in 3 months.',
}

export type Job = { id: string; title: string; by: string; when: string; from: string; points: string[]; tags: string[] }
export const jobs: Job[] = [
  { id: 'alucor', title: 'SDE Intern', by: 'Alucor', when: 'Jan to Jul 2019', from: '2019', points: ['Replaced a critical Excel workflow with a Django app', 'Built its REST APIs and LDAP login'], tags: ['Python', 'Django', 'SQLAlchemy'] },
  { id: 'riot', title: 'Junior Software Engineer', by: 'RIOT', when: 'Sep 2019 to Feb 2023', from: '2019', points: ['Integrated 3 payment gateways into a commerce platform', 'Moved its data to a new React and Node.js site', 'Automated operations with Python scripts'], tags: ['TypeScript', 'React', 'Node.js'] },
  { id: 'otani1', title: 'Software Engineer', by: 'Otani Trading', when: 'Sep 2023 to Jul 2024', from: '2023', points: ['Shipped 7 major features on a B2B platform', 'Worked directly with vendors, merchants and admins', 'Built FastAPI services and a GraphQL API', 'Wrote end-to-end tests'], tags: ['FastAPI', 'GraphQL', 'DynamoDB', 'Vue', 'Cypress'] },
  { id: 'otani2', title: 'Senior Software Engineer', by: 'Otani Trading', when: 'Jul 2024 to Feb 2025', from: '2024', points: ['Led a web app for the international flower trade', 'Fine-tuned YOLO v5 to spot flower health and defects in photos', 'Gave growers proof of quality that enabled bulk deals worth millions', 'Owned hosting, CI/CD and monitoring'], tags: ['PyTorch', 'OpenCV', 'GraphQL', 'Figma', 'Docker'] },
  { id: 'opus', title: 'Member of Technical Staff', by: 'Opus', when: 'Jun 2025 to now', from: '2025', points: ['Lead Process Discovery and Software Factory', 'Led the workflow, document, blueprint and project canvases', 'Build React front ends and the Python services behind them', 'Set up code review and CI/CD, and mentor engineers'], tags: ['Next.js', 'FastAPI', 'PostgreSQL', 'WebSockets', 'Yjs'] },
]

export type ShieldIcon = 'cpu' | 'database' | 'quiet' | 'store'
export const shield: { id: string; title: string; by: string; icon: ShieldIcon; text: string }[] = [
  { id: 's0', title: 'On your device', by: 'Private by default', icon: 'cpu', text: 'It checks pages on your own computer.' },
  { id: 's1', title: 'Threat feed', by: 'Over 1 million domains', icon: 'database', text: 'I built its feed from a source of over 1 million domains.' },
  { id: 's2', title: 'Quiet by design', by: 'Version 0.15.0', icon: 'quiet', text: 'Fewer false warnings, so ordinary pages show nothing.' },
  { id: 's3', title: 'Out in the world', by: 'Chrome Web Store', icon: 'store', text: 'Open source. I build and maintain it alone.' },
]

export const more: { title: string; by: string; text: string }[] = [
  { title: 'Cursor for Product Managers', by: 'My own project', text: 'An agentic AI product for product managers. Its Y Combinator X26 application reached the top 10%.' },
  { title: 'Computer Science (Hons)', by: 'BITS Pilani Dubai Campus', text: 'Bachelor of Engineering, 2015 to 2019. Data structures, artificial intelligence, databases and object-oriented programming.' },
  { title: 'Certifications', by: '16 listed on LinkedIn', text: 'AWS Cloud Practitioner is in progress.' },
  { title: 'Languages', by: 'English, Hindi, Malayalam', text: 'Fluent English, with conversational Hindi and Malayalam.' },
]

/** Where each job is told in full, on the experience page. */
export const place: Record<string, string> = { alucor: 'alucor', riot: 'riot', otani1: 'otani-engineer', otani2: 'otani-senior', opus: 'opus' }
