import { BadgeCheck, BellOff, Blocks, Bot, BookOpenText, Cloud, Cpu, CreditCard, Database, Eye, Factory, FileText, Gauge, ScanSearch, LayoutDashboard, FlaskConical, Flower2, GitBranch, GitPullRequest, GraduationCap, HandCoins, Headset, KeyRound, Languages, Layers, ListChecks, Mail, Map as MapIcon, MapPin, Mic, Monitor, MousePointer2, PackageOpen, PenTool, Plug, Rocket, Route, SlidersHorizontal, Store, TableProperties, Target, ToggleRight, Trophy, Undo2, Users, UserRound, Waypoints, Workflow, ShieldCheck, History, type LucideIcon } from 'lucide-react'
import type { FactId } from './facts'
import type { LeafIcon, MoreIcon, ProjectId, ShieldIcon } from './work'

export const projectIcon: Record<ProjectId | 'tm' | 'joel', LucideIcon> = { joel: UserRound, pd: MapIcon, wc: Workflow, sf: Factory, ss: ShieldCheck, tm: Users }

export const factIcon: Record<FactId, LucideIcon> = {
  proto: Rocket, award: Trophy, pipes: Cpu, voice: Mic, multi: Users, engine: Database, api: Layers, wired: Plug, front: Monitor, feeds: Route,
  rewrite: Workflow, graphs: ScanSearch, docs: FileText, boards: LayoutDashboard, smooth: MousePointer2, gauge: Gauge, vue: Blocks, tools: Plug, inside: Factory,
  quiet: BellOff, feed: Database, device: Cpu, store: Store,
  mentor: GraduationCap, review: GitPullRequest, cicd: GitBranch, access: KeyRound, flags: ToggleRight, sales: Headset,
  agents: Bot, rag: BookOpenText, evals: Target, tune: SlidersHorizontal, cloud: Cloud,
  flower: Flower2, vision: Eye, deals: HandCoins, design: PenTool, gql: Waypoints, fmi: ListChecks, tests: FlaskConical,
  pay: CreditCard, move: PackageOpen, django: TableProperties,
  cursor: MousePointer2, degree: GraduationCap, speaks: Languages, place: MapPin, since: History, mail: Mail,
}
export const leafIcon: Record<LeafIcon, LucideIcon> = { rocket: Rocket, users: Users, cpu: Cpu, layers: Layers, blocks: Blocks, undo: Undo2, doc: FileText, zoom: ScanSearch, gauge: Gauge, plug: Plug, review: GitPullRequest, mentor: GraduationCap, key: KeyRound, headset: Headset }
export const shieldIcon: Record<ShieldIcon, LucideIcon> = { cpu: Cpu, database: Database, quiet: BellOff, store: Store }
export const moreIcon: Record<MoreIcon, LucideIcon> = { rocket: Rocket, degree: GraduationCap, badge: BadgeCheck, languages: Languages }
