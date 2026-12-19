/** One colour per project. Its lines, and everything that comes out of it, share that colour. */
export const hue = { joel: 'var(--person)', pd: 'var(--pd)', wc: 'var(--wc)', sf: 'var(--sf)', ss: 'var(--ss)', tm: 'var(--person)' } as const

export type ProjectId = 'pd' | 'wc' | 'sf' | 'ss'
export const projects: { id: ProjectId; title: string; by: string }[] = [
  { id: 'pd', title: 'Process Discovery', by: 'I lead the engineering' },
  { id: 'wc', title: 'Opus canvases', by: 'I led four of them' },
  { id: 'sf', title: 'Software Factory', by: 'I lead this project' },
  { id: 'ss', title: 'ScamShield', by: 'My own project' },
]

export type LeafIcon = 'rocket' | 'users' | 'cpu' | 'layers' | 'blocks' | 'undo' | 'doc' | 'zoom' | 'gauge' | 'plug' | 'review' | 'mentor' | 'key' | 'headset'
export type Leaf = { title: string; icon: LeafIcon; text: string; tags: string[] }
export type Branch = { id: 'pd' | 'wc' | 'sf' | 'tm'; title: string; by: string; text: string; leaves: Leaf[] }
export const opus: Branch[] = [
  {
    id: 'pd', title: 'Process Discovery', by: 'I lead the engineering',
    text: 'An AI chat and a shared canvas that help a company map its own processes. The map feeds Opus workflow generation.',
    leaves: [
      { title: 'Prototype to production', icon: 'rocket', text: 'I took it from a prototype to a product that runs in production. The team won the Opus Impact Award 2026 for it.', tags: ['Leadership', 'Product'] },
      { title: 'Multiplayer editing', icon: 'users', text: 'People edit the same map together, with version history. It ran on Yjs first, then moved to a custom conflict engine.', tags: ['Yjs', 'CRDT', 'WebSockets'] },
      { title: 'AI pipelines', icon: 'cpu', text: 'They adapt to the situation and run inside the production service, along with text-to-speech.', tags: ['Anthropic', 'OpenAI', 'ElevenLabs'] },
      { title: 'Front to back', icon: 'layers', text: 'Python APIs behind a React front end, connected to the other Opus services.', tags: ['React', 'FastAPI', 'PostgreSQL', 'Kafka'] },
    ],
  },
  {
    id: 'sf', title: 'Software Factory', by: 'I lead this project', text: 'Give it a ticket, or a whole sprint. AI writes the code, and you get a pull request back.',
    leaves: [
      { title: 'Starts from a ticket', icon: 'plug', text: 'It takes tickets from Jira, one at a time or a whole sprint, and orchestrates the work on them.', tags: ['Jira', 'Orchestration'] },
      { title: 'Ends in a pull request', icon: 'rocket', text: 'AI reads the repository, writes the change and opens a pull request with it.', tags: ['GitHub', 'AI coding'] },
      { title: 'Everyone stays informed', icon: 'headset', text: 'Product managers get a message on Slack. It all runs on Opus workflows, in use inside Opus.', tags: ['Slack', 'Opus workflows'] },
    ],
  },
  {
    id: 'wc', title: 'Opus canvases', by: 'I led four of them',
    text: 'Workflow, document, blueprint and project. I made them feel as quick and smooth as Figma, even when they are full.',
    leaves: [
      { title: 'Workflow canvas', icon: 'blocks', text: 'Where Opus workflows get built. I proposed starting from an open-source project, then led its rewrite.', tags: ['TypeScript', 'Vue', 'Undo and redo'] },
      { title: 'Document canvas', icon: 'doc', text: 'People write and edit the same document together, live, the way they would in Google Docs.', tags: ['Collaborative editing', 'Real time'] },
      { title: 'Large graphs load fast', icon: 'zoom', text: 'Only nodes in the viewport are drawn, and they get simpler as you zoom out. Structure loads first, then heavy content.', tags: ['Virtualization', 'Level of detail', 'Progressive loading'] },
      { title: 'Smooth while people edit', icon: 'undo', text: 'Moving one node never redraws the rest. Pan, zoom and drag aim for 60 fps, and layout runs off the main thread.', tags: ['GPU transforms', 'Memoization', 'Web Workers'] },
      { title: 'Measured, then fixed', icon: 'gauge', text: 'I profile load time and frame rate, then fix the slowest part. Live updates go out small and batched.', tags: ['Profiling', 'Delta sync', 'Frame batching'] },
    ],
  },
  {
    id: 'tm', title: 'Team and platform', by: 'The work around the code', text: 'How we review, test and help each other get better.',
    leaves: [
      { title: 'Code review and CI/CD', icon: 'review', text: 'I set up the review practice, the quality standards and the pipeline that runs our test bench.', tags: ['CI/CD', 'Testing'] },
      { title: 'Mentoring', icon: 'mentor', text: 'I mentor junior and mid-level engineers, and coached the frontend team on AI coding tools.', tags: ['Claude Code', 'Cursor', 'Codex'] },
      { title: 'Access and settings', icon: 'key', text: 'Role-based access for the enterprise app, and an internal kit for settings and feature flags across services.', tags: ['Next.js', 'Zustand', 'SDK'] },
      { title: 'With sales', icon: 'headset', text: 'I join discovery calls and technical demos, turn feedback into product changes, and write docs.', tags: ['Demos', 'Documentation'] },
    ],
  },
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
  { id: 'otani1', title: 'Software Engineer', by: 'Otani Trading', when: 'Sep 2023 to Jul 2024', from: '2023', points: ['Worked directly with vendors, merchants and admins', 'Shipped 7 major features on a B2B platform', 'Built FastAPI services and a GraphQL API', 'Wrote end-to-end tests'], tags: ['FastAPI', 'GraphQL', 'DynamoDB', 'Vue', 'Cypress'] },
  { id: 'otani2', title: 'Senior Software Engineer', by: 'Otani Trading', when: 'Jul 2024 to Feb 2025', from: '2024', points: ['Led a web app for the international flower trade', 'Fine-tuned YOLO v5 to spot flower health and defects in photos', 'Gave growers proof of quality that enabled bulk deals worth millions', 'Owned hosting, CI/CD and monitoring'], tags: ['PyTorch', 'OpenCV', 'GraphQL', 'Figma', 'Docker'] },
  { id: 'opus', title: 'Member of Technical Staff', by: 'Opus', when: 'Jun 2025 to now', from: '2025', points: ['Lead Process Discovery and Software Factory', 'Led the workflow, document, blueprint and project canvases', 'Build React front ends and the Python services behind them', 'Set up code review and CI/CD, and mentor engineers'], tags: ['Next.js', 'FastAPI', 'PostgreSQL', 'Kafka', 'Yjs'] },
]

export type ShieldIcon = 'cpu' | 'database' | 'quiet' | 'store'
export const shield: { id: string; title: string; by: string; icon: ShieldIcon; text: string }[] = [
  { id: 's0', title: 'On your device', by: 'Private by default', icon: 'cpu', text: 'It checks pages on your own computer.' },
  { id: 's1', title: 'Threat feed', by: 'Over 1 million domains', icon: 'database', text: 'I built its feed from a source of over 1 million domains.' },
  { id: 's2', title: 'Quiet by design', by: 'Version 0.15.0', icon: 'quiet', text: 'Fewer false warnings, so ordinary pages show nothing.' },
  { id: 's3', title: 'Out in the world', by: 'Chrome Web Store', icon: 'store', text: 'Open source. I build and maintain it alone.' },
]

export type MoreIcon = 'rocket' | 'degree' | 'badge' | 'languages'
export const more: { title: string; by: string; icon: MoreIcon; hue: string; text: string }[] = [
  { title: 'Cursor for Product Managers', by: 'My own project', icon: 'rocket', hue: 'var(--person)', text: 'An agentic AI product for product managers. Its Y Combinator X26 application reached the top 10%.' },
  { title: 'Computer Science (Hons)', by: 'BITS Pilani Dubai Campus', icon: 'degree', hue: 'var(--ai)', text: 'Bachelor of Engineering, 2015 to 2019. Data structures, artificial intelligence, databases and object-oriented programming.' },
  { title: 'Certifications', by: '16 listed on LinkedIn', icon: 'badge', hue: 'var(--ss)', text: 'AWS Cloud Practitioner is in progress.' },
  { title: 'Languages', by: 'English, Hindi, Malayalam', icon: 'languages', hue: 'var(--wc)', text: 'Fluent English, with conversational Hindi and Malayalam.' },
]

/** Where each job is told in full, on the experience page. */
export const place: Record<string, string> = { alucor: 'alucor', riot: 'riot', otani1: 'otani-engineer', otani2: 'otani-senior', opus: 'opus' }
