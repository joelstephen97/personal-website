/** Every tool in the stack, where it was used, and how a job post might spell it. */
export const tools = {
  React: { where: 'Process Discovery and the enterprise app at Opus, and the new site at RIOT.', find: /\breact(?:\.?js)?\b(?! native)/i },
  'Next.js': { where: 'The front end of Process Discovery.', find: /\bnext\.?\s?js\b/i },
  TypeScript: { where: 'The workflow canvas at Opus, and the new site at RIOT.', find: /\b[Tt]ype[Ss]cript\b|\bTS\b/ },
  Vue: { where: 'The workflow canvas at Opus, and prototypes at Otani Trading.', find: /\bvue(?:\.?js)?\b/i },
  Zustand: { where: 'State in the enterprise app at Opus.', find: /\bzustand\b/i },
  'Tailwind CSS': { where: 'Part of my front-end kit.', find: /\btailwind\b/i },
  shadcn: { where: 'The flower trade app at Otani Trading.', find: /\bshadcn\b/i },
  Figma: { where: 'I designed the flower trade app in it.', find: /\bfigma\b/i },
  Yjs: { where: 'Multiplayer editing in Process Discovery, in production.', find: /\byjs\b|\bcrdts?\b/i },
  WebSockets: { where: 'Connects Process Discovery to other Opus services.', find: /\bweb\s?sockets?\b/i },
  Kafka: { where: 'Connects Process Discovery to other Opus services.', find: /\bkafka\b/i },
  Python: { where: 'Services at Opus, Otani Trading and Alucor, and automation at RIOT.', find: /\bpython\b/i },
  FastAPI: { where: 'The Process Discovery APIs, and services at Otani Trading.', find: /\bfast\s?api\b/i },
  Pydantic: { where: 'The Process Discovery APIs, and services at Otani Trading.', find: /\bpydantic\b/i },
  Django: { where: 'The app that replaced an Excel workflow at Alucor.', find: /\bdjango\b/i },
  'Node.js': { where: 'The new site at RIOT.', find: /\bnode(?:\.?\s?js)?\b/i },
  GraphQL: { where: 'Strawberry and URQL at Otani Trading.', find: /\bgraphql\b/i },
  PostgreSQL: { where: 'The database behind the Process Discovery APIs.', find: /\bpostgres(?:ql)?\b/i },
  MySQL: { where: 'Part of my backend kit.', find: /\bmysql\b/i },
  DynamoDB: { where: 'Behind a GraphQL API at Otani Trading.', find: /\bdynamo\s?db\b/i },
  Redis: { where: 'Part of my backend kit.', find: /\bredis\b/i },
  SQLAlchemy: { where: 'The Django app at Alucor.', find: /\bsqlalchemy\b/i },
  Anthropic: { where: 'AI pipelines in Process Discovery.', find: /\banthropic\b|\bclaude\b/i },
  OpenAI: { where: 'AI pipelines in Process Discovery.', find: /\bopen\s?ai\b|\bgpt\b/i },
  ElevenLabs: { where: 'Text-to-speech in production at Opus.', find: /\beleven\s?labs\b/i },
  Agents: { where: 'Agentic systems with tool use, in production.', find: /\bagentic\b|\bai agents?\b|\btool use\b/i },
  RAG: { where: 'Retrieval, in production.', find: /\bRAG\b|\b[Rr]etrieval[- ][Aa]ugmented\b/ },
  Evaluation: { where: 'Scoring model output against test sets.', find: /\bevals?\b|\b(?:LLMs?|RAG|AI|models?|prompts?|agents?)\b[^.\n]{0,40}\bevaluat/i },
  PyTorch: { where: 'Fine-tuning on photos I labelled myself.', find: /\bpytorch\b/i },
  OpenCV: { where: 'Finding flower health and defects in photos.', find: /\bopencv\b/i },
  'Fine-tuning': { where: 'Language models, and YOLO v5 for flower photos.', find: /\bfine[- ]?tun(?:e|ed|ing)\b/i },
  Docker: { where: 'Containers deployed to AWS, Azure and Vercel.', find: /\bdocker\b/i },
  'CI/CD': { where: 'The test bench pipeline at Opus, and the pipeline at Otani Trading.', find: /\bci\s?\/?\s?cd\b|\bcontinuous (?:integration|delivery|deployment)\b/i },
  AWS: { where: 'Container deployments. Cloud Practitioner is in progress.', find: /\baws\b|\bamazon web services\b/i },
  Azure: { where: 'Container deployments.', find: /\bazure\b/i },
  Vercel: { where: 'Deployments.', find: /\bvercel\b/i },
  Pytest: { where: 'End-to-end tests at Otani Trading.', find: /\bpytest\b/i },
  Cypress: { where: 'End-to-end tests at Otani Trading.', find: /\bcypress\b/i },
} satisfies Record<string, { where: string; find: RegExp }>

export type Tool = keyof typeof tools

/** Things people often ask for that are not in the stack. Saying so beats changing the subject. */
export const elsewhere: Record<string, RegExp> = {
  Kubernetes: /\bkubernetes\b|\bk8s\b/i,
  Terraform: /\bterraform\b/i,
  Go: /\bgolang\b|\bGo\b(?=\s*[,/()]|\s+(?:and|or|services|backend|developer|engineer))/,
  Rust: /\brust\b/i,
  Java: /\bjava\b(?!\s?script)/i,
  Kotlin: /\bkotlin\b/i,
  Swift: /\bswift(?:ui)?\b/i,
  'C#': /\bc#|\.net\b/i,
  'C++': /\bc\+\+/i,
  Ruby: /\bruby\b/i,
  PHP: /\bphp\b|\blaravel\b/i,
  Angular: /\bangular\b/i,
  Svelte: /\bsvelte(?:kit)?\b/i,
  'React Native': /\breact native\b/i,
  Flutter: /\bflutter\b/i,
  Spark: /\b(?:apache |py)spark\b/i,
  Snowflake: /\bsnowflake\b/i,
  Salesforce: /\bsalesforce\b/i,
  GCP: /\bgcp\b|\bgoogle cloud\b/i,
  MongoDB: /\bmongo(?:db)?\b/i,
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
