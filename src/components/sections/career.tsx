'use client'
import Link from 'next/link'
import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowRight, Briefcase, Building2, CreditCard, Download, Flower2, Pause, RotateCcw, TableProperties, type LucideIcon } from 'lucide-react'
import { site } from '@/content/site'
import { jobs, type Job, place } from '@/content/work'
import { cn } from '@/lib/cn'
import { columns, type Edge } from '@/lib/canvas/layout'
import { run, still } from '@/lib/canvas/loop'
import type { Plan } from '@/lib/canvas/stage'
import { useOnSeen } from '@/lib/seen'
import { Canvas, Node, Tidy, Wires, useStage, type WireSpec } from '@/components/canvas/canvas'
import { Card, Tags, type Status } from '@/components/canvas/card'
import { Part, pill } from '@/components/site/part'
import { Title } from '@/components/site/text'
import { Button } from '@/components/ui/button'

const icon: Record<string, LucideIcon> = { alucor: TableProperties, riot: CreditCard, otani1: Building2, otani2: Flower2, opus: Briefcase }
/** Earlier is quieter. Now is full strength. */
const shade = (i: number) => (i === jobs.length - 1 ? 'var(--person)' : `color-mix(in oklab, var(--person) ${[45, 58, 72, 86][i]}%, var(--ink-3))`)
const wires: WireSpec[] = jobs.slice(1).map((j, i) => ({ a: jobs[i]!.id, b: j.id, hue: shade(i + 1), port: 'head', narrow: 'side' }))
const edges: Edge[] = wires.map((w) => [w.a, w.b])
const END = jobs.length
const SECONDS = 5.2

/** A card opens in steps: the card itself, each of its points, then its tools. */
const full = (j: Job) => j.points.length + 2
const levels = (at: number) => jobs.map((j, i) => Math.max(0, Math.min(full(j), Math.ceil((at - i) * full(j) - 0.001))))

const plan: Plan = ({ W, box, boxes }) => {
  const w = box('opus').w
  // Titles line up along the top, so the line between them runs straight through the years.
  return columns(boxes(...jobs.map((j) => j.id)).map((b) => ({ ...b, h: 56 })), edges, { x: 0, y: 0, across: (W - w * END) / (END - 1), between: 20 })
}

/** The career plays from 2019 to now. The slider runs it forwards and back. */
export function Career() {
  const stage = useStage()
  const [open, setOpen] = useState(() => levels(END))
  const [playing, setPlaying] = useState(false)
  const now = useRef({ at: END, open: levels(0), play: 0 })
  const slider = useRef<HTMLInputElement>(null)

  const seek = useCallback((at: number) => {
    const s = now.current
    const next = levels(at)
    next.forEach((k, i) => {
      const was = s.open[i]!
      if (k > 0 === was > 0) return
      const { id } = jobs[i]!
      if (k) stage.show(id, true)
      else stage.hide(id)
      if (!i) return
      const line = `${jobs[i - 1]!.id}-${id}`
      stage.link(line, k > 0)
      if (k) stage.spark(line)
    })
    if (next.some((k, i) => k !== s.open[i])) setOpen(next)
    s.at = at
    s.open = next
    const el = slider.current
    if (!el) return
    el.value = String(at)
    el.parentElement!.style.setProperty('--at', String(at / END))
  }, [stage])

  const stop = useCallback(() => {
    now.current.play++
    setPlaying(false)
  }, [])

  const play = useCallback(() => {
    const me = ++now.current.play
    const from = now.current.at >= END - 0.01 ? 0 : now.current.at
    seek(from)
    if (still()) return seek(END)
    setPlaying(true)
    let hold = from ? 0 : 0.28
    run((dt) => {
      if (now.current.play !== me) return false
      if (hold > 0) return (hold -= dt), true
      const at = Math.min(END, now.current.at + (dt * END) / SECONDS)
      seek(at)
      if (at < END) return true
      setPlaying(false)
      return false
    })
  }, [seek])

  const box = useOnSeen<HTMLDivElement>(() => void stage.ready.then(() => {
    if (stage.free) play()
  }), 0.45)

  // In page flow there's no slider: each job opens as it is reached.
  useEffect(() => {
    let io: IntersectionObserver | undefined
    let alive = true
    void stage.ready.then(() => {
      if (!alive || stage.free) return
      io = new IntersectionObserver((seen) => {
        const reached = Math.max(...seen.filter((e) => e.isIntersecting).map((e) => jobs.findIndex((j) => stage.el(j.id) === e.target) + 1), 0)
        if (reached > now.current.open.filter(Boolean).length) seek(reached)
      }, { rootMargin: '0px 0px -12% 0px' })
      for (const j of jobs) io.observe(stage.el(j.id)!)
    })
    return () => {
      alive = false
      io?.disconnect()
    }
  }, [stage, seek])

  // Turning a tablet can switch layouts halfway through. Whatever has been reached stays open.
  useEffect(() => {
    const wide = matchMedia('(width >= 75rem)')
    const keep = () => {
      stop()
      seek(END)
    }
    wide.addEventListener('change', keep)
    return () => wide.removeEventListener('change', keep)
  }, [seek, stop])

  const last = open.findLastIndex((k) => k > 0)
  const status = (i: number): Status => (!open[i] ? 'idle' : open[i] < full(jobs[i]!) ? 'running' : i === END - 1 ? 'waiting' : 'done')

  return (
    <section id="career" aria-label="Career" className="scroll-mt-4">
      <div ref={box} className="wrap relative pt-5 pb-12 wide:pt-7.5 wide:pb-14">
        <Part of="/experience" all="Full experience" more={<a href={site.cv} download className={pill}><Download className="size-4" aria-hidden />My CV</a>}>Five roles since 2019, from a Django intern to leading two projects at Opus.</Part>
        <div className="mb-4 flex items-center justify-between gap-5">
          <Title level={3}>From 2019 to now</Title>
          <Button variant="card" onClick={playing ? stop : play} className="max-wide:hidden">{playing ? <><Pause />Pause</> : <><RotateCcw />Play it again</>}</Button>
        </div>

        <div className="time relative z-20 mb-3 h-8 max-wide:hidden" style={{ '--at': 1 } as React.CSSProperties}>
          <div className="absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 overflow-hidden rounded-full bg-(--plate) shadow-[inset_0_0_0_1px_var(--hair)]" aria-hidden>
            <div className="h-full origin-left scale-x-(--at) bg-[linear-gradient(90deg,color-mix(in_oklab,var(--person)_40%,var(--ink-3)),var(--person))]" />
          </div>
          <input
            ref={slider} type="range" min={0} max={END} step={0.01} defaultValue={END} aria-label="Move through the years"
            aria-valuetext={last < 0 ? 'Before 2019' : `${jobs[last]!.title} at ${jobs[last]!.by}, ${jobs[last]!.when}`}
            onChange={(e) => {
              stop()
              seek(Number(e.target.value))
            }}
            onKeyDown={(e) => {
              // Arrow keys go one job at a time. A hundredth of a step is no use to anyone.
              const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]
              if (!d) return
              e.preventDefault()
              stop()
              seek(Math.max(0, Math.min(END, d > 0 ? Math.floor(now.current.at + 0.001) + 1 : Math.ceil(now.current.at - 0.001) - 1)))
            }}
            className="slider absolute inset-0"
          />
        </div>

        <Canvas stage={stage} plan={plan} label="Five jobs in order. Arrow keys move between cards. Alt and an arrow key move a card." className="gap-7">
          <Wires of={wires} />
          {jobs.map((j, i) => (
            <Node key={j.id} id={j.id} first={!i} from={jobs[i - 1]?.id} label={`${j.title} at ${j.by}, ${j.when}`} hue={shade(i)} className="w-full max-w-[34rem] wide:w-[17.8%]">
              <Card beam={i === END - 1} wrap title={j.title} by={j.by} icon={icon[j.id]!} hue={shade(i)} status={status(i)}>
                <p className="px-3 pb-2 pl-10 text-[.8125rem] leading-[1.125rem] font-[600]">{j.when}</p>
                <ul className="plate px-2.5">
                  {j.points.map((t, n) => (
                    <li key={t} className="grow" data-open={open[i]! > n + 1}><span className="text-[.84375rem] leading-[1.1875rem] text-muted-foreground"><span className={cn('block py-[.4375rem]', n && 'border-t')}>{t}</span></span></li>
                  ))}
                </ul>
                <div className="grow" data-open={open[i]! >= full(j)}><div><Tags list={j.tags} className="px-2 pt-1 pb-1.5" /><Link href={`/experience#${place[j.id]}`} transitionTypes={['nav-forward']} className="mx-3 mb-1.5 inline-flex min-h-9 items-center gap-1 text-[.8125rem] font-[620] max-wide:min-h-11"><span className="link">My work at {j.by}</span><ArrowRight className="size-3.5" aria-hidden /></Link></div></div>
              </Card>
            </Node>
          ))}
        </Canvas>
        <Tidy stage={stage} className="right-(--gutter) bottom-3" />
      </div>
    </section>
  )
}
