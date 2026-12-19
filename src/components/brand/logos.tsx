import { siAnthropic, siApachekafka, siCypress, siDjango, siDocker, siElevenlabs, siFastapi, siFigma, siGraphql, siNextdotjs, siNodedotjs, siOpencv, siPostgresql, siPydantic, siPytest, siPython, siPytorch, siReact, siRedis, siShadcnui, siSocketdotio, siTailwindcss, siTypescript, siVercel, siVuedotjs } from 'simple-icons'
import { BookOpenText, Bot, Cloud, CloudCog, Database, GitBranch, Link2, SlidersHorizontal, Sparkles, SquareStack, TableProperties, Target, UsersRound, type LucideIcon } from 'lucide-react'
import type { Tool } from '@/content/skills'

/** The tool's own logo where it reads at this size, and a plain icon where it doesn't. */
const logo: Record<Tool, { path: string } | LucideIcon> = {
  React: siReact, 'Next.js': siNextdotjs, TypeScript: siTypescript, Vue: siVuedotjs, Zustand: SquareStack, 'Tailwind CSS': siTailwindcss, shadcn: siShadcnui, Figma: siFigma,
  Yjs: UsersRound, WebSockets: siSocketdotio, Kafka: siApachekafka,
  Python: siPython, FastAPI: siFastapi, Pydantic: siPydantic, Django: siDjango, 'Node.js': siNodedotjs, GraphQL: siGraphql,
  PostgreSQL: siPostgresql, MySQL: Database, DynamoDB: TableProperties, Redis: siRedis, SQLAlchemy: Link2,
  Anthropic: siAnthropic, OpenAI: Sparkles, ElevenLabs: siElevenlabs, Agents: Bot, RAG: BookOpenText, Evaluation: Target,
  PyTorch: siPytorch, OpenCV: siOpencv, 'Fine-tuning': SlidersHorizontal,
  Docker: siDocker, AWS: Cloud, Azure: CloudCog, Vercel: siVercel, 'CI/CD': GitBranch, Pytest: siPytest, Cypress: siCypress,
}

export function Logo({ of }: { of: Tool }) {
  const l = logo[of]
  if ('path' in l) return <svg viewBox="0 0 24 24" className="size-[1.0625rem] shrink-0" fill="currentColor" aria-hidden><path d={l.path} /></svg>
  const Icon = l
  return <Icon className="size-[1.0625rem] shrink-0" strokeWidth={2.1} aria-hidden />
}
