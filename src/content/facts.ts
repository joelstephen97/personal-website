/**
 * Everything the agent is allowed to say. It picks from this list and never writes its own.
 * `at` is the card a fact hangs from, and `words` are what people tend to type when they want it.
 */
export type Root = 'joel' | 'pd' | 'wc' | 'sf' | 'ss'
export type Fact = { at: Root; title: string; text: string; words: string }

export const facts = {
  proto: { at: 'pd', title: 'Prototype to live', text: 'I took it from prototype to production, where it runs today.', words: 'lead led leadership leader own ownership product ship shipped launch delivery production manage responsible' },
  award: { at: 'pd', title: 'Opus Impact Award 2026', text: 'A team award, won for Process Discovery.', words: 'award awards prize won win recognition achievement achievements proud best' },
  pipes: { at: 'pd', title: 'AI pipelines', text: 'Built on Anthropic and OpenAI models, and able to adapt to the situation.', words: 'ai llm anthropic claude openai gpt model models pipeline prompt genai' },
  voice: { at: 'pd', title: 'Voice', text: 'ElevenLabs text-to-speech, running in production.', words: 'ai voice speech audio elevenlabs tts sound' },
  multi: { at: 'pd', title: 'Multiplayer editing', text: 'People edit the same map together, with version history.', words: 'realtime multiplayer collaboration collaborative sync live editing version crdt yjs figma' },
  engine: { at: 'pd', title: 'Conflict engine', text: 'Ran on Yjs in production first, then moved to a custom engine.', words: 'realtime yjs crdt conflict sync distributed hard hardest difficult complex challenge engine' },
  api: { at: 'pd', title: 'APIs and data', text: 'Python services in FastAPI and Pydantic, on PostgreSQL.', words: 'backend server python fastapi pydantic postgresql postgres sql database api apis rest services fullstack' },
  wired: { at: 'pd', title: 'Connected services', text: 'Talks to the rest of Opus over REST, Kafka and WebSockets.', words: 'backend kafka websocket websockets rest integration integrations events messaging architecture microservices realtime' },
  front: { at: 'pd', title: 'The front end', text: 'Next.js and React, built around one shared canvas.', words: 'frontend react nextjs typescript javascript ui interface web component components' },
  feeds: { at: 'pd', title: 'From map to workflow', text: 'The process map people make feeds Opus workflow generation.', words: 'workflow workflows process discovery generation map what does' },

  rewrite: { at: 'wc', title: 'Canvas rewrite', text: 'Proposed building on an open-source project, then led the rewrite.', words: 'lead led leadership canvas rewrite architecture opensource decision proposal proposed refactor' },
  docs: { at: 'wc', title: 'Document canvas', text: 'People write the same document together, live, as in Google Docs.', words: 'document documents google editor editing writing realtime multiplayer collaboration collaborative canvas canvases lead led' },
  boards: { at: 'wc', title: 'Four canvases', text: 'Workflow, document, blueprint and project. I led all four.', words: 'canvas canvases blueprint project workflow document figma whiteboard lead led' },
  graphs: { at: 'wc', title: 'Large graphs load fast', text: 'Only nodes on screen are drawn, and they get simpler as you zoom out.', words: 'performance fast speed canvas graph graphs nodes load loading optimise optimize optimization culling virtualization virtualisation viewport lod level detail progressive lazy large scale frontend figma' },
  smooth: { at: 'wc', title: 'Smooth as you edit', text: 'GPU transforms, batched frames, and layout in a web worker, aiming for 60 fps.', words: 'performance fast smooth speed fps frame frames gpu transform transforms worker workers memo memoization rerender pan zoom drag canvas optimise optimize optimization figma undo redo' },
  gauge: { at: 'wc', title: 'Measured first', text: 'I profile load time and frame rate, then fix the slowest part.', words: 'performance profiling profile measure budget budgets optimise optimize optimization slow bottleneck vitals' },
  vue: { at: 'wc', title: 'Workflow canvas stack', text: 'TypeScript and Vue.', words: 'vue vuejs typescript frontend' },

  tools: { at: 'sf', title: 'Ticket in, pull request out', text: 'Takes tickets from Jira, has AI write the code, opens a pull request and tells product managers on Slack.', words: 'pull request pr ticket tickets sprint coding github jira slack integration integrations automation automate developer tools workflow' },
  inside: { at: 'sf', title: 'In early use at Opus', text: 'Opus building its own software with it. I lead this project.', words: 'lead led leadership software factory automation internal engineering productivity' },

  quiet: { at: 'ss', title: 'Fewer false alarms', text: 'Tuned against 1.09 million addresses.', words: 'ai evaluation accuracy quality data tuning false scamshield' },
  feed: { at: 'ss', title: 'Threat feed', text: 'Built from a source of over 1 million domains.', words: 'backend data pipeline feed security threat scamshield domains' },
  device: { at: 'ss', title: 'On your device', text: 'It checks pages on your own computer.', words: 'privacy private security local device scamshield phishing scam' },
  store: { at: 'ss', title: 'On the Chrome Web Store', text: 'Open source. I build and maintain it alone.', words: 'opensource side project projects extension browser chrome security scamshield solo hobby personal own' },

  record: { at: 'joel', title: '1,100+ pull requests', text: 'Merged in 18 months, at Opus and on my own tools. I reviewed 730 more.', words: 'pull requests commits output productivity numbers stats record merged reviewed' },
  mentor: { at: 'joel', title: 'Mentoring', text: 'I mentor junior and mid-level engineers, and coach the frontend team on AI coding tools.', words: 'mentor mentoring mentors teach coach coaching junior juniors team people grow help claude code cursor codex' },
  review: { at: 'joel', title: 'Code review', text: 'I set up the review practice and the code-quality standards at Opus.', words: 'review reviews quality standards code team process practice' },
  cicd: { at: 'joel', title: 'CI/CD', text: 'I set up the pipeline that runs the test bench at Opus.', words: 'cicd pipeline devops testing tests automation deploy deployment release' },
  access: { at: 'joel', title: 'Access control', text: 'Role-based access for the enterprise app at Opus, in Next.js, React and Zustand.', words: 'security access rbac roles permissions auth zustand react nextjs enterprise' },
  flags: { at: 'joel', title: 'Configuration portal', text: 'An internal portal at Opus for the settings and feature flags of many services.', words: 'platform sdk flags feature settings configuration library tooling' },
  sales: { at: 'joel', title: 'With sales', text: 'I join discovery calls and technical demos, turn feedback into product changes, and write docs.', words: 'sales demo demos presales calls docs documentation writing communication stakeholder stakeholders customer customers talk present' },

  agents: { at: 'joel', title: 'Agents', text: 'I have built agentic systems with tool use, in production.', words: 'ai agent agents agentic tool tools llm autonomous mcp' },
  rag: { at: 'joel', title: 'Retrieval', text: 'I have run retrieval (RAG) in production.', words: 'ai rag retrieval search embeddings vector llm knowledge' },
  evals: { at: 'joel', title: 'Evaluation', text: 'I score model output against test sets.', words: 'ai evaluation evaluate evals eval llm quality testing score' },
  tune: { at: 'joel', title: 'Fine-tuning', text: 'Language models, and YOLO v5 for flower photos.', words: 'ai ml finetune finetuning training train llm yolo' },
  cloud: { at: 'joel', title: 'Docker and cloud', text: 'Containers deployed to AWS, Azure and Vercel.', words: 'docker cloud aws azure vercel devops containers infrastructure deploy deployment hosting' },

  flower: { at: 'joel', title: 'Flower trade app', text: 'At Otani Trading I led a web app for the international flower trade.', words: 'lead led leadership flower flowers otani trade before previous past experience' },
  vision: { at: 'joel', title: 'Computer vision', text: 'Models that spot flower health and defects in photos, trained on images I labelled.', words: 'ai ml vision computer image images photo photos pytorch yolo opencv flower' },
  deals: { at: 'joel', title: 'Proof that sells', text: 'Those photos let growers prove quality, which supported bulk deals worth millions.', words: 'impact business value money revenue result results deals flower' },
  design: { at: 'joel', title: 'Design', text: 'I designed the flower trade app in Figma, with shadcn.', words: 'design designer figma ux ui shadcn interface visual' },
  gql: { at: 'joel', title: 'GraphQL', text: 'URQL in front, Strawberry and Python behind, at Otani Trading.', words: 'graphql urql strawberry api dynamodb backend' },
  fmi: { at: 'joel', title: '7 major features', text: 'Shipped on a B2B platform at Otani Trading, working directly with the people who used it.', words: 'b2b features otani platform users vendors merchants ship shipped previous past experience' },
  tests: { at: 'joel', title: 'End-to-end tests', text: 'Written with Pytest and Cypress at Otani Trading.', words: 'test tests testing pytest cypress quality qa automation e2e' },
  pay: { at: 'joel', title: 'Payments', text: 'I integrated 3 payment gateways into a commerce platform at RIOT.', words: 'payment payments gateway stripe checkout commerce ecommerce fintech riot shop' },
  move: { at: 'joel', title: 'Data migration', text: "I moved RIOT's data to a new React and Node.js site.", words: 'migration migrate data nodejs react riot legacy move' },
  django: { at: 'joel', title: 'Excel to Django', text: 'At Alucor I replaced a critical Excel workflow with a Django app.', words: 'django python excel alucor intern ldap backend first job start started' },

  cursor: { at: 'joel', title: 'Cursor for Product Managers', text: 'My own agentic product. Its Y Combinator X26 application reached the top 10%.', words: 'startup founder yc combinator product manager managers side project projects own ai agent entrepreneur' },
  workshop: { at: 'joel', title: 'Tools of my own', text: 'A memory for my coding sessions, a control panel for my laptop, an Android assistant and more.', words: 'workshop golang kotlin android mcp cli' },
  degree: { at: 'joel', title: 'Computer Science (Hons)', text: 'Bachelor of Engineering from BITS Pilani Dubai Campus, 2015 to 2019.', words: 'degree education university college study studied school bits computer science qualification certificate' },
  speaks: { at: 'joel', title: 'Languages', text: 'Fluent English, with conversational Hindi and Malayalam.', words: 'language languages speak english hindi malayalam spoken' },
  place: { at: 'joel', title: 'Abu Dhabi', text: 'That is where I live and work.', words: 'where based live location located country city abu dhabi uae office remote' },
  since: { at: 'joel', title: 'Since 2019', text: 'Production software across five roles, from intern to leading two projects.', words: 'years long experience experienced career senior history background seniority who about yourself' },
  mail: { at: 'joel', title: 'Get in touch', text: 'joel.stephen.work@gmail.com', words: 'contact email mail reach hire hiring message available touch linkedin' },
} satisfies Record<string, Fact>

export type FactId = keyof typeof facts
export const isFact = (id: string): id is FactId => Object.hasOwn(facts, id)

export const questions: { q: string; ids: FactId[] }[] = [
  { q: 'What have you led?', ids: ['proto', 'boards', 'inside'] },
  { q: 'Show me the AI work', ids: ['pipes', 'voice', 'quiet'] },
  { q: 'What have you built in real time?', ids: ['multi', 'engine', 'docs'] },
  { q: 'How do you make a canvas fast?', ids: ['graphs', 'smooth', 'gauge'] },
  { q: 'Do you work on the backend too?', ids: ['api', 'wired', 'feed'] },
]
