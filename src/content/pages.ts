import { essays } from './articles'
import { parts } from './skills'
import { site } from './site'
import { hueOf, nameOf, type Path } from './tree'

/**
 * The pages behind the canvas. Each one covers a single piece of work in full.
 * Text may use [words](address) for a link and `backticks` for code. Change `updated` only when the words change: search engines are told that date.
 */
export type PageIcon = 'rocket' | 'users' | 'cpu' | 'layers' | 'blocks' | 'doc' | 'zoom' | 'gauge' | 'plug' | 'mentor' | 'eye' | 'flower' | 'money' | 'pen' | 'database' | 'quiet' | 'store' | 'lock' | 'work' | 'shop' | 'table' | 'map' | 'shield' | 'factory' | 'pin' | 'ticket' | 'chat'
/** A piece of a job: a project, or a role held there. */
export type Part = { id: string; title: string; by?: string; when?: string; points: string[]; more?: { to: string; text: string }; tools?: string[]; award?: boolean }
/** `code` comes after the text, and `after` follows the code. `id` is its address on the page, `short` its name in the list of contents. */
export type Shot = { src: string; w: number; h: number; alt: string; text: string }
/** Measurements. The first column names what was measured, and `note` says how. */
export type Table = { name: string; head: string[]; rows: string[][]; note: string; /** The cells are sentences, not numbers. */ words?: true }
/** Something that happens in order. */
export type Flow = { name: string; steps: { title: string; text: string }[] }
export type Block = { table?: Table; flow?: Flow; shots?: Shot[]; title: string; id?: string; short?: string; by?: string; place?: string; when?: string; text: string[]; code?: string; file?: string; after?: string[]; parts?: Part[]; tools?: string[]; award?: boolean }
export type SceneName = 'map' | 'graph' | 'factory' | 'flower' | 'scam' | 'drag' | 'crowd' | 'settings' | 'shelf'
/** One thing on a page that lists things. Without `to`, there is no more to read. */
export type Entry = { title: string; by: string; text: string; scene?: SceneName; hue: string; to?: string; date?: string; minutes?: number }
export type PageKind = 'about' | 'hub' | 'article' | 'app'
export type Page = {
  path: Exclude<Path, '/'>
  kind: PageKind
  /** Its name in links and breadcrumbs, from the tree. */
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
  /** The day it went up. Without it, the day the site did. */
  published?: string
  root: { title: string; by: string; text: string; icon: PageIcon }
  /** `to` is the part of the page a card leads to. */
  cards: { title: string; by: string; text: string; icon: PageIcon; to?: string }[]
  /** The picture that stands for this page wherever it is listed. */
  scene?: SceneName
  /** What it says about itself in a list. */
  teaser?: string
  entries?: Entry[]
  blocks: Block[]
  questions?: { q: string; a: string }[]
}
export const PUBLISHED = '2026-12-19'

const written: Omit<Page, 'name' | 'hue'>[] = [
  ...essays,
  {
    path: '/experience', kind: 'about', updated: '2027-01-01',
    title: 'Experience | Joel Stephen, Software and AI Engineer',
    description: 'The career of Joel Stephen, software engineer and AI engineer at Opus in Abu Dhabi, UAE: React, Vue, Python and AI products in production since 2019.',
    heading: 'My experience as a software engineer',
    share: ['My experience', 'as a software', 'engineer'],
    lead: "I'm Joel Stephen, a software and AI engineer in Abu Dhabi, UAE, and a Member of Technical Staff at Opus. I've shipped production software since 2019, across five roles.",
    root: { title: 'Joel Stephen', by: 'Member of Technical Staff', text: 'React and Vue in front, Python services behind, and AI pipelines in between.', icon: 'work' },
    cards: [
      { title: 'Opus', by: 'Jun 2025 to now', text: 'I lead Process Discovery and Software Factory.', icon: 'work', to: 'opus' },
      { title: 'Otani Trading', by: 'Sep 2023 to Feb 2025', text: 'From software engineer to leading the flower trade app.', icon: 'flower', to: 'otani-trading' },
      { title: 'RIOT', by: 'Sep 2019 to Feb 2023', text: 'Payments, and a new commerce site.', icon: 'shop', to: 'riot' },
      { title: 'Alucor', by: 'Jan to Jul 2019', text: 'An Excel workflow, replaced with a Django app.', icon: 'table', to: 'alucor' },
    ],
    blocks: [
      {
        id: 'opus', title: 'Opus', by: 'Member of Technical Staff', place: 'Abu Dhabi', when: 'Jun 2025 to now',
        text: ['Opus, formerly AppliedAI, is an AI workflow platform. I lead two projects there, led four of its canvases, and look after how the team ships.', 'I joined as a Frontend & AI Product Engineer, and became a Member of Technical Staff in June 2026.'],
        parts: [
          {
            id: 'process-discovery', title: 'Process Discovery', by: 'I lead the engineering',
            points: [
              'An AI chat and a shared canvas that help a company map its own processes. The map feeds Opus workflow generation.',
              'My team took it from a prototype to a production-ready system in 3 months, and won the Opus Impact Award 2026 for it.',
              'I shipped multiplayer editing with version history, first on Yjs, later on a custom conflict-resolution engine.',
              'I built its AI pipelines on Anthropic and OpenAI models, and added ElevenLabs text-to-speech.',
              'I work on it front to back: Next.js and React over FastAPI and Pydantic services on PostgreSQL, connected to the rest of Opus by REST, Kafka and WebSockets.',
            ],
            more: { to: '/work/process-discovery', text: 'How Process Discovery works' }, tools: ['Next.js', 'React', 'FastAPI', 'PostgreSQL', 'Kafka', 'Yjs'], award: true,
          },
          {
            id: 'canvases', title: 'Opus canvases', by: 'I led four of them',
            points: [
              'Workflow canvas: I proposed starting from an existing open-source project, then led its rewrite in TypeScript and Vue, with undo and redo.',
              'Document canvas: people write the same document together, live, as in Google Docs.',
              'I also led the blueprint and project canvases.',
              'I made large graphs feel like Figma: only nodes in view are drawn, they get simpler as you zoom out, and layout runs in a web worker. Profiling decided what to fix.',
            ],
            more: { to: '/work/canvases', text: 'How the canvases stay fast' }, tools: ['TypeScript', 'Vue', 'Web Workers'],
          },
          {
            id: 'software-factory', title: 'Software Factory', by: 'I lead this project',
            points: [
              'Give it a ticket or a whole sprint. AI writes the code in the repository, and you get a pull request back.',
              'It takes the work from Jira and tells product managers about it on Slack.',
              'It runs on Opus workflows, and it is in early use inside Opus.',
            ],
            more: { to: '/work/software-factory', text: 'How Software Factory works' }, tools: ['Python', 'GitHub', 'Jira', 'Slack'],
          },
          {
            id: 'configuration-portal', title: 'Configuration portal', by: 'I built most of it',
            points: [
              'An internal portal where engineers compare, change and trace the settings of many services.',
              'It has feature flags with targeting, a history with an author for every change, and a check that refuses a copy that would delete something.',
              'Another engineer started the configuration service behind it, and I contributed to that too.',
            ],
            more: { to: '/work/configuration-portal', text: 'How the portal works' }, tools: ['Next.js', 'Python', 'FastAPI', 'PostgreSQL'],
          },
          {
            id: 'team', title: 'Team and platform', by: 'The work around the code',
            points: [
              'I set up the code review practice, the quality standards and the CI/CD pipeline that runs the test bench.',
              'I led the multi-zone setup for the third version of Opus: several Next.js apps behind one address, with smaller builds and their own releases.',
              'I built role-based access for the enterprise app, and an internal kit for settings and feature flags across services.',
              'I mentor junior and mid-level engineers, and coached the frontend team on Claude Code, Cursor and Codex.',
              'I join discovery calls and technical demos with sales, turn feedback into product changes, and write docs.',
            ],
            more: { to: '/writing/nextjs-multi-zones', text: 'What multi-zones really cost' }, tools: ['CI/CD', 'Next.js', 'Multi-Zones', 'Zustand'],
          },
        ],
      },
      {
        id: 'otani-trading', title: 'Otani Trading', by: 'Software Engineer, then Senior Software Engineer', place: 'Dubai', when: 'Sep 2023 to Feb 2025',
        text: ['Two roles in a row: features for a large B2B platform first, then a new product to lead.'],
        parts: [
          {
            id: 'otani-senior', title: 'Senior Software Engineer', when: 'Jul 2024 to Feb 2025',
            points: [
              'I led a web app for the international flower trade, from requirements and planning to hosting, Docker, CI/CD and monitoring.',
              'I fine-tuned YOLO v5 in PyTorch on photos I labelled myself, and used OpenCV to find flower health and defects.',
              'Growers could prove quality with a photo, which enabled bulk deals worth millions.',
              'I designed the interface in Figma with shadcn, chose GraphQL for the data layer, and mentored engineers.',
            ],
            more: { to: '/work/flower-trade-app', text: 'How the flower trade app worked' }, tools: ['PyTorch', 'OpenCV', 'GraphQL', 'Figma', 'Docker'],
          },
          {
            id: 'otani-engineer', title: 'Software Engineer', when: 'Sep 2023 to Jul 2024',
            points: [
              'I shipped 7 major features on a large B2B operations platform, working directly with its vendors, merchants and admins.',
              'I built services with FastAPI and Pydantic, and a GraphQL API on DynamoDB.',
              'I wrote the end-to-end tests with Pytest and Cypress.',
            ],
            tools: ['FastAPI', 'Pydantic', 'GraphQL', 'DynamoDB', 'Vue', 'Cypress'],
          },
        ],
      },
      {
        id: 'riot', title: 'RIOT', by: 'Junior Software Engineer', place: 'Dubai', when: 'Sep 2019 to Feb 2023',
        text: ['I integrated 3 payment gateways into a commerce platform, and moved its data to a new site in TypeScript, React and Node.js. Python scripts took over some of the routine operations work.'],
        tools: ['TypeScript', 'React', 'Node.js', 'Python'],
      },
      {
        id: 'alucor', title: 'Alucor', by: 'SDE Intern', place: 'Dubai', when: 'Jan to Jul 2019',
        text: ['I replaced a critical Excel workflow with a Django app, including its REST APIs and LDAP login.'],
        tools: ['Python', 'Django', 'SQLAlchemy'],
      },
      {
        id: 'own-products', title: 'My own projects', short: 'Own projects', text: ['What I build outside work.'],
        parts: [
          { id: 'scamshield', title: 'ScamShield', by: 'My own project', when: 'since June 2026', points: ['A free, open-source browser extension that spots scam pages on your own device. It is on the Chrome Web Store and on Firefox.', 'I built its threat feed from a source of over 1 million domains, and tuned false alarms against 1.09 million addresses.'], more: { to: '/scamshield', text: 'How ScamShield works' } },
          { id: 'cursor-for-pms', title: 'Cursor for Product Managers', by: 'My own project', points: ['An agentic AI product for product managers.', 'Its Y Combinator X26 application reached the top 10%.'] },
          { id: 'more-projects', title: 'And a few more', by: 'My own projects', points: ['A music app, an Android assistant, and the tools I use while I code.'], more: { to: '/work/own-projects', text: 'Things I build for myself' }, tools: ['Next.js', 'Kotlin', 'Python', 'Go'] },
        ],
      },
      { id: 'skills', title: 'Skills', text: ['What I work with, from the screen to the server.'], parts: parts.map((p) => ({ id: `skills-${p.id}`, title: p.title, points: [], tools: p.tools })) },
      {
        id: 'education', title: 'Education', by: 'Bachelor of Engineering in Computer Science Engineering (Hons)', place: 'BITS Pilani Dubai Campus', when: '2015 to 2019',
        text: ['I studied data structures, artificial intelligence, databases and object-oriented programming. Since then I have added 16 certifications, all listed on LinkedIn, and AWS Cloud Practitioner is in progress.', 'I speak fluent English, and conversational Hindi and Malayalam.'],
      },
    ],
    questions: [
      { q: 'Who is Joel Stephen?', a: "I'm a software and AI engineer in Abu Dhabi, and a Member of Technical Staff at Opus, formerly AppliedAI. I build canvases where people and AI work on the same thing at the same time." },
      { q: 'What do you specialise in?', a: 'Large interactive canvases: workflow editors, process maps and documents that several people edit at once, and that stay quick when they are full.' },
      { q: 'Do you work on the backend too?', a: 'Yes. I write the Python services behind my front ends, in FastAPI and Pydantic, on PostgreSQL, with Kafka and WebSockets between services.' },
      { q: 'Have you put AI into production?', a: 'Yes. Process Discovery runs AI pipelines on Anthropic and OpenAI models. I have also built agents with tool use, run retrieval (RAG), scored model output against test sets and fine-tuned models.' },
      { q: 'What languages do you speak?', a: 'Fluent English, with conversational Hindi and Malayalam.' },
    ],
  },
  {
    path: '/work', kind: 'hub', updated: '2026-12-26',
    title: 'Work | Joel Stephen: workflow canvases and AI products',
    description: 'What Joel Stephen has built: an AI process mapping canvas, a workflow canvas and a document editor at Opus, a flower trade app, and the ScamShield extension.',
    heading: "What I've built",
    share: ["What I've built"],
    lead: 'Most of my work is a shared canvas with something clever behind it. Here is what each project is for, and what my part in it was.',
    root: { title: 'Joel Stephen', by: 'What I have built', text: 'At Opus, at Otani Trading, and on my own.', icon: 'work' },
    cards: [
      { title: 'Process Discovery', by: 'Opus', text: 'An AI chat and a shared canvas that map how a company works.', icon: 'map' },
      { title: 'Opus canvases', by: 'Opus', text: 'Workflow, document, blueprint and project.', icon: 'blocks' },
      { title: 'Software Factory', by: 'Opus', text: 'Ticket in, pull request out.', icon: 'factory' },
      { title: 'Flower trade app', by: 'Otani Trading', text: 'Quality you can check from a photo.', icon: 'flower' },
      { title: 'ScamShield', by: 'My own project', text: 'Spots scam pages on your own device.', icon: 'shield' },
      { title: 'Configuration portal', by: 'Opus', text: 'Every setting of every service, in one place.', icon: 'table' },
      { title: 'Things I build for myself', by: 'My own projects', text: 'A music app, an Android assistant and my own tools.', icon: 'blocks' },
    ],
    blocks: [],
    entries: [
      { title: 'Process Discovery', by: 'Opus', scene: 'map', hue: 'var(--pd)', to: '/work/process-discovery', text: 'Companies rarely have one clear picture of how their own work gets done. Process Discovery puts an AI chat next to a shared canvas to build that picture, and the map feeds Opus workflow generation. I lead the engineering.' },
      { title: 'Software Factory', by: 'Opus', scene: 'factory', hue: 'var(--sf)', to: '/work/software-factory', text: 'Give it a ticket, or a whole sprint. AI works on the code, and you get a pull request back. I lead the project, and it is in early use inside Opus.' },
      { title: 'Opus canvases', by: 'Opus', scene: 'graph', hue: 'var(--wc)', to: '/work/canvases', text: 'I led the workflow, document, blueprint and project canvases, and made them feel as quick as Figma on large graphs.' },
      { title: 'Flower trade app', by: 'Otani Trading', scene: 'flower', hue: 'var(--sf)', to: '/work/flower-trade-app', text: 'A web app for the international flower trade, with a vision model that checks flowers in photos. I led it from the first requirements to production.' },
      { title: 'ScamShield', by: 'My own project', scene: 'scam', hue: 'var(--ss)', to: '/scamshield', text: 'My own browser extension, made outside work. It warns you about scam pages, and does the checking on your device. It is free and open source, and I build it alone.' },
      { title: 'Configuration portal', by: 'Opus', scene: 'settings', hue: 'var(--violet)', to: '/work/configuration-portal', text: 'An internal portal where engineers compare, change and trace the settings of many services. Its best feature is a refusal: it will not copy settings when the copy would delete something.' },
      { title: 'Things I build for myself', by: 'My own projects', scene: 'shelf', hue: 'var(--ai)', to: '/work/own-projects', text: 'A music app, an Android assistant, and the tools I use while I code. One of them remembers what I decided last month, so I do not have to.' },
    ],
  },
  {
    path: '/work/process-discovery', kind: 'article', updated: '2027-01-01',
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
      { title: 'My part in it', text: ['I lead the engineering. I took Process Discovery from a prototype to a product that runs in production, and the team won the Opus Impact Award 2026 for it. I work on both sides of it: the Next.js and React front end, and the Python services behind it.'], award: true },
      { title: 'Many people, one map', text: ['Several people can edit the same map at the same time. The hard part is two people changing the same thing at the same moment, because both changes have to survive or one has to win for a good reason.', 'The first version in production used Yjs, an open-source library built on CRDTs, which are data structures that merge edits without locking anyone out. Later we moved to an engine of our own, where a server puts every edit in order. I built the web app side of that change, and worked on the services with other engineers.', 'Version history sits on top, so a team can see what changed and go back.'], tools: ['Yjs', 'CRDT', 'WebSockets'] },
      { title: 'What happens to one edit', text: ['You rename a step. Your browser shows the new name at once and sends a small event. The server gives the event its place in the order, applies it, stores it, and confirms it to everyone who has the map open. If it is refused, only that edit rolls back, and only on your screen.', 'The AI agent goes through the same door. It never writes to the map directly. Its edits are checked, ordered and sent out like anybody else\'s.', 'Undo belongs to a person. It reverses your own last change and leaves everyone else\'s alone. And two people who open the same step at the same moment cannot both get it, because the server owns the lock.', 'I wrote about three parts of this: [who owns undo](/writing/who-owns-undo), [a connection that looked open](/writing/dead-websocket), and [one rename that rendered 2,000 cards](/writing/one-rename).'], tools: ['WebSockets', 'Python', 'Optimistic updates'] },
      { title: 'AI that runs in production', text: ['The AI pipelines run inside the production service, on Anthropic and OpenAI models, and adapt to the situation. ElevenLabs text-to-speech runs there too.'], tools: ['Anthropic', 'OpenAI', 'ElevenLabs'] },
      { title: 'Five designs for an AI that edits a map', text: ['An AI that edits a shared map has to do two things: make the change, and tell the truth about it. In about a month, the design went through five versions.', 'The first one came with the app I moved into the product. It asked the model for a list of operations. Some came back in the wrong shape and were dropped without a word, so the chat said "done" and the map had not changed. The next three added a reviewer, compared whole maps, and had code expand short intents.', 'The fifth replaced all of it with an agent that calls small tools. After each call it sees the new state of the map, and a tool that cannot act says why.', 'What I took from it: when a model keeps missing a rule, move the rule from the prompt into code. And never tell it that something worked when it did not.'], tools: ['Tool-calling agents', 'Structured outputs', 'Evaluation'] },
      { title: 'Faster turns, and half a step back', text: ['In my test, almost all the time in a turn went to model calls waiting for each other. The model often left out one small field, and the whole reply was refused. I worked that field out from the rest of the data, and stopped asking again.', 'I also put the current map straight into the prompt, which made the test much faster again. But that copy was sometimes older than the last click, so the agent could repeat an edit. I took that half out and kept the first.'], table: { name: 'Agent turns before and after', head: ['Six turns', 'Before', 'After'], rows: [['Average turn', '28.8 s', '18.5 s'], ['Model calls in each turn', '5.2', '3.5'], ['Turns with a refused suggestion', '6 of 6', '0 of 6']], note: 'The same conversation before and after, with a real model and a local service. A test, not customer data.' } },
      { title: 'The black rectangle', text: ['A perfectly clear flowchart went in, and the AI found no steps in it. The picture had a transparent background, which turned black before the model saw it. Black lines on black.', 'I put the picture on white first. The same file then gave 9 steps and 9 connections.'] },
      { title: 'The services behind it', text: ['The APIs are written in FastAPI and Pydantic, on PostgreSQL. REST, Kafka and WebSockets connect Process Discovery to the rest of Opus.'], tools: ['Next.js', 'React', 'FastAPI', 'Pydantic', 'PostgreSQL', 'Kafka'] },
    ],
    questions: [
      { q: 'What is process discovery?', a: 'It is the work of finding out how a process really runs, step by step, before changing or automating it. At Opus, Process Discovery is also the name of the product that helps people do that together.' },
      { q: 'Why put the AI next to a canvas?', a: 'A chat is good for explaining and a map is good for checking. With both on one screen, people can talk a process through and see straight away whether the map is right.' },
    ],
    scene: 'map',
  },
  {
    path: '/work/software-factory', kind: 'article', updated: '2026-12-26',
    title: 'Software Factory: ticket to pull request | Joel Stephen',
    description: 'Software Factory at Opus takes a Jira ticket or a whole sprint, has AI work on the code, and opens a pull request. A project led by Joel Stephen.',
    heading: 'Software Factory, from a ticket to a pull request',
    share: ['Software Factory:', 'ticket in, pull', 'request out'],
    lead: 'Give it a ticket, or a whole sprint. AI works on the code, and you get a pull request back. I lead the project at Opus, and I am still building it.',
    root: { title: 'Software Factory', by: 'I lead this project', text: 'It turns tickets into pull requests, on Opus workflows.', icon: 'factory' },
    cards: [
      { title: 'A ticket comes in', by: 'Jira', text: 'One ticket, or a sprint of them.', icon: 'ticket', to: 'what-you-give-it' },
      { title: 'AI writes the code', by: 'In the repository', text: 'It reads what is there, then makes the change.', icon: 'cpu', to: 'what-you-get-back' },
      { title: 'A pull request opens', by: 'GitHub', text: 'With the change already in it.', icon: 'rocket', to: 'what-you-get-back' },
      { title: 'People are told', by: 'Slack', text: 'Product managers get a message.', icon: 'chat', to: 'keeping-people-in-the-loop' },
    ],
    blocks: [
      { title: 'The idea', text: ['The goal is simple to say. You have a ticket in mind, or a sprint of them, and Software Factory goes and solves it. It starts from the words in Jira and ends with a change in the code.'] },
      { title: 'What you give it', text: ['A ticket is enough. You can also hand it a whole sprint, and it works through the tickets in it.'], tools: ['Jira'] },
      { title: 'What you get back', text: ['A pull request. AI looks through the repository, writes the code, and opens the pull request with the change in it.'], tools: ['GitHub'] },
      { title: 'Keeping people in the loop', text: ['Product managers get notifications on Slack, so they hear about the work without having to ask.'], tools: ['Slack'] },
      { title: 'What it runs on', text: ['The steps are Opus workflows, the thing Opus makes. They orchestrate the tickets, the messages and the pull requests, with a Python service behind them. So Opus uses its own platform to build its own software.'], tools: ['Opus workflows', 'Python'] },
      { title: 'Where it is now', text: ['It is in early use inside Opus, and I am still building it. I keep this page general for that reason.'] },
    ],
    scene: 'factory',
  },
  {
    path: '/work/canvases', kind: 'article', updated: '2027-01-02',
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
      { title: 'The workflow canvas', text: ['This is where Opus workflows get built, as a graph of connected steps. I proposed starting from an existing open-source project instead of an empty page, then led its rewrite in TypeScript and Vue, with undo and redo.', 'I designed its preview mode, so people can see which step runs, which one waits and which one failed. I rewrote how steps pass data to each other, and added checks that stop a broken workflow before it runs.', 'One bug from it I still think about: the builder said an input was missing when somebody had set it to `false`. The code asked whether there was a value, and to JavaScript `false` looks like nothing.'], tools: ['TypeScript', 'Vue'] },
      { title: 'The document canvas', text: ['People write and edit the same document together, live, the way they would in Google Docs. A document and a graph look different, but they share the same problem: many people, one thing, and nobody should have to wait for anybody else.', 'I built the front end: the pages, the tables that split across them, and the live editing on top of ProseMirror.'], tools: ['React', 'Tiptap', 'ProseMirror', 'WebSockets'] },
      { title: 'Two thousand cards for one rename', text: ['On a newer process canvas, somebody renames a step. On a test map of 2,000 steps, all 2,000 cards rendered again to show it, and that cost twelve seconds of work in a slowed browser.', 'The fix was to give React nothing new to look at: the same objects, the same callbacks, one changed card. Only the cards in view are mounted, and edits that arrive in the same frame are applied together.'], table: { name: 'Canvas speed before and after', head: ['On a test map', 'Before', 'After'], rows: [['Somebody else renames a step, 2,000 steps', '12.1 s', '0.6 s'], ['Cards rendered for that rename', '2,000', '1'], ['Drag a step for 10 frames, 179 steps', '15.3 s', '1.9 s'], ['Open 5,000 steps, development build', '123 s', '12.7 s']], note: 'Made-up maps on one laptop. The rename and the drag are main-thread time, with the processor slowed four times. Test results, not customer data.' }, after: ['It was not a straight line. The first round made panning slower, and the second fixed that. In the fourth I drew far-away steps as plain blocks. It was faster, but people could no longer use those steps, so I took it out. [The whole story of that rename](/writing/one-rename) has the code.'], tools: ['React', 'React Flow', 'Playwright'] },
      { title: 'The connection that looked open', text: ['After a laptop sleeps, a connection can look open for minutes and deliver nothing. People kept editing, the map showed their edits, and a later refresh took them away.', 'To make it happen on demand, I put a proxy between the browser and the server and froze it. Now the browser expects an answer to every edit. After 20 seconds of silence it opens a new connection and sends the edits again.'], tools: ['WebSockets'] },
      { title: 'Draw only what is on screen', text: ['A large graph is mostly out of view, so drawing all of it is wasted work. With virtualization, only the nodes inside the viewport are drawn, and the rest are added as they come into view.', 'Zoomed out, everything is in view again, so virtualization stops helping. That is where level of detail takes over: each node gets simpler as it gets smaller, because nobody can read a form field that is four pixels tall.'], tools: ['Virtualization', 'Level of detail'] },
      { title: 'Load in stages', text: ['The structure comes first, so people see the shape of their workflow and can start moving around it. Heavy content fills in afterwards. The wait is easier when there is something to do.'], tools: ['Progressive loading'] },
      { title: 'Keep every frame short', text: ['At 60 frames a second, a frame has under 17 milliseconds for everything. Panning and zooming move the canvas with GPU transforms, so nothing has to be laid out again. Changes that arrive in the same frame are applied together.', 'Moving one node should never redraw the others, so nodes are memoized. Automatic layout is heavy arithmetic, so it runs in a web worker, away from the thread that answers the mouse.'], tools: ['GPU transforms', 'Frame batching', 'Memoization', 'Web Workers'] },
      { title: 'Send small updates', text: ['When several people edit at once, sending the whole graph for each change would swamp everyone. Only what changed is sent, in small batches.'], tools: ['Delta sync'] },
      { title: 'Measure before fixing', text: ['I profile load time and frame rate, then fix the slowest part, then measure again. Guessing usually improves something that was never the problem.'], tools: ['Profiling'] },
      { title: 'Try them', id: 'try-one', text: ['I built [a canvas with 10,000 steps](/work/canvases/try) to show this. It has a switch for each idea, so you can turn one off and feel the difference.', 'I also made [a short film out of React Flow nodes](/work/canvases/react-flow), with seven small canvases under it for features I rarely see used.', `This website runs on a small canvas engine I wrote for it. You can [pick up the cards on the home page](/), throw them, and watch the lines follow. [How it works](/writing/fast-react-canvas) is an article of its own.`] },
    ],
    questions: [
      { q: 'How do you make a workflow canvas fast with thousands of nodes?', a: 'Draw only the nodes in the viewport, simplify them when zoomed out, load the structure before the content, move things with GPU transforms, and run layout in a web worker. Profile first, so you fix the part that is slow.' },
      { q: 'React or Vue for a canvas?', a: 'Either works. I have led canvases in both. What matters more is keeping the framework out of the part that runs on every frame.' },
    ],
    scene: 'graph',
  },
  {
    path: '/work/canvases/try', kind: 'article', updated: '2026-12-19',
    title: 'Try a canvas with 10,000 steps | Joel Stephen',
    description: 'A canvas with 10,000 connected steps, in your browser. Zoom, drag, undo, and switch off the tricks that keep it fast to feel what each of them does.',
    heading: 'A canvas with 10,000 steps. Try to slow it down',
    share: ['A canvas with', '10,000 steps.', 'Try it'],
    lead: 'Drag, zoom and move things around. Then switch off one of the tricks below it, and feel what it was doing. The workflow is made up: one day at an airport that does not exist.',
    root: { title: 'The big canvas', by: 'Written from scratch', text: 'Thousands of connected steps in one canvas element.', icon: 'blocks' },
    cards: [
      { title: 'Only what you see', by: 'A grid of squares', text: 'Steps off screen are never looked at.', icon: 'eye', to: 'how-it-finds-what-to-draw' },
      { title: 'Less from far away', by: 'Level of detail', text: 'A step becomes a box, then a bar.', icon: 'zoom', to: 'three-levels-of-detail' },
      { title: 'Alike things together', by: 'Fewer drawing calls', text: 'One path for every shape of a colour.', icon: 'layers', to: 'one-path-for-many-shapes' },
      { title: 'Layout elsewhere', by: 'Web worker', text: 'The page stays free to answer the mouse.', icon: 'cpu', to: 'layout-in-a-worker' },
    ],
    blocks: [
      { title: 'How to use it', text: ['Click the canvas, then scroll to zoom. Drag empty space to move around, and drag a step to move it. Hold shift and drag to choose several. On a phone, tap the canvas first. Then one finger moves it and two zoom.', 'With a keyboard: Enter chooses the step in the middle, the arrow keys follow the lines, and Alt with an arrow key moves a step. Ctrl and Z takes anything back.'] },
      { title: 'How it finds what to draw', text: ['The canvas is divided into squares, and each square keeps a list of the steps in it. To draw a frame, it only opens the squares on the screen. With 10,000 steps, zoomed in, that is usually a small part of them.'], tools: ['Virtualization', 'Spatial index'] },
      { title: 'Three levels of detail', text: ['Zoomed out, everything is on screen again, and skipping has nothing left to skip. So each step gets simpler as it gets smaller. Close up it has a name. Further out it is a box, and from far away a bar, with the name of its group on top.'], tools: ['Level of detail'] },
      { title: 'One path for many shapes', text: ['Every drawing call costs something, however small the shape. So all the steps of one colour go into one path, and are filled in one go.'] },
      { title: 'Layout in a worker', text: ['Tidying up puts the steps of each column in the order that makes the fewest lines cross. It tries up to a dozen times and keeps the best. That is a lot of arithmetic, so it runs in a web worker while the page goes on answering you.'], tools: ['Web Workers'] },
      { title: 'Other people, and the helper', text: ['If someone else is here, you see their cursor and the steps they move. The server remembers moved steps until everyone has left. Names you change and steps you add stay with you.', 'The helper is a small script, not AI. It shows how a machine can work next to you and still be easy to undo.'] },
      { title: 'Where the code is', text: [`It uses no canvas library. The engine, the layout and their tests are [on GitHub](${site.github}/personal-website/tree/main/src/lib/board).`] },
    ],
    scene: 'graph',
  },
  {
    path: '/work/canvases/react-flow', kind: 'article', updated: '2027-01-02',
    title: 'Rare React Flow features, live | Joel Stephen',
    description: 'A short film made of real React Flow nodes, and seven small canvases that show parts of the library I rarely see used. Each one works, with its code.',
    heading: 'A short film made of React Flow nodes',
    share: ['A short film', 'made of React', 'Flow nodes'],
    lead: 'One camera move, no cuts. Every dot is a node and every line is an edge, so you can stop it at any moment and pick something up. Under it are seven parts of React Flow I rarely see used.',
    root: { title: 'The film', by: 'Made with React Flow', text: 'A word made of dots, with a workflow inside one of them.', icon: 'blocks' },
    cards: [
      { title: 'Magnet', by: 'Change middleware', text: 'Correct a drag before the canvas hears of it.', icon: 'pin', to: 'magnet' },
      { title: 'A rope', by: 'Custom connection line', text: 'A line with weight that refuses to go in circles.', icon: 'plug', to: 'rope' },
      { title: 'A careful delete', by: 'onBeforeDelete', text: 'It waits for an answer, and the line heals.', icon: 'quiet', to: 'doubt' },
      { title: 'Flying, not sliding', by: 'Viewport interpolation', text: 'The same trip, by two routes.', icon: 'map', to: 'flight' },
    ],
    blocks: [
      { title: 'How the film is made', text: ['The word is 120 nodes joined by 119 edges. One of those nodes is a group with six cards in it, and the camera is the ordinary React Flow viewport, going a very long way in.', 'The whole film is one function: give it a time, and it returns where everything is. That is why you can drag the time in either direction. Springs usually need to know the past, so the ones here are solved as a formula.', 'On every frame, a small director writes the new places straight to the React Flow store. React Flow passes each node its position, so a plain `memo` would still draw every card again on every frame. Mine compares only its id and its data, and leaves the position out. The lines between the cards are ropes with their own springs, so they swing a little after the cards stop.'], code: `// Shortened. The whole file is behind the link above.
const shot = fly(from, to, ease(progress))
const nodes = nodesStore.getState().nodes.map((n) => (
  { ...n, position: placeAt(n.id, time) }
))

optionsStore.getState().setNodes(nodes)
flow.setViewport({ x: w / 2 - shot.x * zoom, y: h / 2 - shot.y * zoom, zoom })`, file: 'src/lib/film/director.ts', after: ['Take hold of anything and the director lets go. Press play, and everything glides back to where the film had it.'] },
      { title: 'Cards that line up', id: 'magnet', text: ["You can correct a card's position after it has moved, but then it can shake between the two places. A change middleware sits in front of that. It gets every change before it is applied, and can hand back a different one.", 'The pink lines live in a `ViewportPortal`, so they are in the same space as the cards and need no arithmetic for zoom. The middleware is still marked experimental, so its name may change.'], code: `experimental_useOnNodesChangeMiddleware((changes) =>
  changes.map((c) =>
    c.type === 'position' && c.dragging
      ? { ...c, position: snap(c.id, c.position) }
      : c,
  ),
)`, tools: ['Change middleware', 'ViewportPortal'] },
      { title: 'A line with weight', id: 'rope', text: ['The line you pull out is a component of your own. This one is a rope: its ends follow your hand, and its belly comes later.', 'It also turns green or red before you let go. `isValidConnection` follows the existing lines from where you point, and says no if they lead back to where you started.'], code: `const loops = ({ source, target }) => {
  const seen = new Set()
  const leads = (id) => {
    if (id === source) return true
    if (seen.has(id)) return false
    seen.add(id)
    return getOutgoers({ id }, nodes, edges).some((n) => leads(n.id))
  }
  return leads(target)
}

<ReactFlow connectionLineComponent={Rope} isValidConnection={(c) => !loops(c)} />`, tools: ['connectionLineComponent', 'isValidConnection', 'useConnection'] },
      { title: 'Lines without a fixed end', id: 'around', text: ['A handle normally sits on one side, and a card dragged past it gets a line through its middle. Here the edge asks for both nodes with `useInternalNode`, and works out for itself which sides face each other.', 'When that side changes, the end slides round the corner.'], code: `function RopeEdge({ source, target }) {
  const a = useInternalNode(source)
  const b = useInternalNode(target)
  const path = useRope(rectOf(a), rectOf(b))
  return <path ref={path} />
}`, tools: ['useInternalNode', 'Custom edges'] },
      { title: 'From one group to another', id: 'groups', text: ["A node inside a group is placed from the group's corner. Give it a new parent and the same numbers mean somewhere else, so the card jumps. `changeParent` is new in version 13, and does that sum for you.", 'Each bag then grows or shrinks to fit, and its cards settle into a list.'], code: `onNodeDragStop={(_, node) => {
  const bag = flow.getIntersectingNodes(node).find((n) => n.type === 'case')
  if (bag && bag.id !== node.parentId) flow.changeParent(node.id, bag.id)
}}`, tools: ['changeParent', 'getIntersectingNodes'] },
      { title: 'A delete that can wait', id: 'doubt', text: ['`onBeforeDelete` may return a promise. So the question can appear next to the card, with the lines that would go marked in red, and the delete waits for the answer.', 'If you say yes, the two loose ends are joined. The new line has a button on it to take everything back, in an `EdgeToolbar` that stays the same size at any zoom.'], code: `onBeforeDelete={async ({ nodes, edges }) => {
  mark(edges)
  return new Promise((answer) => ask(nodes[0], answer))
}}`, tools: ['onBeforeDelete', 'NodeToolbar', 'EdgeToolbar'] },
      { title: 'One toolbar for many', id: 'together', text: ['A `NodeToolbar` usually belongs to one node. Give it a list of ids and it sits above all of them together, and follows when any of them moves.'], code: `<NodeToolbar nodeId={selected} isVisible={selected.length > 1}>
  <button onClick={() => arrange('fan')}>Fan</button>
</NodeToolbar>`, tools: ['NodeToolbar', 'useOnSelectionChange'] },
      { title: 'Two ways to travel', id: 'flight', text: ['Moving the camera in a straight line over a long distance is a blur. With `smooth`, it rises, crosses, and comes down again, so you see how far apart two things are. The two buttons take the same time.', "The film uses the same idea with my own version of the formula, because it has to be able to run backwards."], code: `flow.setCenter(x, y, { zoom: 1.6, duration: 2000, interpolate: 'smooth' })`, tools: ['Viewport interpolation', 'MiniMap nodeComponent'] },
      { title: 'What is mine and what is not', text: ['At Opus I work on process canvases built with React Flow. [Two thousand cards for one rename](/work/canvases#two-thousand-cards-for-one-rename) is a real problem from there.', `React Flow handles the nodes, dragging, selecting and the camera. The ropes, the film and the seven canvases are mine, and the code is [on GitHub](${site.github}/personal-website/tree/main/src/components/flow).`, 'The cards on my home page and [the canvas with 10,000 steps](/work/canvases/try) use no canvas library at all. Side by side, they show what a library does for you, and what you take on without one.'] },
    ],
    questions: [
      { q: 'Can React Flow animate this many nodes smoothly?', a: 'It depends on what each node draws. React Flow passes the position to your node component, so give memo a comparison that leaves the position out. Then only the thin wrapper around your node updates when it moves. Measure on a slow device before you trust it.' },
      { q: 'How do you stop a connection from making a loop?', a: 'Use isValidConnection. Start at the node the new line would end at, follow the existing lines forward, and refuse the connection if you arrive at the node it starts from.' },
    ],
    scene: 'graph',
  },
  {
    path: '/work/flower-trade-app', kind: 'article', updated: PUBLISHED,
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
    scene: 'flower',
  },
  {
    path: '/work/configuration-portal', kind: 'article', updated: '2026-12-26', published: '2026-12-26',
    title: 'Configuration portal and feature flags | Joel Stephen',
    description: 'An internal portal at Opus where engineers compare, change and trace the settings of many services, with feature flags. Mostly built by Joel Stephen.',
    heading: 'A configuration portal that knows when to refuse',
    share: ['A portal that', 'knows when', 'to refuse'],
    lead: 'An internal portal where engineers compare, change and trace the settings of many services. I built most of it, and contributed to the service behind it.',
    root: { title: 'Configuration portal', by: 'I built most of it', text: 'Every setting of every service, in one place.', icon: 'table' },
    cards: [
      { title: 'Find and compare', by: 'Across every service', text: 'Two environments side by side, with only the real differences.', icon: 'eye', to: 'what-it-does' },
      { title: 'A careful copy', by: 'Nothing gets deleted', text: 'It builds the result first, then checks it.', icon: 'lock', to: 'the-copy-that-would-have-deleted-settings' },
      { title: 'Feature flags', by: 'Off, on, or on for some', text: 'On for everyone asks you twice.', icon: 'plug', to: 'three-kinds-of-on' },
      { title: 'Quick to open', by: '3.2 s to 0.5 s in a test', text: 'The page no longer waits for the slowest answer.', icon: 'gauge', to: 'waiting-for-the-slowest-one' },
    ],
    blocks: [
      { title: 'What it does', text: ['An engineer searches for a setting by name or by value, across all services. They compare two environments, change what they need, and the change becomes a version with an author and a difference.', 'If somebody else changed the same value in the meantime, the save is refused. Any two moments can be compared, and an earlier version can come back.'], tools: ['Next.js', 'React', 'TypeScript'] },
      { title: 'My part in it', text: ['I built most of the portal. Another engineer started the configuration service behind it, and I contributed to that as well.'], tools: ['Python', 'FastAPI', 'PostgreSQL', 'Kubernetes'] },
      { title: 'The copy that would have deleted settings', text: ['The service had one way to apply settings: replace everything. So a plain copy from one environment to another would have removed whatever only the target had.', 'The portal now works out the full result first and asks for a trial run. If the plan deletes anything, it says no.'] },
      { title: 'Three kinds of on', text: ['A feature flag is off, on for some people, or on for everyone. The last one asks for a second yes, because one wrong click there reaches the most people.', 'The portal never works out for itself who gets a feature. It asks the service, so there is only one answer.'] },
      { title: 'Waiting for the slowest one', text: ['No page could start until every environment had answered. I sent the page first and streamed the data of each environment after it.'], table: { name: 'Portal speed before and after', head: ['In a local test', 'Before', 'After'], rows: [['First paint of the service map', '3,192 ms', '544 ms'], ['Service map data complete', '4,474 ms', '1,879 ms'], ['List of all settings, sent size', '1,064 kB', '73 kB']], note: 'Local production builds, with 1.2 to 3 seconds of delay added for each environment. The whole page still took about 3 seconds to finish in both.' } },
      { title: 'The rule that data changed', text: ['Somebody asked for a rule that blocks duplicate links between services. Before writing it I looked at the real settings, and found valid cases it would have refused. It became a warning.'] },
    ],
    scene: 'settings',
  },
  {
    path: '/work/own-projects', kind: 'article', updated: '2027-01-01', published: '2026-12-26',
    title: 'Things I build for myself | Joel Stephen',
    description: 'Projects Joel Stephen builds outside work: the ScamShield extension, a Spotify app, an Android assistant, this website, and tools for coding with AI agents.',
    heading: 'Things I build for myself',
    share: ['Things I build', 'for myself'],
    lead: 'I keep a small workshop. Some of it is out in the world, and some of it only ever has one user.',
    root: { title: 'My workshop', by: 'My own projects', text: 'Made outside work, for the fun of it or because I needed it.', icon: 'blocks' },
    cards: [
      { title: 'ScamShield', by: 'Chrome and Firefox', text: 'Spots scam pages on your own device.', icon: 'shield', to: 'scamshield' },
      { title: 'Soundprint', by: 'Next.js, Spotify, Claude', text: 'Your music, counted and curated.', icon: 'layers', to: 'soundprint' },
      { title: 'This website', by: 'Next.js, Cloudflare', text: 'Two canvas engines and live cursors.', icon: 'users', to: 'this-website' },
      { title: 'Tools for my own work', by: 'Python, TypeScript, Go', text: 'A memory, a control panel and a library.', icon: 'cpu', to: 'tools-for-my-own-work' },
    ],
    blocks: [
      { title: 'ScamShield', text: ['A free browser extension that warns you about scam pages, with the checking done on your own device. It has had 16 releases since June 2026, and it speaks 20 languages. [Try it on an address](/scamshield), without installing anything.'], tools: ['JavaScript', 'Chrome', 'Firefox'] },
      { title: 'Soundprint', text: [`Connect Spotify and it shows your listening as numbers, and as a poster of your year. It sorts your liked songs into a playlist, and once a week a language model picks music you probably have not heard, with a reason for each song. The code is [on GitHub](${site.github}/spotify-curator).`], tools: ['Next.js', 'Claude', 'Redis'] },
      { title: 'Stillhand', text: ['An Android assistant. Ask in plain English and it operates apps for you. It can swap names for placeholders before the model sees them, and it stops to ask before it sends a message.'], tools: ['Kotlin', 'Android'] },
      { title: 'This website', text: [`The canvases here run on engines I wrote. There are two: one [moves ordinary HTML cards](/writing/fast-react-canvas), the other [draws 10,000 steps](/writing/draw-10000-steps). Visitors see [each other's cursors](/writing/live-cursors). The code is [on GitHub](${site.github}/personal-website).`], tools: ['Next.js', 'React', 'Tailwind CSS', 'Cloudflare Workers'] },
      { title: 'Tools for my own work', text: ['A memory for my coding sessions. When a session ends, it writes a short note with the decisions in it. When I start something new, it hands the right notes to my coding agent. Every line of its briefs has to point to a stored fact, or it gets deleted.', 'A control panel for the services on my laptop. It decides which run here and which are remote, and shows why something is unhealthy.', 'And a versioned library of instruction packs for coding agents, so I can see when a copy on another machine is old or changed.'], tools: ['Python', 'TypeScript', 'Go', 'MCP'] },
      { title: 'A blind test for a small decision', text: ['The memory has to rank notes. I had an old way and a new way, and I did not trust my own taste. So I compared them blind, on real prompts, with random notes as a control.', 'The new way won 15 and lost 4. The random notes won 4 and lost 17, which told me the judge could tell good from bad. Then I made it faster: the median ranking call went from 1,228 to 353 milliseconds.'] },
    ],
    scene: 'shelf',
  },
  {
    path: '/scamshield', kind: 'app', updated: PUBLISHED,
    title: 'ScamShield: scam page blocker extension | Joel Stephen',
    description: 'ScamShield is a free, open-source browser extension by Joel Stephen. It spots scam and phishing pages before you type anything, checking on your own device.',
    heading: 'ScamShield, a browser extension that spots scam pages',
    share: ['ScamShield'],
    lead: 'ScamShield is my own project. It is a free, open-source browser extension that warns you about scam pages before you type anything into them, and the checking happens on your own device. I build and maintain it alone.',
    root: { title: 'ScamShield', by: 'My own project, since June 2026', text: 'It checks a page while you are still reading it.', icon: 'shield' },
    cards: [
      { title: 'On your device', by: 'Private by default', text: 'It checks pages on your own computer.', icon: 'lock' },
      { title: 'Threat feed', by: 'Over 1 million domains', text: 'Built from a source of over 1 million domains.', icon: 'database' },
      { title: 'Quiet by design', by: 'Tuned on 1.09 million addresses', text: 'Ordinary pages show nothing.', icon: 'quiet' },
      { title: 'Open source', by: 'Chrome, Firefox, GitHub', text: 'Anyone can read how it decides.', icon: 'store' },
    ],
    blocks: [
      { title: 'What it does', text: ['A scam page works by looking like a page you trust. ScamShield compares what a page claims to be with where it really is, and warns you when the two don\'t match. An address like paypa1-login.com, with a 1 in place of an l, is a typical case.', 'You can [try it on an address](/scamshield#try) at the top of this page without installing anything.'], shots: [
        { src: '/scamshield-popup.webp', w: 325, h: 598, alt: 'The ScamShield popup. It says Dangerous page, looks like PayPal but is not, and lists the reasons.', text: 'The popup on a fake PayPal page, with its reasons.' },
        { src: '/scamshield-blocked.webp', w: 698, h: 434, alt: 'The page ScamShield shows in place of a blocked site, with a button to go back to safety.', text: 'What you see when a site is already on the list.' },
      ] },
      { title: 'Why I built it', text: ['Most scam blockers send the pages you visit to a server and wait for an answer. I wanted the same protection without a record of anyone\'s browsing in someone else\'s database, so I started ScamShield in June 2026, outside work.'] },
      { title: 'Your browsing stays with you', text: ['The checks run on your own computer, so the pages you visit are not sent to me.'] },
      { title: 'Where the warnings come from', text: ['I built its threat feed from a source of over 1 million domains. That covers sites already known to be bad. Checks on the page itself look for new ones.'] },
      { title: 'Fewer false alarms', text: ['A warning only works if people believe it. I tuned ScamShield against 1.09 million addresses so that ordinary pages show nothing at all.'] },
      { title: 'Get it', text: [`It is free. Add ScamShield [from the Chrome Web Store](${site.store}) or [to Firefox](${site.firefox}), see [the ScamShield website](${site.shieldSite}), or [read the code on GitHub](${site.scamshield}).`] },
    ],
    questions: [
      { q: 'How can I tell if a page is a scam?', a: 'Read the address, not the page. Look for swapped letters, extra words around a brand name, or an ending you don\'t expect. If a message rushed you there, close the page and type the real address yourself.' },
      { q: 'Does ScamShield send my browsing history anywhere?', a: 'No. It checks pages on your own computer.' },
      { q: 'Is ScamShield free?', a: 'Yes. It is free and open source.' },
    ],
    scene: 'scam',
  },
  {
    path: '/writing', kind: 'hub', updated: '2027-01-01',
    title: 'Writing on software engineering | Joel Stephen',
    description: 'Articles by Joel Stephen on software engineering: Next.js Multi-Zones, React performance, WebSockets and shared editing, with code and measured numbers.',
    heading: 'Writing on software engineering',
    share: ['What I learned', 'while building'],
    lead: 'Problems from my work on large web apps, and how I solved them. The numbers come from my own tests, and each article says how I measured them.',
    root: { title: 'Writing', by: 'Joel Stephen', text: 'Short articles with working code and measured numbers.', icon: 'pen' },
    cards: [
      { title: 'Next.js Multi-Zones', by: 'Next.js, React', text: 'What the split costs, and how to hide it.', icon: 'layers' },
      { title: 'One rename, 2,000 renders', by: 'React Flow', text: 'Give React nothing new to look at.', icon: 'gauge' },
      { title: 'The WebSocket that was open and dead', by: 'WebSockets', text: 'Open and dead at the same time.', icon: 'plug' },
      { title: 'Undo with other people', by: 'Shared editing', text: 'Whose change goes back?', icon: 'users' },
      { title: 'A fast React canvas', by: 'React, TypeScript', text: 'Keep React out of the motion.', icon: 'gauge' },
      { title: 'Live cursors', by: 'Cloudflare Workers', text: 'What it takes to show 1,000 visitors to each other.', icon: 'users' },
      { title: 'A canvas with 10,000 steps', by: 'Canvas 2D', text: 'What each trick is worth, measured.', icon: 'blocks' },
    ],
    blocks: [],
  },
  {
    path: '/writing/fast-react-canvas', kind: 'article', updated: '2027-01-01',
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
isMoved = () => this.#moved`, file: 'src/lib/canvas/stage.ts', after: ['A component reads that with `useSyncExternalStore`. Sixty position changes a second stay out of it.'] },
      { title: 'One loop for the whole page, and it stops', text: ['Every canvas on the page shares one `requestAnimationFrame` loop. Each moving thing registers a function, and that function returns `false` when it has come to rest. When nothing is left, the loop ends.'], code: `function frame(now: number) {
  const dt = Math.min(0.034, (now - last) / 1000)
  last = now
  for (const tick of live) if (!tick(dt, now)) live.delete(tick)
  raf = live.size ? requestAnimationFrame(frame) : 0
}`, file: 'src/lib/canvas/loop.ts', after: ["A canvas at rest costs no frames, which matters on a phone battery. The cap on `dt` helps too: if the browser pauses the tab, the cards carry on from where they were and don't leap."] },
      { title: 'Read everything, then write everything', text: ["Asking for an element's position right after moving another one can make the browser lay the page out again. Do that for each of thirty items and you pay for it thirty times in a frame.", "So the code that draws [visitors' cursors](/writing/live-cursors) works in two passes. The first measures each card it needs, once per frame. The second moves the cursors. With 28 other cursors moving at once on my desktop, the middle frame took 6.1 milliseconds. A 60 Hz screen gives you 16.7."] },
      { title: 'Draw only what can be seen', text: ["A cursor that is off the screen is hidden and skipped. When it comes back, it appears where it is now and doesn't fly in from its old place.", "Larger canvases need more of this: only render the nodes in view, and show less detail when zoomed out. The cards on my site are too few to need either. [This one with 10,000 steps](/work/canvases/try) needs both, and lets you switch them off."] },
      { title: 'Let the page do the layout on small screens', text: ['On a narrow screen the cards sit in normal page flow, and the engine only draws the lines between them. Scrolling, text selection and zoom work the way the browser already does them.'] },
      { title: "Where I'd start", text: ['Open the performance panel, drag something, and look for React in the recording. If it is there on every frame, move the position out of state first. If your canvas is built on React Flow, [check what renders](/writing/one-rename) before that.', `The code is [on GitHub](${site.github}/personal-website/tree/main/src/lib/canvas), and you can [drag the cards on the home page](/).`] },
    ],
    scene: 'drag',
    teaser: 'Dragging a card should not make React render anything. How the canvases on this site split the work between React and a plain TypeScript class.',
  },
  {
    path: '/writing/live-cursors', kind: 'article', updated: '2027-01-01',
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
      { title: "The part that isn't free", text: ['Messages that arrive at the server count towards the free daily allowance on Cloudflare, and 1,000 people who never stop moving would use it up in about 23 minutes. Real visitors stop to read, so it lasts longer than that. When it does run out, the cursors go away and the rest of the page carries on.', 'A cursor can get lost and nobody minds. An edit can\'t, and [that needs more care](/writing/dead-websocket).', `The server code is [on GitHub](${site.github}/personal-website/tree/main/live). To see it work, [open the home page](/) in two windows.`] },
    ],
    questions: [
      { q: 'How do you show live cursors to a large number of people?', a: 'Split them into small groups, send one bundle of changes per beat, keep only the latest position of each person, and send nothing for places nobody is looking at.' },
    ],
    scene: 'crowd',
    teaser: 'Sending every movement to everybody stops working long before 1,000 people. What I changed, and what the test showed.',
  },
  {
    path: '/writing/draw-10000-steps', kind: 'article', updated: '2027-01-01', published: '2026-12-26',
    title: 'Draw 10,000 connected steps in a browser | Joel Stephen',
    description: 'How to draw 10,000 connected steps on one canvas element: a grid that skips what is off screen, level of detail, batched paths and layout in a web worker.',
    heading: 'How to draw 10,000 connected steps in a browser',
    share: ['Drawing 10,000', 'connected steps', 'in a browser'],
    lead: 'You can move a few dozen HTML cards without bothering React. With thousands of them, the cards themselves are too much. So I built a second canvas that draws everything itself, and put a switch on each trick that keeps it fast.',
    root: { title: 'The big canvas', by: 'TypeScript, Canvas 2D', text: 'One element, however many steps are drawn in it.', icon: 'blocks' },
    cards: [
      { title: 'Only what is on screen', by: 'A grid of squares', text: '160 frames a second with it, 69 without.', icon: 'eye', to: 'only-draw-what-is-on-screen' },
      { title: 'Less from far away', by: 'Level of detail', text: 'A step ends up as a coloured bar.', icon: 'zoom', to: 'draw-less-from-far-away' },
      { title: 'Alike things together', by: 'One path for each colour', text: 'The smallest difference in my test.', icon: 'layers', to: 'draw-alike-things-together' },
      { title: 'Layout elsewhere', by: 'Web worker', text: 'Five missed frames that nobody notices.', icon: 'cpu', to: 'work-out-the-layout-somewhere-else' },
    ],
    blocks: [
      { title: 'Why not HTML', text: ['Every HTML card is something the browser has to lay out, style and keep in memory. One canvas element is a single thing, however many steps are drawn in it. The price is that you lose what HTML gives you for free: text people can select, buttons, focus and screen readers. So the step you pick opens as ordinary HTML, and the keyboard can follow the lines.', 'For a few dozen cards, [HTML and transforms](/writing/fast-react-canvas) are the better choice.'] },
      { title: 'What each trick is worth', text: ['A button under [the canvas](/work/canvases/try) flies the same route every time, across it and out until all of it is in view. I ran it once with everything on, and then with one trick switched off at a time.'], table: { name: 'The same flight with one trick switched off', head: ['Switched off', 'Frames a second', 'To draw one', 'Longest wait'], rows: [['Nothing', '160', '0.6 ms', '24 ms'], ['Draw alike things together', '150', '0.7 ms', '24 ms'], ['Simplify from far away', '120', '0.4 ms', '73 ms'], ['Skip what is off screen', '69', '3.1 ms', '48 ms']], note: '10,000 steps, one run each in Chrome on my desktop PC. Your numbers will differ. "Test it on this device" under the canvas gives you yours.' } },
      { title: 'Only draw what is on screen', text: ['The canvas is divided into squares of 512 units, and each square knows which steps are in it. A frame opens only the squares in view. With this switched off, the same flight across the canvas fell from 160 to 69 frames a second.'] },
      { title: 'Draw less from far away', text: ["Zoomed out, every step is on screen, so skipping doesn't help. A step loses its name first, then its lines and corners, until it is a coloured bar. Without this, the longest wait for a frame went from 24 to 73 milliseconds. That is the stutter you feel when you zoom out."] },
      { title: 'Draw alike things together', text: ['All the steps of one colour go into one path and are filled in one go. This made the smallest difference in my test: 160 frames a second with it, 150 without. I kept it, because a slower machine has less to spare.'] },
      { title: 'Work out the layout somewhere else', text: ['Tidying up sorts each column so that fewer lines cross. For 10,000 steps that took about 31 milliseconds. It sounds short, but at 160 frames a second it is five missed frames. In a web worker, nobody notices.'] },
      { title: 'What I would do for 100,000', text: ["I haven't tested that many. I would look at WebGL first, because at that size the drawing itself becomes the limit.", `[Try to slow it down](/work/canvases/try), or read what [2,000 React cards](/writing/one-rename) needed first. The code is [on GitHub](${site.github}/personal-website/tree/main/src/lib/board).`] },
    ],
    scene: 'graph',
    teaser: 'One canvas element, thousands of steps, and a switch on each trick that keeps it fast. What each one is worth, measured.',
  },
  {
    path: '/abu-dhabi', kind: 'about', updated: '2027-01-01',
    title: 'Joel Stephen, software engineer in Abu Dhabi: the map',
    description: 'Where Joel Stephen lives and works in the United Arab Emirates: a globe you can turn, with every job and the degree in Abu Dhabi and Dubai on the map.',
    heading: 'Joel Stephen in Abu Dhabi',
    share: ['Abu Dhabi,', 'from space'],
    lead: 'I live in Abu Dhabi, in the United Arab Emirates, and work at Opus. My degree and my first four roles were in Dubai, just up the coast.',
    root: { title: 'Abu Dhabi', by: 'Where I live and work', text: 'A globe made of dots, and my career on the map.', icon: 'pin' },
    cards: [
      { title: 'Opus', by: 'Abu Dhabi, Jun 2025 to now', text: 'Member of Technical Staff.', icon: 'work' },
      { title: 'Otani Trading', by: 'Dubai, Sep 2023 to Feb 2025', text: 'Software Engineer, then Senior.', icon: 'flower' },
      { title: 'RIOT', by: 'Dubai, Sep 2019 to Feb 2023', text: 'Junior Software Engineer.', icon: 'shop' },
      { title: 'Alucor', by: 'Dubai, Jan to Jul 2019', text: 'SDE Intern.', icon: 'table' },
    ],
    blocks: [],
  },
]

export const pages: Page[] = written.map((p) => ({ ...p, name: nameOf(p.path), hue: hueOf(p.path) }))
export const page = (path: string) => pages.find((p) => p.path === path)

/** A block's address on its page. */
export const idOf = (b: Pick<Block, 'id' | 'title'>) => b.id ?? b.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
/** At the pace most people read, with code left out. */
const minutes = (p: Page) => Math.max(1, Math.round([p.lead, ...p.blocks.flatMap((b) => [b.title, ...b.text, ...(b.table ? [b.table.note] : []), ...(b.after ?? [])]), ...(p.questions ?? []).flatMap((q) => [q.q, q.a])].join(' ').split(/\s+/).length / 220))
/** Every article, newest first. Adding a page under /writing/ is all it takes to be listed, here and on the home page. */
export const articles: Entry[] = pages.filter((p) => p.path.startsWith('/writing/')).sort((a, b) => b.updated.localeCompare(a.updated))
  .map((p) => ({ title: p.name, by: p.root.by, text: p.teaser ?? p.lead, scene: p.scene, hue: p.hue, to: p.path, date: p.updated, minutes: minutes(p) }))
export const entriesOf = (p: Page) => (p.path === '/writing' ? articles : (p.entries ?? []))
/** Every address worth indexing, with the day its words last changed. */
export const HOME_UPDATED = '2027-01-01'
export const addresses = [{ path: '', updated: HOME_UPDATED }, ...pages.map((p) => ({ path: p.path, updated: p.updated }))]
