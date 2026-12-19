import { site } from './site'

/**
 * The pages behind the canvas. Each one covers a single piece of work in full.
 * Text may use [words](address) for a link. Change `updated` only when the words change: search engines are told that date.
 */
export type PageIcon = 'rocket' | 'users' | 'cpu' | 'layers' | 'blocks' | 'doc' | 'zoom' | 'gauge' | 'plug' | 'mentor' | 'eye' | 'flower' | 'money' | 'pen' | 'database' | 'quiet' | 'store' | 'lock' | 'work' | 'shop' | 'table' | 'map' | 'shield' | 'factory'
/** `code` comes after the text, and `after` follows the code. */
export type Block = { title: string; when?: string; text: string[]; code?: string; after?: string[]; tools?: string[] }
export type PageKind = 'about' | 'hub' | 'article' | 'app'
export type Page = {
  path: `/${string}`
  kind: PageKind
  /** Its name in links and breadcrumbs. */
  name: string
  /** For search results. */
  title: string
  description: string
  heading: string
  /** The heading for the share picture, broken into lines that fit. */
  share: string[]
  lead: string
  hue: string
  updated: string
  root: { title: string; by: string; text: string; icon: PageIcon }
  cards: { title: string; by: string; text: string; icon: PageIcon }[]
  blocks: Block[]
  questions?: { q: string; a: string }[]
  next: string[]
}
export const PUBLISHED = '2026-12-19'

export const pages: Page[] = [
  {
    path: '/experience', kind: 'about', name: 'Experience', hue: 'var(--person)', updated: PUBLISHED,
    title: 'Experience | Joel Stephen, Senior Frontend Engineer',
    description: 'The career of Joel Stephen, senior frontend engineer at Opus in Abu Dhabi: React, Vue and Python, shared canvases and AI products, in production since 2019.',
    heading: 'My experience as a frontend engineer',
    share: ['My experience', 'as a frontend', 'engineer'],
    lead: "I'm Joel Stephen, a senior frontend engineer in Abu Dhabi. I've shipped production software since 2019, across five roles. Today I lead two projects at Opus.",
    root: { title: 'Joel Stephen', by: 'Senior Frontend Engineer', text: 'React and Vue in front, Python services behind, and AI pipelines in between.', icon: 'work' },
    cards: [
      { title: 'Opus', by: 'Jun 2025 to now', text: 'I lead Process Discovery and Software Factory.', icon: 'work' },
      { title: 'Otani Trading', by: 'Sep 2023 to Feb 2025', text: 'From software engineer to leading the flower trade app.', icon: 'flower' },
      { title: 'RIOT', by: 'Sep 2019 to Feb 2023', text: 'Payments, and a new commerce site.', icon: 'shop' },
      { title: 'Alucor', by: 'Jan to Jul 2019', text: 'An Excel workflow, replaced with a Django app.', icon: 'table' },
    ],
    blocks: [
      {
        title: 'Senior Frontend Engineer, Opus', when: 'Jun 2025 to now',
        text: [
          'Opus, formerly AppliedAI, is an AI workflow platform. I lead the engineering on [Process Discovery](/work/process-discovery), which I took from prototype to production. It won its team the Opus Impact Award 2026. I also lead Software Factory, an internal project that points Opus workflow automation at engineering work.',
          'I led [four canvases](/work/canvases): workflow, document, blueprint and project. On the product I work from front to back, with Next.js and React over FastAPI services on PostgreSQL.',
          'Around the code, I set up the code review practice, the quality standards and the CI/CD pipeline that runs our test bench. I mentor junior and mid-level engineers, and I join discovery calls and technical demos with sales.',
        ],
        tools: ['React', 'Next.js', 'Vue', 'TypeScript', 'Python', 'FastAPI', 'PostgreSQL', 'Kafka', 'Yjs', 'WebSockets'],
      },
      {
        title: 'Senior Software Engineer, Otani Trading', when: 'Jul 2024 to Feb 2025',
        text: ['I led a web app for the international flower trade, from requirements and planning to hosting, CI/CD and monitoring. I trained a computer vision model that spots flower health and defects in photos, so growers could prove quality before a sale. [How the flower trade app worked](/work/flower-trade-app).'],
        tools: ['PyTorch', 'OpenCV', 'GraphQL', 'Figma', 'shadcn', 'Docker'],
      },
      {
        title: 'Software Engineer, Otani Trading', when: 'Sep 2023 to Jul 2024',
        text: ['I shipped 7 major features on a large B2B operations platform, working directly with its vendors, merchants and admins. I built FastAPI services and a GraphQL API on DynamoDB, and wrote the end-to-end tests with Pytest and Cypress.'],
        tools: ['FastAPI', 'Pydantic', 'GraphQL', 'DynamoDB', 'Vue', 'Pytest', 'Cypress'],
      },
      {
        title: 'Junior Software Engineer, RIOT', when: 'Sep 2019 to Feb 2023',
        text: ['I integrated 3 payment gateways into a commerce platform, and moved its data to a new site in TypeScript, React and Node.js. Python scripts took over some of the routine operations work.'],
        tools: ['TypeScript', 'React', 'Node.js', 'Python'],
      },
      {
        title: 'SDE Intern, Alucor', when: 'Jan to Jul 2019',
        text: ['I replaced a critical Excel workflow with a Django app, including its REST APIs and LDAP login.'],
        tools: ['Python', 'Django', 'SQLAlchemy'],
      },
      {
        title: 'Education', when: '2015 to 2019',
        text: ['Bachelor of Engineering in Computer Science Engineering (Hons), from BITS Pilani Dubai Campus. AWS Cloud Practitioner is in progress.'],
      },
    ],
    questions: [
      { q: 'Who is Joel Stephen?', a: "I'm a senior frontend engineer at Opus, formerly AppliedAI, in Abu Dhabi. I build canvases where people and AI work on the same thing at the same time." },
      { q: 'What do you specialise in?', a: 'Large interactive canvases: workflow editors, process maps and documents that several people edit at once, and that stay quick when they are full.' },
      { q: 'Do you work on the backend too?', a: 'Yes. I write the Python services behind my front ends, in FastAPI and Pydantic, on PostgreSQL, with Kafka and WebSockets between services.' },
      { q: 'Have you put AI into production?', a: 'Yes. Process Discovery runs AI pipelines on Anthropic and OpenAI models. I have also built agents with tool use, run retrieval (RAG), scored model output against test sets and fine-tuned models.' },
      { q: 'What languages do you speak?', a: 'Fluent English, with conversational Hindi and Malayalam.' },
    ],
    next: ['/work', '/work/process-discovery', '/work/canvases'],
  },
  {
    path: '/work', kind: 'hub', name: 'Work', hue: 'var(--ai)', updated: PUBLISHED,
    title: 'Work | Joel Stephen: workflow canvases and AI products',
    description: 'What Joel Stephen has built: an AI process mapping canvas, a workflow canvas and a document editor at Opus, a flower trade app, and the ScamShield extension.',
    heading: "What I've built",
    share: ["What I've built"],
    lead: 'Most of my work is a shared canvas with something clever behind it. Here are the projects I led, and what each one is for.',
    root: { title: 'Joel Stephen', by: 'Projects I led', text: 'Three at Opus, one at Otani Trading, and one of my own.', icon: 'work' },
    cards: [
      { title: 'Process Discovery', by: 'Opus', text: 'An AI chat and a shared canvas that map how a company works.', icon: 'map' },
      { title: 'The canvases', by: 'Opus', text: 'Workflow, document, blueprint and project.', icon: 'blocks' },
      { title: 'Software Factory', by: 'Opus', text: 'Workflow automation for engineering work.', icon: 'factory' },
      { title: 'Flower trade app', by: 'Otani Trading', text: 'Quality you can check from a photo.', icon: 'flower' },
      { title: 'ScamShield', by: 'My own extension', text: 'Spots scam pages on your own device.', icon: 'shield' },
    ],
    blocks: [
      { title: 'Process Discovery', when: 'Opus', text: ["Companies rarely have one clear picture of how their own work gets done. Process Discovery puts an AI chat next to a shared canvas to build that picture, and the map feeds Opus workflow generation. I lead the engineering. [Read about Process Discovery](/work/process-discovery)."] },
      { title: 'Four canvases', when: 'Opus', text: ['I led the workflow, document, blueprint and project canvases, and made them feel as quick as Figma on large graphs. [How I keep a canvas fast](/work/canvases).'] },
      { title: 'Software Factory', when: 'Opus', text: ["Software Factory turns Opus on itself. It connects GitHub, Jira and Slack in one flow, so the company's own workflow automation can take on engineering work. I lead the project, and it is in use inside Opus."] },
      { title: 'Flower trade app', when: 'Otani Trading', text: ['A web app for the international flower trade, with a vision model that checks flowers in photos. I led it from the first requirements to monitoring in production. [How the flower trade app worked](/work/flower-trade-app).'] },
      { title: 'ScamShield', when: 'My own project', text: ['A browser extension that warns you about scam pages, with the checking done on your own device. It is open source, and I build it alone. [How ScamShield works](/scamshield).'] },
    ],
    next: ['/work/process-discovery', '/work/canvases', '/work/flower-trade-app', '/scamshield'],
  },
  {
    path: '/work/process-discovery', kind: 'article', name: 'Process Discovery', hue: 'var(--pd)', updated: PUBLISHED,
    title: 'Process Discovery: AI process mapping | Joel Stephen',
    description: 'How Process Discovery at Opus maps the way a company works, with an AI chat beside a multiplayer canvas. Led from prototype to production by Joel Stephen.',
    heading: 'Process Discovery, an AI canvas for mapping how a company works',
    share: ['Process', 'Discovery'],
    lead: 'An AI chat and a shared canvas that help a company map its own processes. I lead the engineering at Opus, and took it from prototype to production.',
    root: { title: 'Process Discovery', by: 'I lead the engineering', text: 'A map of how work really gets done, made by the people who do it.', icon: 'map' },
    cards: [
      { title: 'Prototype to production', by: 'Opus Impact Award 2026', text: 'It runs in production today, and won its team the award.', icon: 'rocket' },
      { title: 'Multiplayer editing', by: 'Yjs, then our own engine', text: 'People edit the same map together, with version history.', icon: 'users' },
      { title: 'AI pipelines', by: 'Anthropic, OpenAI, ElevenLabs', text: 'They adapt to the situation, inside the production service.', icon: 'cpu' },
      { title: 'Front to back', by: 'React, FastAPI, PostgreSQL', text: 'One shared canvas, and the Python services behind it.', icon: 'layers' },
    ],
    blocks: [
      { title: 'What it does', text: ["Automating a process starts with knowing what the process is. Process Discovery puts an AI chat next to a shared canvas, and people use the two together to map how their company's work gets done.", "The map isn't a picture that gets filed away. It feeds Opus workflow generation, so what people draw becomes the starting point for a workflow that runs."] },
      { title: 'My part in it', text: ['I lead the engineering. I took Process Discovery from a prototype to a product that runs in production, and the team won the Opus Impact Award 2026 for it. I work on both sides of it: the Next.js and React front end, and the Python services behind it.'] },
      { title: 'Many people, one map', text: ['Several people can edit the same map at the same time. The hard part is two people changing the same thing at the same moment, because both changes have to survive or one has to win for a good reason.', 'The first version in production used Yjs, an open-source library built on CRDTs, which are data structures that merge edits without locking anyone out. Later we moved to a custom conflict-resolution engine. Version history sits on top, so a team can see what changed.'], tools: ['Yjs', 'CRDT', 'WebSockets'] },
      { title: 'AI that runs in production', text: ['The AI pipelines run inside the production service, on Anthropic and OpenAI models, and adapt to the situation. ElevenLabs text-to-speech runs there too.'], tools: ['Anthropic', 'OpenAI', 'ElevenLabs'] },
      { title: 'The services behind it', text: ['The APIs are written in FastAPI and Pydantic, on PostgreSQL. REST, Kafka and WebSockets connect Process Discovery to the rest of Opus.'], tools: ['Next.js', 'React', 'FastAPI', 'Pydantic', 'PostgreSQL', 'Kafka'] },
    ],
    questions: [
      { q: 'What is process discovery?', a: 'It is the work of finding out how a process really runs, step by step, before changing or automating it. At Opus, Process Discovery is also the name of the product that helps people do that together.' },
      { q: 'Why put the AI next to a canvas?', a: 'A chat is good for explaining and a map is good for checking. With both on one screen, people can talk a process through and see straight away whether the map is right.' },
    ],
    next: ['/work/canvases', '/experience', '/work/flower-trade-app'],
  },
  {
    path: '/work/canvases', kind: 'article', name: 'Workflow and document canvases', hue: 'var(--wc)', updated: PUBLISHED,
    title: 'Fast workflow and document canvases | Joel Stephen',
    description: 'How Joel Stephen keeps large workflow canvases fast: virtualization, level of detail, staged loading, GPU transforms, frame batching and layout in a web worker.',
    heading: 'Workflow and document canvases that stay fast when they are full',
    share: ['Canvases that', 'stay fast', 'when full'],
    lead: 'I led four canvases at Opus: workflow, document, blueprint and project. This is how I make a large one feel as quick and smooth as Figma.',
    root: { title: 'The canvases', by: 'I led four of them', text: 'Workflow, document, blueprint and project.', icon: 'blocks' },
    cards: [
      { title: 'Workflow canvas', by: 'TypeScript, Vue', text: 'Where Opus workflows get built. I proposed the approach, then led the rewrite.', icon: 'blocks' },
      { title: 'Document canvas', by: 'Collaborative editing', text: 'People write the same document together, live.', icon: 'doc' },
      { title: 'Large graphs load fast', by: 'Virtualization, level of detail', text: 'Only nodes in the viewport are drawn.', icon: 'zoom' },
      { title: 'Measured, then fixed', by: 'Profiling', text: 'I profile first, then fix the slowest part.', icon: 'gauge' },
    ],
    blocks: [
      { title: 'The workflow canvas', text: ['This is where Opus workflows get built, as a graph of connected steps. I proposed starting from an existing open-source project instead of an empty page, then led its rewrite in TypeScript and Vue, with undo and redo.'], tools: ['TypeScript', 'Vue'] },
      { title: 'The document canvas', text: ['People write and edit the same document together, live, the way they would in Google Docs. A document and a graph look different, but they share the same problem: many people, one thing, and nobody should have to wait for anybody else.'] },
      { title: 'Draw only what is on screen', text: ['A large graph is mostly out of view, so drawing all of it is wasted work. With virtualization, only the nodes inside the viewport are drawn, and the rest are added as they come into view.', 'Zoomed out, everything is in view again, so virtualization stops helping. That is where level of detail takes over: each node gets simpler as it gets smaller, because nobody can read a form field that is four pixels tall.'], tools: ['Virtualization', 'Level of detail'] },
      { title: 'Load in stages', text: ['The structure comes first, so people see the shape of their workflow and can start moving around it. Heavy content fills in afterwards. The wait is easier when there is something to do.'], tools: ['Progressive loading'] },
      { title: 'Keep every frame short', text: ['At 60 frames a second, a frame has under 17 milliseconds for everything. Panning and zooming move the canvas with GPU transforms, so nothing has to be laid out again. Changes that arrive in the same frame are applied together.', 'Moving one node should never redraw the others, so nodes are memoized. Automatic layout is heavy arithmetic, so it runs in a web worker, away from the thread that answers the mouse.'], tools: ['GPU transforms', 'Frame batching', 'Memoization', 'Web Workers'] },
      { title: 'Send small updates', text: ['When several people edit at once, sending the whole graph for each change would swamp everyone. Only what changed is sent, in small batches.'], tools: ['Delta sync'] },
      { title: 'Measure before fixing', text: ['I profile load time and frame rate, then fix the slowest part, then measure again. Guessing usually improves something that was never the problem.'], tools: ['Profiling'] },
      { title: 'Try one', text: [`This website runs on a small canvas engine I wrote for it. You can [pick up the cards on the home page](/), throw them, and watch the lines follow. [How it works](/writing/fast-react-canvas) is an article of its own.`] },
    ],
    questions: [
      { q: 'How do you make a workflow canvas fast with thousands of nodes?', a: 'Draw only the nodes in the viewport, simplify them when zoomed out, load the structure before the content, move things with GPU transforms, and run layout in a web worker. Profile first, so you fix the part that is slow.' },
      { q: 'React or Vue for a canvas?', a: 'Either works. I have led canvases in both. What matters more is keeping the framework out of the part that runs on every frame.' },
    ],
    next: ['/writing/fast-react-canvas', '/work/process-discovery', '/experience', '/scamshield'],
  },
  {
    path: '/work/flower-trade-app', kind: 'article', name: 'Flower trade app', hue: 'var(--sf)', updated: PUBLISHED,
    title: 'Flower trade app with computer vision | Joel Stephen',
    description: 'A web app for the international flower trade, with a YOLO v5 model that checks flower health from a photo. Led end to end by Joel Stephen at Otani Trading.',
    heading: 'A flower trade app that checks quality from a photo',
    share: ['Flower quality,', 'checked from', 'a photo'],
    lead: 'At Otani Trading I led a web app for the international flower trade. Growers could prove the quality of their flowers with a photo.',
    root: { title: 'Flower trade app', by: 'Otani Trading, 2024 to 2025', text: 'I led it from the first requirements to monitoring in production.', icon: 'flower' },
    cards: [
      { title: 'Computer vision', by: 'YOLO v5, PyTorch, OpenCV', text: 'Finds flower health and defects in photos.', icon: 'eye' },
      { title: 'Proof that sells', by: 'For growers', text: 'It enabled bulk deals worth millions.', icon: 'money' },
      { title: 'Design', by: 'Figma, shadcn', text: 'I designed the interface as well as building it.', icon: 'pen' },
      { title: 'One data layer', by: 'GraphQL', text: 'URQL in front, Strawberry and Python behind.', icon: 'database' },
    ],
    blocks: [
      { title: 'The problem', text: ["In an international trade, the buyer can't walk over and look at the flowers. The app let growers show their quality instead of only describing it."] },
      { title: 'Seeing defects in a photo', text: ['I fine-tuned YOLO v5 in PyTorch on photos I labelled myself, and used OpenCV to find flower health and defects. Growers could prove quality with a photo, which enabled bulk deals worth millions.'], tools: ['PyTorch', 'YOLO v5', 'OpenCV'] },
      { title: 'From Figma to production', text: ['I led it from requirements and planning onwards. I designed the interface in Figma with shadcn, and chose GraphQL for the data layer, with URQL in the browser and Strawberry on the server. I also owned hosting, Docker, CI/CD and monitoring, and mentored engineers.'], tools: ['Figma', 'shadcn', 'GraphQL', 'Python', 'Docker'] },
      { title: 'The platform before it', text: ['Before that, I shipped 7 major features on a large B2B operations platform at the same company. I built FastAPI services and a GraphQL API on DynamoDB, and tested it end to end with Pytest and Cypress.'], tools: ['FastAPI', 'DynamoDB', 'Pytest', 'Cypress'] },
    ],
    next: ['/experience', '/work/process-discovery', '/work/canvases'],
  },
  {
    path: '/scamshield', kind: 'app', name: 'ScamShield', hue: 'var(--ss)', updated: PUBLISHED,
    title: 'ScamShield: scam page blocker extension | Joel Stephen',
    description: 'ScamShield is a free, open-source browser extension by Joel Stephen. It spots scam and phishing pages before you type anything, checking on your own device.',
    heading: 'ScamShield, a browser extension that spots scam pages',
    share: ['ScamShield'],
    lead: 'A free, open-source extension that warns you about scam pages before you type anything into them. The checking happens on your own device. I build and maintain it alone.',
    root: { title: 'ScamShield', by: 'My own browser extension', text: 'It checks a page while you are still reading it.', icon: 'shield' },
    cards: [
      { title: 'On your device', by: 'Private by default', text: 'It checks pages on your own computer.', icon: 'lock' },
      { title: 'Threat feed', by: 'Over 1 million domains', text: 'Built from a source of over 1 million domains.', icon: 'database' },
      { title: 'Quiet by design', by: 'Tuned on 1.09 million addresses', text: 'Ordinary pages show nothing.', icon: 'quiet' },
      { title: 'Open source', by: 'Chrome Web Store, GitHub', text: 'Anyone can read how it decides.', icon: 'store' },
    ],
    blocks: [
      { title: 'What it does', text: ['A scam page works by looking like a page you trust. ScamShield compares what a page claims to be with where it really is, and warns you when the two don\'t match. An address like paypa1-login.com, with a 1 in place of an l, is a typical case.', 'You can [try it on an address](/#scamshield) on the home page without installing anything.'] },
      { title: 'Your browsing stays with you', text: ['The checks run on your own computer, so the pages you visit are not sent to me.'] },
      { title: 'Where the warnings come from', text: ['I built its threat feed from a source of over 1 million domains. That covers sites already known to be bad. Checks on the page itself look for new ones.'] },
      { title: 'Fewer false alarms', text: ['A warning only works if people believe it. I tuned ScamShield against 1.09 million addresses so that ordinary pages show nothing at all.'] },
      { title: 'Get it', text: [`It is free. [Add ScamShield from the Chrome Web Store](${site.store}), see [the ScamShield website](${site.shieldSite}), or [read the code on GitHub](${site.scamshield}).`] },
    ],
    questions: [
      { q: 'How can I tell if a page is a scam?', a: 'Read the address, not the page. Look for swapped letters, extra words around a brand name, or an ending you don\'t expect. If a message rushed you there, close the page and type the real address yourself.' },
      { q: 'Does ScamShield send my browsing history anywhere?', a: 'No. It checks pages on your own computer.' },
      { q: 'Is ScamShield free?', a: 'Yes. It is free and open source.' },
    ],
    next: ['/work', '/work/canvases', '/experience'],
  },
  {
    path: '/writing', kind: 'hub', name: 'Writing', hue: 'var(--violet)', updated: '2026-12-19',
    title: 'Writing on canvases and live pages | Joel Stephen',
    description: 'Articles by Joel Stephen on building fast canvases and live, shared pages with React and TypeScript, with real code and measured numbers from this website.',
    heading: 'What I learned while building',
    share: ['What I learned', 'while building'],
    lead: 'Short articles on canvases and live pages. The code in them runs on this website, and the numbers come from my own tests.',
    root: { title: 'Writing', by: 'Joel Stephen', text: 'Short articles with working code and measured numbers.', icon: 'pen' },
    cards: [
      { title: 'A fast React canvas', by: 'React, TypeScript', text: 'Keep React out of the motion.', icon: 'gauge' },
      { title: 'Live cursors', by: 'Cloudflare Workers', text: 'What it takes to show 1,000 visitors to each other.', icon: 'users' },
    ],
    blocks: [
      { title: 'How to make a React canvas fast', when: '19 December 2026', text: ['Dragging a card should not make React render anything. How the canvases on this site split the work between React and a plain TypeScript class. [Read about the canvas](/writing/fast-react-canvas).'] },
      { title: 'Live cursors for 1,000 visitors', when: '19 December 2026', text: ["Sending every movement to everybody stops working long before 1,000 people. What I changed, and what the test showed. [Read about the cursors](/writing/live-cursors)."] },
    ],
    next: ['/writing/fast-react-canvas', '/writing/live-cursors', '/work/canvases', '/experience'],
  },
  {
    path: '/writing/fast-react-canvas', kind: 'article', name: 'A fast React canvas', hue: 'var(--wc)', updated: '2026-12-19',
    title: 'How to make a React canvas fast | Joel Stephen',
    description: 'Keep React out of the motion: one class that moves the cards, one animation loop that stops, and reads before writes. With code from a live website.',
    heading: 'How to make a React canvas fast: keep React out of the motion',
    share: ['How to make', 'a React canvas', 'fast'],
    lead: "Drag a card across many React canvases and every mouse move sets state. React renders, compares, and writes one new position. With a few cards you won't notice. With a full canvas, you will.",
    root: { title: 'A fast canvas', by: 'React, TypeScript', text: 'React writes the cards. A plain class moves them.', icon: 'gauge' },
    cards: [
      { title: 'React writes', by: 'Once per card', text: 'Each card is normal HTML.', icon: 'doc' },
      { title: 'A class moves', by: 'No renders while dragging', text: 'Positions go straight to the element.', icon: 'layers' },
      { title: 'One loop', by: 'It stops at rest', text: 'A still canvas costs no frames.', icon: 'quiet' },
      { title: 'Read, then write', by: 'Once per frame', text: 'So the browser lays the page out once.', icon: 'zoom' },
    ],
    blocks: [
      { title: 'React writes the cards, a class moves them', text: ['My own site is a set of small canvases, and React never takes part in the movement. It renders each card once, as normal HTML. A plain TypeScript class called Stage gets a reference to each element and takes over from there. It keeps every position in its own memory and writes it to the element as a transform.', 'Dragging a card causes no React renders at all. React only hears about changes a person would call a change. One example is whether any card has been moved, so the button that tidies up can appear.'], code: `subscribe = (f: () => void) => {
  this.#listeners.add(f)
  return () => void this.#listeners.delete(f)
}
isMoved = () => this.#moved`, after: ['A component reads that with useSyncExternalStore. Sixty position changes a second stay out of it.'] },
      { title: 'One loop for the whole page, and it stops', text: ['Every canvas on the page shares one requestAnimationFrame loop. Each moving thing registers a function, and that function returns false when it has come to rest. When nothing is left, the loop ends.'], code: `function frame(now: number) {
  const dt = Math.min(0.034, (now - last) / 1000)
  last = now
  for (const tick of live) if (!tick(dt, now)) live.delete(tick)
  raf = live.size ? requestAnimationFrame(frame) : 0
}`, after: ["A canvas at rest costs no frames, which matters on a phone battery. The cap on dt helps too: if the browser pauses the tab, the cards carry on from where they were and don't leap."] },
      { title: 'Read everything, then write everything', text: ["Asking for an element's position right after moving another one can make the browser lay the page out again. Do that for each of thirty items and you pay for it thirty times in a frame.", "So the code that draws [visitors' cursors](/writing/live-cursors) works in two passes. The first measures each card it needs, once per frame. The second moves the cursors. With 28 other cursors moving at once on my desktop, the middle frame took 6.1 milliseconds. A 60 Hz screen gives you 16.7."] },
      { title: 'Draw only what can be seen', text: ["A cursor that is off the screen is hidden and skipped. When it comes back, it appears where it is now and doesn't fly in from its old place.", "Larger canvases need more of this: only render the nodes in view, and show less detail when zoomed out. My site doesn't have enough cards to need either, so it has neither. I describe both in [how I keep a large canvas fast](/work/canvases)."] },
      { title: 'Let the page do the layout on small screens', text: ['On a narrow screen the cards sit in normal page flow, and the engine only draws the lines between them. Scrolling, text selection and zoom work the way the browser already does them.'] },
      { title: "Where I'd start", text: ['Open the performance panel, drag something, and look for React in the recording. If it is there on every frame, move the position out of state first.', `The code is [on GitHub](${site.github}/personal-website/tree/main/src/lib/canvas), and you can [drag the cards on the home page](/).`] },
    ],
    next: ['/writing/live-cursors', '/work/canvases', '/writing', '/experience'],
  },
  {
    path: '/writing/live-cursors', kind: 'article', name: 'Live cursors for 1,000 visitors', hue: 'var(--ss)', updated: '2026-12-19',
    title: 'Live cursors for 1,000 visitors | Joel Stephen',
    description: 'How this website shows live cursors to a crowd with Cloudflare Workers and Durable Objects: small groups, bundled messages, and test results for 1,000 visitors.',
    heading: 'Live cursors for 1,000 visitors on Cloudflare Workers',
    share: ['Live cursors', 'for 1,000', 'visitors'],
    lead: "My site shows other visitors' cursors. The first version had one room with 40 places, and sent every movement to everybody in it. That is fine for five people. For 1,000 it can't work.",
    root: { title: 'Live cursors', by: 'Cloudflare Workers, WebSockets', text: 'Show people to each other without drowning anyone.', icon: 'users' },
    cards: [
      { title: 'Groups of 30', by: 'One Durable Object each', text: 'You see your group, and a count of everyone.', icon: 'users' },
      { title: 'Bundles', by: 'Every 66 milliseconds', text: 'Only the latest position is kept.', icon: 'layers' },
      { title: 'Only what you see', by: 'By section', text: 'Nothing is sent for places nobody is looking at.', icon: 'eye' },
      { title: 'A slower pace', by: 'As it fills up', text: 'From 80 to 700 milliseconds between positions.', icon: 'gauge' },
    ],
    blocks: [
      { title: 'The sum that breaks', text: ['If 1,000 people each send 16 positions a second, and each one goes to the 999 others, the server has to send about 16 million messages a second. No clever code saves that design.'] },
      { title: 'Nobody can follow 1,000 cursors', text: ['So visitors are put in groups of 30. You see the people in your group, and a count of everyone on the page. A small lobby knows how many people each room holds, and fills the rooms in order.', 'That changes the sum more than any faster code could. Each message now has at most 29 places to go.'] },
      { title: 'Bundle what happens', text: ['The server collects everything that happens within 66 milliseconds and sends it as one message. Positions are special, because only the latest one matters. If someone moves four times before the bundle goes out, three of those are thrown away.', 'In the test with 1,000 visitors, each browser received 8.7 messages and 1.9 KB a second.'] },
      { title: "Don't send what nobody can see", text: ["Each browser tells the server which sections are on its screen. The server answers with the sections other people can see. If nobody else is looking at yours, your browser stops sending as you move around in it.", 'When you scroll somewhere new, you get the people who are already there.'] },
      { title: 'Slow down as it fills up', text: ['With ten people or fewer, each browser sends a position at most every 80 milliseconds. With 1,000, it is every 700. Cursors glide from one point to the next, so a busy page still looks calm.', 'On the page, [the cursors are moved outside React](/writing/fast-react-canvas). If a device can\'t keep up, they move every other frame.'] },
      { title: 'What the test showed', text: ['I ran 1,000 simulated visitors against the server on one PC. They joined in 1.8 seconds, none were refused, and all of them stayed connected while moving for 10 seconds.', 'The middle delay from one visitor to another was 80 milliseconds. One in a hundred took 450 or more. There was no real network in between, so expect more delay in real life.'] },
      { title: "The part that isn't free", text: ['Messages that arrive at the server count towards the free daily allowance on Cloudflare, and 1,000 people who never stop moving would use it up in about 23 minutes. Real visitors stop to read, so it lasts longer than that. When it does run out, the cursors go away and the rest of the page carries on.', `The server code is [on GitHub](${site.github}/personal-website/tree/main/live). To see it work, [open the home page](/) in two windows.`] },
    ],
    questions: [
      { q: 'How do you show live cursors to a large number of people?', a: 'Split them into small groups, send one bundle of changes per beat, keep only the latest position of each person, and send nothing for places nobody is looking at.' },
    ],
    next: ['/writing/fast-react-canvas', '/work/process-discovery', '/writing', '/work/canvases'],
  },
]

export const page = (path: string) => pages.find((p) => p.path === path)
/** Every address worth indexing, with the day its words last changed. */
export const HOME_UPDATED = '2026-12-19'
export const addresses = [{ path: '', updated: HOME_UPDATED }, ...pages.map((p) => ({ path: p.path, updated: p.updated }))]
