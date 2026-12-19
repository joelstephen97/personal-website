'use client'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { leafIcon, projectIcon } from '@/content/icons'
import { hue, opus, type Branch } from '@/content/work'
import { cn } from '@/lib/cn'
import { columns, type Edge } from '@/lib/canvas/layout'
import { still } from '@/lib/canvas/loop'
import type { Plan } from '@/lib/canvas/stage'
import { wait } from '@/lib/wait'
import { WorkGitHub } from '@/components/brand/marks'
import { Canvas, Node, Tidy, Wires, useStage, type WireSpec } from '@/components/canvas/canvas'
import { Card, Note, type Status } from '@/components/canvas/card'
import { Award } from '@/components/site/award'
import { Part } from '@/components/site/part'
import { Lead, Title, Top } from '@/components/site/text'

/** Where a project has a page of its own. */
const more: Partial<Record<Branch['id'], string>> = { pd: '/work/process-discovery', wc: '/work/canvases', sf: '/work/software-factory' }
const leafId = (b: Branch, i: number) => `${b.id}.${i}`
const wires: WireSpec[] = opus.flatMap((b) => b.leaves.map((_, i) => ({ a: b.id, b: leafId(b, i), hue: hue[b.id] })))
const edges: Edge[] = wires.map((w) => [w.a, w.b])
const all = (...ids: Branch['id'][]) => ids.map((id) => opus.find((b) => b.id === id)!).flatMap((b) => [b.id, ...b.leaves.map((_, i) => leafId(b, i))])
/** Two graphs side by side, with the two projects I lead on top: each on the left of its half, what came out of it on the right. */
const halves = [all('pd', 'tm'), all('sf', 'wc')] as const

const plan: Plan = ({ W, grow, boxes }) => {
  const f = { y: 0, across: grow(38, 48), between: 10 }
  return { ...columns(boxes(...halves[0]), edges, { x: 0, ...f }), ...columns(boxes(...halves[1]), edges, { x: W / 2 + 24, ...f }) }
}

export function Opus() {
  const stage = useStage()
  const [status, setStatus] = useState<Partial<Record<string, Status>>>({})

  // Each branch opens the first time it comes on screen.
  useEffect(() => {
    let alive = true
    let io: IntersectionObserver | undefined
    const open = async (b: Branch) => {
      stage.show(b.id, true)
      setStatus((s) => ({ ...s, [b.id]: 'running' }))
      await wait(260)
      for (const i of b.leaves.keys()) {
        if (!alive) return
        const id = leafId(b, i)
        stage.link(`${b.id}-${id}`)
        stage.spark(`${b.id}-${id}`)
        await wait(90)
        stage.show(id)
      }
      await wait(320)
      setStatus((s) => ({ ...s, [b.id]: 'idle' }))
    }
    void stage.ready.then(() => {
      if (!alive) return
      let queue = 0
      io = new IntersectionObserver((seen) => {
        for (const e of seen) {
          const b = opus.find((o) => stage.el(o.id) === e.target)
          if (!e.isIntersecting || !b) continue
          io?.unobserve(e.target)
          setTimeout(() => void open(b), still() || !stage.free ? 0 : queue++ * 170)
        }
        setTimeout(() => (queue = 0), 700)
      }, { rootMargin: '0px 0px -6% 0px' })
      for (const b of opus) io.observe(stage.el(b.id)!)
    })
    return () => {
      alive = false
      io?.disconnect()
    }
  }, [stage])

  return (
    <section id="opus" aria-label="What I do at Opus" className="scroll-mt-4">
      <div className="wrap relative pt-5 pb-12 wide:pt-7.5 wide:pb-11.5">
        <Part of="/work" all="All work">Three projects at Opus, one at Otani Trading, and ScamShield, a project of my own.</Part>
        <Top side={<div className="flex items-center gap-3"><Tidy stage={stage} className="wide:static" /><WorkGitHub /></div>}>
          <Title level={3}>What I do at Opus</Title>
          <Lead className="wide:max-w-[72rem]">Opus, formerly AppliedAI, is an AI workflow platform. I lead two projects there, led four of its canvases, and look after how the team ships.</Lead>
        </Top>
        <Canvas stage={stage} plan={plan} label="My work at Opus, as a graph. Arrow keys move between cards. Alt and an arrow key move a card." className="md:max-wide:block md:max-wide:columns-2 md:max-wide:gap-5 md:max-wide:[&>.node]:mb-4 md:max-wide:[&>.node]:break-inside-avoid">
          <Wires of={wires} />
          {opus.flatMap((b, n) => [
            <Node key={b.id} id={b.id} first={!n} label={`${b.title}. ${b.by}`} hue={hue[b.id]} className={cn('w-full wide:w-[16.5%]', b.id === 'wc' && 'md:max-wide:break-before-column')}>
              <Card beam title={b.title} by={b.by} icon={projectIcon[b.id]} hue={hue[b.id]} status={status[b.id]}><Note>{b.text}</Note>{more[b.id] && <p className="px-3 pb-3 text-[.84375rem]"><Link href={more[b.id]!} transitionTypes={['nav-forward']} className="link font-[600]">{b.id === 'wc' ? 'How they stay fast' : 'How it works'}</Link></p>}</Card>
            </Node>,
            ...b.leaves.map((l, i) => (
              <Node key={leafId(b, i)} id={leafId(b, i)} from={b.id} label={`${l.title}. ${l.text}`} hue={hue[b.id]} className="ml-5.5 w-[calc(100%-1.375rem)] wide:ml-0 wide:w-[calc(30.3%-1.5rem)]">
                <Card title={l.title} by={l.tags.join(', ')} icon={leafIcon[l.icon]} hue={hue[b.id]}><Note>{l.text}</Note></Card>
              </Node>
            )),
          ])}
        </Canvas>
        <Award go className="mt-8 wide:mt-10" />
      </div>
    </section>
  )
}
