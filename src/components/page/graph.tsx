'use client'
import { useEffect } from 'react'
import { ArrowDown, BellOff, Blocks, Briefcase, Cpu, CreditCard, Database, Eye, Factory, FileText, Flower2, Gauge, GraduationCap, HandCoins, Layers, Lock, Map as MapIcon, MapPin, MessageSquare, PenTool, Plug, Rocket, ScanSearch, ShieldCheck, Store, TableProperties, Ticket, Users, type LucideIcon } from 'lucide-react'
import type { Page, PageIcon } from '@/content/pages'
import { columns, type Edge } from '@/lib/canvas/layout'
import type { Plan } from '@/lib/canvas/stage'
import { wait } from '@/lib/wait'
import { Canvas, Node, Tidy, Wires, useStage, type WireSpec } from '@/components/canvas/canvas'
import { Card, Note } from '@/components/canvas/card'

const icon: Record<PageIcon, LucideIcon> = {
  rocket: Rocket, users: Users, cpu: Cpu, layers: Layers, blocks: Blocks, doc: FileText, zoom: ScanSearch, gauge: Gauge, plug: Plug, mentor: GraduationCap, eye: Eye, flower: Flower2,
  money: HandCoins, pen: PenTool, database: Database, quiet: BellOff, store: Store, lock: Lock, work: Briefcase, shop: CreditCard, table: TableProperties, map: MapIcon, shield: ShieldCheck, factory: Factory, pin: MapPin, ticket: Ticket, chat: MessageSquare,
}

/** The page in five cards: what it is about on the left, what matters most on the right. The cards can be moved, as everywhere else. */
export function Graph({ root, cards, hue }: Pick<Page, 'root' | 'cards' | 'hue'>) {
  const stage = useStage()
  const ids = cards.map((_, i) => `c${i}`)
  const wires: WireSpec[] = ids.map((id) => ({ a: 'root', b: id, hue }))
  const edges: Edge[] = wires.map((w) => [w.a, w.b])
  const plan: Plan = ({ W, box, boxes }) => columns(boxes('root', ...ids), edges, { x: 0, y: 0, across: W - box('root').w - box('c0').w, between: 12 })

  useEffect(() => {
    let alive = true
    void (async () => {
      await stage.ready
      if (!alive) return
      stage.show('root', true)
      await wait(220)
      for (const i of cards.keys()) {
        if (!alive) return
        stage.link(`root-c${i}`)
        stage.spark(`root-c${i}`)
        await wait(80)
        stage.show(`c${i}`)
      }
    })()
    return () => void (alive = false)
  }, [stage, cards])

  return (
    <div className="relative">
      <Canvas stage={stage} plan={plan} label={`${root.title}, as a graph. Arrow keys move between cards. Alt and an arrow key move a card.`}>
        <Wires of={wires} />
        <Node id="root" first label={`${root.title}. ${root.text}`} hue={hue} className="w-full max-w-[34rem] wide:w-64">
          <Card level={0} wrap title={root.title} by={root.by} icon={icon[root.icon]} hue={hue}><Note>{root.text}</Note></Card>
        </Node>
        {cards.map((c, i) => (
          <Node key={c.title} id={`c${i}`} from="root" onPick={c.to ? () => void (location.hash = c.to!) : undefined} label={`${c.title}. ${c.text}${c.to ? ' Go to it' : ''}`} hue={hue} className="ml-5.5 w-[calc(100%-1.375rem)] max-w-[32.625rem] wide:ml-0 wide:w-88">
            <Card level={0} title={c.title} by={c.by} icon={icon[c.icon]} hue={hue}><Note>{c.text}</Note>{c.to && <ArrowDown className="absolute top-3 right-3 size-4 text-faint" aria-hidden />}</Card>
          </Node>
        ))}
      </Canvas>
      <Tidy stage={stage} className="bottom-0 left-0" />
    </div>
  )
}
