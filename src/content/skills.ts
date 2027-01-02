import type { FactId } from './facts'

/** `fact` is what the canvas shows when somebody asks about it. */
export type Known = { where: string; to?: string; find: RegExp; fact?: FactId }
/** Every tool in the stack, where it was used, and how a job post might spell it. */
export const tools = {
  React: { where: 'Process Discovery and the enterprise app at Opus, and the new site at RIOT.', to: '/work/process-discovery#the-services-behind-it', find: /\breact(?:\.?js)?\b(?!\s+(?:native|to|quickly|fast|well|when|calmly|under)\b)/i },
  'Next.js': { where: 'The front end of Process Discovery.', to: '/work/process-discovery#the-services-behind-it', find: /\bnext\.?\s?js\b/i },
  TypeScript: { where: 'The workflow canvas at Opus, and the new site at RIOT.', to: '/work/canvases#the-workflow-canvas', find: /\b[Tt]ype[Ss]cript\b|\bTS\b/ },
  Vue: { where: 'The workflow canvas at Opus, and prototypes at Otani Trading.', to: '/work/canvases#the-workflow-canvas', find: /\bvue(?:\.?js)?\b/i },
  Zustand: { where: 'State in the enterprise app at Opus.', to: '/experience#team', find: /\bzustand\b/i },
  'Tailwind CSS': { where: 'The product at Opus, and this website.', to: '/work/own-projects#this-website', find: /\btailwind\b/i },
  shadcn: { where: 'The flower trade app at Otani Trading.', to: '/work/flower-trade-app#from-figma-to-production', find: /\bshadcn\b/i },
  Figma: { where: 'I designed the flower trade app in it.', to: '/work/flower-trade-app#from-figma-to-production', find: /\bfigma\b/i },
  Yjs: { where: 'Multiplayer editing in Process Discovery, in production.', to: '/work/process-discovery#many-people-one-map', find: /\byjs\b|\bcrdts?\b/i },
  WebSockets: { where: 'Connects Process Discovery to other Opus services.', to: '/work/process-discovery#many-people-one-map', find: /\bweb\s?sockets?\b/i },
  Kafka: { where: 'Connects Process Discovery to other Opus services.', to: '/work/process-discovery#the-services-behind-it', find: /\bkafka\b/i },
  Python: { where: 'Services at Opus, Otani Trading and Alucor, and automation at RIOT.', to: '/work/process-discovery#the-services-behind-it', find: /\bpython\b/i },
  FastAPI: { where: 'The Process Discovery APIs, and services at Otani Trading.', to: '/work/process-discovery#the-services-behind-it', find: /\bfast\s?api\b/i },
  Pydantic: { where: 'The Process Discovery APIs, and services at Otani Trading.', to: '/work/process-discovery#the-services-behind-it', find: /\bpydantic\b/i },
  Django: { where: 'The app that replaced an Excel workflow at Alucor.', to: '/experience#alucor', find: /\bdjango\b/i },
  'Node.js': { where: 'The new site at RIOT.', to: '/experience#riot', find: /\bnode(?:\.?\s?js)?\b/i },
  GraphQL: { where: 'Strawberry and URQL at Otani Trading.', to: '/work/flower-trade-app#from-figma-to-production', find: /\bgraphql\b/i },
  PostgreSQL: { where: 'The database behind the Process Discovery APIs.', to: '/work/process-discovery#the-services-behind-it', find: /\bpostgres(?:ql)?\b/i },
  MySQL: { where: 'Part of my backend kit.', find: /\bmysql\b/i },
  DynamoDB: { where: 'Behind a GraphQL API at Otani Trading.', to: '/work/flower-trade-app#the-platform-before-it', find: /\bdynamo\s?db\b/i },
  Redis: { where: 'Part of my backend kit.', find: /\bredis\b/i },
  SQLAlchemy: { where: 'The Django app at Alucor.', to: '/experience#alucor', find: /\bsqlalchemy\b/i },
  Anthropic: { where: 'AI pipelines in Process Discovery.', to: '/work/process-discovery#ai-that-runs-in-production', find: /\banthropic\b|\bclaude\b/i },
  OpenAI: { where: 'AI pipelines in Process Discovery.', to: '/work/process-discovery#ai-that-runs-in-production', find: /\bopen\s?ai\b|\bgpt\b/i },
  ElevenLabs: { where: 'Text-to-speech in production at Opus.', to: '/work/process-discovery#ai-that-runs-in-production', find: /\beleven\s?labs\b/i },
  Agents: { where: 'Agentic systems with tool use, in production.', to: '/work/process-discovery#five-designs-for-an-ai-that-edits-a-map', find: /\bagentic\b|\bai agents?\b|\btool use\b/i },
  RAG: { where: 'Retrieval, in production.', find: /\bRAG\b|\b[Rr]etrieval[- ][Aa]ugmented\b/ },
  Evaluation: { where: 'Scoring model output against test sets.', find: /\bevals?\b|\b(?:LLMs?|RAG|AI|models?|prompts?|agents?)\b[^.\n]{0,40}\bevaluat/i },
  PyTorch: { where: 'Fine-tuning on photos I labelled myself.', to: '/work/flower-trade-app#seeing-defects-in-a-photo', find: /\bpytorch\b/i },
  OpenCV: { where: 'Finding flower health and defects in photos.', to: '/work/flower-trade-app#seeing-defects-in-a-photo', find: /\bopencv\b/i },
  'Fine-tuning': { where: 'Language models, and YOLO v5 for flower photos.', to: '/work/flower-trade-app#seeing-defects-in-a-photo', find: /\bfine[- ]?tun(?:e|ed|ing)\b/i },
  Docker: { where: 'Containers deployed to AWS, Azure and Vercel.', to: '/work/flower-trade-app#from-figma-to-production', find: /\bdocker\b/i },
  'CI/CD': { where: 'The test bench pipeline at Opus, and the pipeline at Otani Trading.', to: '/experience#team', find: /\bci\s?\/?\s?cd\b|\bcontinuous (?:integration|delivery|deployment)\b/i },
  AWS: { where: 'Container deployments. Cloud Practitioner is in progress.', find: /\baws\b|\bamazon web services\b/i },
  Azure: { where: 'Container deployments.', find: /\bazure\b/i },
  Vercel: { where: 'Deployments.', find: /\bvercel\b/i },
  Pytest: { where: 'End-to-end tests at Otani Trading.', to: '/work/flower-trade-app#the-platform-before-it', find: /\bpytest\b/i },
  Cypress: { where: 'End-to-end tests at Otani Trading.', to: '/work/flower-trade-app#the-platform-before-it', find: /\bcypress\b/i },
} satisfies Record<string, Known>

export type Tool = keyof typeof tools

/** What every job post names, and what the tools above already stand on. And tools I have used that have no card on the skills board. */
export const basics: Record<string, Known> = {
  JavaScript: { where: 'Under every front end I have built.', find: /\bjavascript\b|\bES6\b|(?<![.\w])JS\b/i },
  'HTML and CSS': { where: 'Under every front end I have built.', find: /\bhtml5?\b|\bcss3?\b/i },
  SQL: { where: 'PostgreSQL behind the Process Discovery APIs.', to: '/work/process-discovery#the-services-behind-it', find: /\bSQL\b/ },
  'REST APIs': { where: 'At Opus, Otani Trading and Alucor.', find: /\brest(?:ful)?[\s-]+(?:apis?|services?|endpoints?)\b|\bRESTful\b/i },
  Go: { where: 'A command-line tool of my own.', to: '/work/own-projects#tools-for-my-own-work', fact: 'workshop', find: /\b(?:golang|Golang)\b|(?:[,/(]\s*|\b(?:and|or|in|with|using|used|know)\s+)Go\b(?![\s-]+to\b|-)|\bGo\b(?=\s*[,/]\s*\S|\s+(?:services?|backend|developer|engineer|experience|programming)\b)/ },
  Kotlin: { where: 'Stillhand, my own Android assistant.', to: '/work/own-projects#stillhand', fact: 'workshop', find: /\bkotlin\b/i },
  Kubernetes: { where: 'The configuration portal at Opus.', to: '/work/configuration-portal#my-part-in-it', fact: 'flags', find: /\bkubernetes\b|\bk8s\b/i },
  'React Flow': { where: 'The process canvases at Opus, and a film made of nodes.', to: '/work/canvases/react-flow', find: /\breact\s?flow\b|\bxyflow\b/i },
  ProseMirror: { where: 'The document editor at Opus, with Tiptap.', to: '/work/canvases#the-document-canvas', find: /\bprosemirror\b|\btiptap\b/i },
  Playwright: { where: 'Browser tests and speed measurements at Opus.', to: '/work/canvases#two-thousand-cards-for-one-rename', find: /\bplaywright\b/i },
  Vitest: { where: 'Front-end tests at Opus, and on this website.', find: /\bvitest\b/i },
  Storybook: { where: 'Components I added to the design system at Opus.', find: /\bstorybook\b/i },
  NestJS: { where: 'Platform endpoints at Opus.', find: /\bnest\.?js\b/i },
  'GitHub Actions': { where: 'Checks and releases at Opus, and on this website.', find: /\bgithub actions\b/i },
  MCP: { where: 'A server for one of my own tools.', to: '/work/own-projects#tools-for-my-own-work', fact: 'workshop', find: /\bMCP\b|\bmodel context protocol\b/i },
  Git: { where: 'Every day, with code review on GitHub.', find: /\bgit(?:hub)?\b(?!\s+actions)/i },
}

/** Asked for often, and close to something in the stack. The page says which, and that it isn't the same. */
export const related: Record<string, { mine: Tool[]; find: RegExp }> = {
  Angular: { mine: ['React', 'Vue'], find: /\bangular\b/i },
  Svelte: { mine: ['React', 'Vue'], find: /\bsvelte(?:kit)?\b/i },
  Nuxt: { mine: ['Vue', 'Next.js'], find: /\bnuxt(?:\.?js)?\b/i },
  Remix: { mine: ['React', 'Next.js'], find: /\bRemix\b/ },
  'React Native': { mine: ['React'], find: /\breact[\s-]native\b/i },
  Redux: { mine: ['Zustand'], find: /\bredux\b/i },
  MobX: { mine: ['Zustand'], find: /\bmobx\b/i },
  Flask: { mine: ['FastAPI', 'Django'], find: /\bflask\b/i },
  Express: { mine: ['Node.js'], find: /\bexpress\.?js\b|\bExpress\b(?=\s*[,/)])/i },
  GCP: { mine: ['AWS', 'Azure'], find: /\bgcp\b|\bgoogle cloud\b/i },
  MongoDB: { mine: ['DynamoDB', 'PostgreSQL'], find: /\bmongo(?:db)?\b/i },
  'SQL Server': { mine: ['PostgreSQL', 'MySQL'], find: /\b(?:ms\s?)?sql server\b|\bmssql\b/i },
  RabbitMQ: { mine: ['Kafka'], find: /\brabbit\s?mq\b/i },
  Jenkins: { mine: ['CI/CD'], find: /\bjenkins\b/i },
  'GitLab CI': { mine: ['CI/CD'], find: /\bgitlab\b/i },
  Jest: { mine: ['Cypress', 'Pytest'], find: /\bjest\b(?!\s+(?:and|with) fun)/i },
  Selenium: { mine: ['Cypress'], find: /\bselenium\b/i },
  TensorFlow: { mine: ['PyTorch'], find: /\btensor\s?flow\b|\bkeras\b/i },
  LangChain: { mine: ['Agents', 'RAG'], find: /\blang\s?(?:chain|graph)\b/i },
  LlamaIndex: { mine: ['RAG'], find: /\bllama\s?index\b/i },
  'Vector databases': { mine: ['RAG'], find: /\bvector (?:databases?|stores?|dbs?|search)\b|\bpinecone\b|\bpgvector\b|\bweaviate\b/i },
  Gemini: { mine: ['Anthropic', 'OpenAI'], find: /\bGemini\b/ },
}

/** Things people often ask for that are not in the stack. Saying so beats changing the subject. */
export const elsewhere: Record<string, RegExp> = {
  Terraform: /\bterraform\b/i,
  Rust: /\bRust\b/,
  Java: /\bjava\b(?!\s?script)/i,
  Swift: /\bSwiftUI\b|\bSwift\b(?=\s*[,/)]|\s+(?:and|or|developer|engineer)\b|\.?$)/m,
  'C#': /\bc#|\.net\b/i,
  'C++': /\bc\+\+/i,
  Ruby: /\bruby\b/i,
  PHP: /\bphp\b|\blaravel\b/i,
  Scala: /\bscala\b/i,
  Elixir: /\belixir\b/i,
  Ansible: /\bansible\b/i,
  Airflow: /\bairflow\b/i,
  Databricks: /\bdatabricks\b/i,
  dbt: /\bdbt\b/,
  Tableau: /\btableau\b/i,
  'Power BI': /\bpower\s?bi\b/i,
  SAP: /\bSAP\b/,
  Unity: /\bUnity\b(?=\s*[,/)3]|\s+(?:engine|developer))/,
  Flutter: /\bflutter\b/i,
  Spark: /\b(?:apache |py)spark\b/i,
  Snowflake: /\bsnowflake\b/i,
  Salesforce: /\bsalesforce\b/i,
  Elasticsearch: /\belastic\s?search\b/i,
  WebGL: /\bwebgl\b|\bthree\.?js\b/i,
}

export type PartId = 'screen' | 'live' | 'api' | 'data' | 'ai' | 'vision' | 'ship'
/** One working system, from the screen to the server it ships on. `col` is its column, left to right. */
export const parts: { id: PartId; title: string; by: string; col: number; tools: Tool[] }[] = [
  { id: 'screen', title: 'Interface', by: 'What people see and touch', col: 0, tools: ['React', 'Next.js', 'TypeScript', 'Vue', 'Zustand', 'Tailwind CSS', 'shadcn', 'Figma'] },
  { id: 'live', title: 'Real time', by: 'Keeps everyone in step', col: 1, tools: ['Yjs', 'WebSockets', 'Kafka'] },
  { id: 'api', title: 'Services', by: 'Where the work happens', col: 1, tools: ['Python', 'FastAPI', 'Pydantic', 'Django', 'Node.js', 'GraphQL'] },
  { id: 'data', title: 'Data', by: 'What it remembers', col: 2, tools: ['PostgreSQL', 'MySQL', 'DynamoDB', 'Redis', 'SQLAlchemy'] },
  { id: 'ai', title: 'AI', by: 'Models, and agents that use them', col: 2, tools: ['Anthropic', 'OpenAI', 'ElevenLabs', 'Agents', 'RAG', 'Evaluation'] },
  { id: 'vision', title: 'Trained models', by: 'Taught to do one job well', col: 2, tools: ['PyTorch', 'OpenCV', 'Fine-tuning'] },
  { id: 'ship', title: 'Delivery', by: 'Tested, packed and live', col: 3, tools: ['Docker', 'CI/CD', 'AWS', 'Azure', 'Vercel', 'Pytest', 'Cypress'] },
]
export const links: [PartId, PartId][] = [['screen', 'live'], ['screen', 'api'], ['live', 'data'], ['api', 'data'], ['api', 'ai'], ['api', 'vision'], ['data', 'ship'], ['ai', 'ship'], ['vision', 'ship']]

/** Each project lights the parts of the system it used. */
export type Use = { id: string; name: string; hue: string; text: string; on: Tool[] }
export const uses: Use[] = [
  { id: 'pd', name: 'Process Discovery', hue: 'var(--pd)', text: 'React in front, Python services behind, people editing live, and models from Anthropic and OpenAI inside.', on: ['React', 'Next.js', 'Yjs', 'WebSockets', 'Kafka', 'Python', 'FastAPI', 'Pydantic', 'PostgreSQL', 'Anthropic', 'OpenAI', 'ElevenLabs', 'CI/CD'] },
  { id: 'wc', name: 'Workflow canvas', hue: 'var(--wc)', text: 'All front end: a large interactive canvas in TypeScript and Vue.', on: ['TypeScript', 'Vue'] },
  { id: 'flower', name: 'Flower trade app', hue: 'var(--ss)', text: 'Designed in Figma, served over GraphQL, with a vision model that checks flowers in photos.', on: ['Figma', 'shadcn', 'GraphQL', 'Python', 'PyTorch', 'OpenCV', 'Fine-tuning', 'Docker', 'CI/CD'] },
  { id: 'shop', name: 'Commerce site', hue: 'var(--sf)', text: 'A new React and Node.js site at RIOT, with Python scripts doing the routine work.', on: ['TypeScript', 'React', 'Node.js', 'Python'] },
  { id: 'all', name: 'Everything', hue: 'var(--ai)', text: 'The whole kit. Point at any part to see where I used it.', on: Object.keys(tools) as Tool[] },
]
