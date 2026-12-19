'use client'
import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react'
import { BrainCircuit, Database, Eye, Monitor, PackageCheck, Radio, Server, type LucideIcon } from 'lucide-react'
import { links, parts, tools, uses, type PartId, type Tool, type Use } from '@/content/skills'
import { cn } from '@/lib/cn'
import { columns } from '@/lib/canvas/layout'
import type { Plan } from '@/lib/canvas/stage'
import { fromLink } from '@/lib/ask/job'
import { setJob, useJob, type Job } from '@/lib/job'
import { useOnSeen } from '@/lib/seen'
import { wait } from '@/lib/wait'
import { Logo } from '@/components/brand/logos'
import { Canvas, Node, Tidy, Wires, useStage, type WireSpec } from '@/components/canvas/canvas'
import { Card } from '@/components/canvas/card'
import { Glide } from '@/components/site/glide'
import { Lead, Title } from '@/components/site/text'
import { Match } from './match'

const icon: Record<PartId, LucideIcon> = { screen: Monitor, live: Radio, api: Server, data: Database, ai: BrainCircuit, vision: Eye, ship: PackageCheck }
const col = Object.fromEntries(parts.map((p) => [p.id, p.col])) as Record<PartId, number>
const LAST = Math.max(...parts.map((p) => p.col))
const plan: Plan = ({ W, box, boxes }) => columns(boxes(...parts.map((p) => p.id)), links, { x: 0, y: 0, across: (W - box('screen').w * 4) / 3, between: 14 })
const touches = (u: Use, id: PartId) => parts.find((p) => p.id === id)!.tools.some((t) => u.on.includes(t))

const toolsOf = (j: Job) => j.used.flatMap((u) => u.tool ?? [])

type Tip = { tool: Tool; x: number; y: number; below: boolean }

/** My tools as one working system. Pick a project, and light runs through the parts it used. */
export function Skills() {
  const stage = useStage()
  const job = useJob()
  const [pick, setPick] = useState('pd')
  const [lit, setLit] = useState(LAST)
  const [tip, setTip] = useState<Tip | null>(null)
  const runs = useRef(0)
  const opened = useRef<Promise<void> | null>(null)

  const all: Use[] = job ? [{ id: 'job', name: 'Your job', hue: 'var(--person)', text: 'The tools your job names that I have used.', on: toolsOf(job) }, ...uses] : uses
  const use = all.find((u) => u.id === pick) ?? uses[0]!
  const on = new Set(use.on)

  /** The light enters at the screen and travels through the system, one column at a time. */
  const light = useCallback(async (u: Use) => {
    const me = ++runs.current
    setLit(-1)
    setTip(null)
    setPick(u.id)
    await wait(140)
    for (let c = 0; c <= LAST; c++) {
      if (me !== runs.current) return
      setLit(c)
      await wait(220)
      if (me !== runs.current) return
      for (const [a, b] of links) if (col[a] === c && touches(u, a) && touches(u, b)) stage.spark(`${a}-${b}`)
      if (c < LAST) await wait(200)
    }
  }, [stage])

  const box = useOnSeen<HTMLDivElement>(() => {
    opened.current = (async () => {
      await stage.ready
      setLit(-1)
      for (const p of parts) {
        stage.show(p.id, true)
        for (const [a, b] of links) if (b === p.id) stage.link(`${a}-${b}`)
        await wait(90)
      }
      await wait(320)
    })()
    void opened.current.then(() => light(job ? { id: 'job', name: 'Your job', hue: 'var(--person)', text: '', on: toolsOf(job) } : uses[0]!))
  }, 0.2)

  // Someone may come with a link to a match. It holds names of tools, and nothing from the post.
  useEffect(() => {
    const look = () => {
      const found = fromLink(location.hash)
      if (!found) return
      setJob(found)
      document.getElementById('skills')?.scrollIntoView({ behavior: 'instant' })
    }
    look()
    addEventListener('hashchange', look)
    return () => removeEventListener('hashchange', look)
  }, [])
  // A job pasted into the question box lights up here too.
  const shown = useRef(job)
  useEffect(() => {
    if (!job || shown.current === job) return
    shown.current = job
    const go = async () => {
      while (!opened.current) await wait(120)
      await opened.current
      await light({ id: 'job', name: 'Your job', hue: 'var(--person)', text: '', on: toolsOf(job) })
    }
    void go()
  }, [job, light])

  const point = (tool: Tool, el: HTMLElement) => {
    const root = el.closest<HTMLElement>('.stage')!.getBoundingClientRect(), r = el.getBoundingClientRect()
    const half = 8.25 * parseFloat(getComputedStyle(document.documentElement).fontSize)
    const below = r.top < 150
    setTip({ tool, below, x: Math.max(half, Math.min(root.width - half, r.left + r.width / 2 - root.left)), y: (below ? r.bottom : r.top) - root.top })
  }
  useEffect(() => {
    if (!tip) return
    const off = () => setTip(null)
    addEventListener('scroll', off, { passive: true, once: true })
    return () => removeEventListener('scroll', off)
  }, [tip])

  const wires: WireSpec[] = links.map(([a, b]) => {
    const live = col[a] < lit + (lit === LAST ? 1 : 0) && touches(use, a) && touches(use, b)
    return { a, b, live, hue: live ? use.hue : 'var(--edge)', narrow: 'side' }
  })

  return (
    <section id="skills" aria-label="Skills" className="scroll-mt-4">
      <div ref={box} className="relative pt-5 pb-12 wide:pt-8 wide:pb-11">
        <Title level={2}>What I work with</Title>
        <Lead className="wide:max-w-[58rem]">My tools, as one working system. Pick a project, or point at a tool, to see where I used it.</Lead>
        {job && <Match of={job} />}
        <div className="mt-6 wide:mt-4 wide:flex wide:items-center wide:gap-7">
          <div className="flex shrink-0 flex-wrap gap-1.5" role="group" aria-label="Show what a project used">
            {all.map((u) => {
              const mine = pick === u.id, used = tip && u.id !== 'all' && u.on.includes(tip.tool)
              return (
                <button key={u.id} type="button" aria-pressed={mine} onClick={() => void light(u)} className={cn('relative flex h-11 items-center rounded-full px-[1.125rem] text-[.9375rem] font-[600] transition-colors duration-200', mine ? 'text-card' : used ? 'text-foreground' : 'text-muted-foreground hover:text-foreground')}>
                  <span className="lift absolute inset-0 rounded-full bg-card transition-shadow" style={used ? { boxShadow: `0 0 0 2px ${u.hue}, var(--lift-1)` } : undefined} />
                  {mine && <Glide id="use" className="absolute inset-0 rounded-full" style={{ background: u.hue }} />}
                  <span className="relative">{u.name}</span>
                </button>
              )
            })}
          </div>
          <p className="max-wide:mt-3 max-wide:min-h-18 text-base leading-6 wide:flex wide:h-12 wide:max-w-[37.5rem] wide:flex-1 wide:items-center" aria-live="polite"><span key={use.id} className="swap block">{use.text}</span></p>
        </div>

        <Canvas stage={stage} plan={plan} quiet label="Seven connected parts of a system. Arrow keys move between cards. Alt and an arrow key move a card." className="mt-5 gap-7 md:max-wide:grid md:max-wide:grid-cols-2 md:max-wide:items-start md:max-wide:[&>.wires]:hidden">
          <Wires of={wires} />
          {parts.map((p, n) => {
            const there = p.col <= lit, active = there && p.tools.some((t) => on.has(t))
            const tint = active ? use.hue : 'var(--ink-3)'
            return (
              <Node key={p.id} id={p.id} first={!n} from={links.find(([, b]) => b === p.id)?.[0]} label={`${p.title}. ${p.by}`} hue={tint} className="w-full max-w-[30rem] wide:w-74">
                <Card title={p.title} by={p.by} icon={icon[p.id]} hue={tint}>
                  <ul className="plate grid grid-cols-2 gap-1.5 p-1.5">
                    {p.tools.map((t, i) => (
                      <li key={t}>
                        <button
                          type="button" data-on={there && on.has(t)} aria-label={`${t}. ${tools[t].where}`} className="skill" style={{ '--i': i, '--hue': use.hue } as CSSProperties}
                          onPointerEnter={(e) => e.pointerType === 'mouse' && point(t, e.currentTarget)} onPointerLeave={(e) => e.pointerType === 'mouse' && setTip(null)}
                          onFocus={(e) => e.currentTarget.matches(':focus-visible') && point(t, e.currentTarget)} onBlur={() => setTip(null)} onClick={(e) => point(t, e.currentTarget)}
                        >
                          <Logo of={t} /><span className="truncate">{t}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </Card>
              </Node>
            )
          })}
          {tip && (
            <div key="tip" className="tip pointer-events-none absolute top-0 left-0 z-[999] w-65" aria-hidden style={{ transform: `translate(${tip.x}px, ${tip.y}px)` }}>
              <div className={cn('absolute -left-1/2 w-full rounded-[.875rem] bg-foreground px-3.5 py-2.5 text-background shadow-xl', tip.below ? 'top-2' : 'bottom-2')}>
                <p className="text-[.875rem] leading-[1.1875rem] font-[660]">{tip.tool}</p>
                <p className="text-[.84375rem] leading-[1.1875rem]">{tools[tip.tool].where}</p>
              </div>
            </div>
          )}
        </Canvas>
        <Tidy stage={stage} className="top-7 right-0" />
      </div>
    </section>
  )
}
