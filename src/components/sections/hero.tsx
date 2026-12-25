'use client'
import { useEffect, useRef, useState, useSyncExternalStore, ViewTransition, type ReactNode } from 'react'
import { flushSync } from 'react-dom'
import Link from 'next/link'
import { ArrowDown, ArrowRight, Award, Download, Mail } from 'lucide-react'
import { facts, questions, type FactId } from '@/content/facts'
import { factIcon, projectIcon } from '@/content/icons'
import { proof } from '@/content/record'
import { site } from '@/content/site'
import type { Path } from '@/content/tree'
import { hue, projects, type ProjectId } from '@/content/work'
import { ask } from '@/lib/ask/client'
import { columns, gather, stack, type Edge } from '@/lib/canvas/layout'
import { still } from '@/lib/canvas/loop'
import type { Plan } from '@/lib/canvas/stage'
import { wait } from '@/lib/wait'
import { GitHubMark, WorkGitHub } from '@/components/brand/marks'
import { Metal } from '@/components/brand/metal'
import { Canvas, Hand, Node, Tidy, Wires, useStage, type WireSpec } from '@/components/canvas/canvas'
import { Card, Note } from '@/components/canvas/card'
import { FactoryScene, GraphScene, MapScene, ScamScene, StepsScene } from '@/components/scenes/scenes'
import { Name } from '@/components/site/name'
import { button } from '@/components/ui/button'
import { Away } from './away'
import { AskBox, type Result } from './ask-box'

const scene: Record<ProjectId, ReactNode> = { pd: <MapScene />, wc: <GraphScene />, sf: <FactoryScene />, ss: <ScamScene /> }
/** Each project has a page, and its card is the way there. */
const page: Record<ProjectId, Path> = { pd: '/work/process-discovery', wc: '/work/canvases', sf: '/work/software-factory', ss: '/scamshield' }
const trunk: Edge[] = projects.map((p) => ['joel', p.id])
const slot = (i: number) => `a${i}`

type Ask = { key: string; ids: FactId[]; topic: string; scroll: boolean }
type Hands = { on: boolean; me: boolean; agent: boolean; say: string }
const resting: Hands = { on: false, me: false, agent: false, say: 'Agent' }

/** Joel, the projects, and an agent that answers questions by putting cards on the canvas. */
export function Hero({ ai }: { ai: boolean }) {
  const stage = useStage()
  const [answers, setAnswers] = useState<FactId[]>(questions[0]!.ids)
  const [looking, setLooking] = useState<string | null>(null)
  const [typing, setTyping] = useState<FactId | null>(null)
  const [hands, setHands] = useState(resting)
  const [busy, setBusy] = useState(false)
  const [topic, setTopic] = useState('my work')
  const [picked, setPicked] = useState<string | null>(null)
  const [result, setResult] = useState<Result | null>(null)
  const [said, setSaid] = useState('')
  // Once a visitor takes over, the two cursors get out of the way until there's something new to place.
  const moved = useSyncExternalStore(stage.subscribe, stage.isMoved, () => false)
  /** Only one thing happens on the canvas at a time. The latest request waits its turn. */
  const turn = useRef<{ locked: boolean; next: Ask | null; alive: boolean }>({ locked: true, next: null, alive: false })

  const shown = useRef(false)

  const plan: Plan = ({ H, grow, box, boxes }) => {
    const y = 78, h = H - 102, x = grow(452, 536), across = grow(48, 100)
    const at = columns(boxes('joel', ...projects.map((p) => p.id)), trunk, { x, y, h, across, between: 22 })
    const mine = answers.map((id, i) => ({ id: slot(i), at: facts[id].at }))
    // Facts about me gather under my card. Facts about a project gather to the right of it.
    const under = mine.filter((a) => a.at === 'joel').map((a) => a.id)
    if (under.length) Object.assign(at, stack(boxes('joel', ...under), { x, y, h, step: 22, between: 14 }))
    const right = mine.filter((a) => a.at !== 'joel').map((a): Edge => [a.at, a.id])
    const w = box('pd').w
    return gather(at, boxes(...projects.map((p) => p.id), ...right.map(([, id]) => id)), right, { x: x + 2 * (w + across), y, h, between: 22 })
  }

  const press = (who: 'me' | 'agent') => (down: boolean) => setHands((h) => ({ ...h, [who]: down }))

  /** My cursor waits below my card, and below any answers hanging from it. */
  function rest(ids: FactId[] = []) {
    const mine = ['joel', ...ids.flatMap((id, i) => (facts[id].at === 'joel' ? [slot(i)] : []))].map((id) => stage.spot(id))
    const { x, w } = mine[0]!
    void stage.go('me', { x: x + w * 0.5, y: Math.max(...mine.map((r) => r.y + r.h)) + 44 * stage.u }, 0.7)
  }

  async function answer(a: Ask) {
    const t = turn.current
    if (t.locked && a.scroll) {
      t.next = a
      return
    }
    t.locked = true
    setBusy(true)
    setTopic(a.topic)
    setHands((h) => ({ ...h, on: true, say: 'Thinking' }))
    // Nothing to clear away the first time.
    if (a.scroll || shown.current) {
      for (const i of [2, 1, 0]) {
        stage.link(slot(i), false)
        stage.hide(slot(i))
        await wait(45)
      }
      await wait(170)
    }
    shown.current = true
    if (!t.alive) return
    // The new cards are written first and measured, so the layout knows their real size.
    flushSync(() => setAnswers(a.ids))
    stage.layout('glide')
    if (stage.free) rest(a.ids)
    if (!stage.free && a.scroll) stage.el(slot(0))?.scrollIntoView({ block: 'center', behavior: still() ? 'auto' : 'smooth' })
    await wait(!a.scroll ? 0 : stage.free ? 150 : 380)
    for (const [i, id] of a.ids.entries()) {
      if (!t.alive) return
      const from = facts[id].at
      setLooking(from)
      setTyping(id)
      setHands((h) => ({ ...h, say: 'Found one' }))
      if (from !== 'joel') stage.spark(`joel-${from}`)
      await stage.bring(slot(i), 'agent', press('agent'))
      stage.link(slot(i))
      stage.spark(slot(i))
      await wait(50)
    }
    setLooking(null)
    setSaid(`${a.ids.length} answers on the canvas. ${a.ids.map((id) => `${facts[id].title}: ${facts[id].text}`).join(' ')}`)
    if (stage.free) {
      const j = stage.spot('joel')
      void stage.go('agent', { x: j.x + j.w * 0.56, y: j.y - 62 * stage.u }, 0.7)
      setHands((h) => ({ ...h, say: 'Agent' }))
    } else setHands(resting)
    t.locked = false
    const { next } = t
    t.next = null
    if (next) return answer(next)
    setBusy(false)
  }

  const pick = (key: string, ids: FactId[], about: string) => {
    setPicked(key)
    setResult(null)
    void answer({ key, ids, topic: about, scroll: true })
  }
  const typed = async (text: string) => {
    setPicked(null)
    setBusy(true)
    const found = await ask(text, ai)
    setResult({ text, answer: found })
    if (found.ids.length) void answer({ key: text, ids: found.ids, topic: found.job ? 'the job' : 'my work', scroll: !found.job })
    else if (!turn.current.locked) setBusy(false)
  }

  /** The opening: my work appears, then the agent puts an example answer next to it. */
  useEffect(() => {
    const t = turn.current
    t.alive = true
    t.locked = true
    void (async () => {
      await stage.ready
      if (!t.alive) return
      const first = stage.spot('joel')
      stage.at('me', { x: first.x - 60 * stage.u, y: first.y + first.h + 190 * stage.u })
      stage.at('agent', { x: first.x + first.w * 3.4, y: first.y + first.h + 160 * stage.u })
      setHands((h) => ({ ...h, on: true }))
      // My work is there straight away. Only the answers get carried in.
      stage.show('joel', true)
      for (const p of projects) {
        await wait(16)
        if (!t.alive) return
        stage.show(p.id)
        stage.link(`joel-${p.id}`)
        stage.spark(`joel-${p.id}`)
      }
      rest()
      // A visitor who has already asked something gets that instead of the example.
      const { next } = t
      if (next) {
        t.next = null
        t.locked = false
        return answer(next)
      }
      setPicked(questions[0]!.q)
      await answer({ key: questions[0]!.q, ids: questions[0]!.ids, topic: 'my work', scroll: false })
    })()
    return () => {
      t.alive = false
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps -- plays once

  /** While nothing else is going on, work keeps flowing from Joel, through a project, to its answers. */
  useEffect(() => {
    if (busy) return
    const id = setInterval(async () => {
      const el = stage.el('joel')
      if (document.hidden || turn.current.locked || !el || el.getBoundingClientRect().bottom < 0) return
      const p = projects[Math.floor(Math.random() * projects.length)]!
      stage.spark(`joel-${p.id}`)
      await wait(560)
      stage.sparkFrom(p.id)
    }, 2600)
    return () => clearInterval(id)
  }, [busy, stage])

  const wires: WireSpec[] = [
    ...projects.map((p): WireSpec => ({ a: 'joel', b: p.id, hue: hue[p.id] })),
    ...answers.map((id, i): WireSpec => ({ id: slot(i), a: facts[id].at, b: slot(i), hue: hue[facts[id].at], port: facts[id].at === 'joel' ? 'tree' : 'side' })),
  ]
  const under = (root: string) => answers.map((id, i) => {
    const f = facts[id]
    if (f.at !== root) return null
    return (
      <Node key={slot(i)} id={slot(i)} from={f.at} label={`${f.title}. ${f.text}`} hue={hue[f.at]} className={root === 'joel' ? 'ml-5.5 w-[calc(100%-1.375rem)] wide:ml-0 wide:w-58' : 'ml-11 w-[calc(100%-2.75rem)] wide:ml-0 wide:w-58'}>
        <Card level={0} title={f.title} by={f.at === 'joel' ? '' : projects.find((p) => p.id === f.at)!.title} icon={factIcon[id]} hue={hue[f.at]}>
          <Note><Typed key={id} text={f.text} run={typing === id} /></Note>
        </Card>
      </Node>
    )
  })

  return (
    <section id="top" aria-label="Introduction">
      <div className="wrap relative md:max-wide:grid md:max-wide:grid-cols-2 md:max-wide:items-start md:max-wide:gap-8 wide:min-h-[max(48.75rem,100svh)]">
        <div className="relative z-[1] flex flex-col justify-center pt-20 pb-8 sm:pt-18 md:max-wide:sticky md:max-wide:top-0 wide:min-h-[max(48.75rem,100svh)] wide:w-[calc(13.84rem+15.96%)] wide:pt-19 wide:pb-13.5">
          <div data-off><Name /></div>
          <div data-off className="rise">
            <p className="mt-4.5 text-[1.375rem] leading-[1.35] font-[620] tracking-[-.01em]">{site.role}</p>
            <p className="mt-2 text-[1.09375rem] leading-[1.5] text-pretty text-muted-foreground">{site.short}</p>
            <dl className="mt-4 flex gap-6">{proof.map((p) => <div key={p.value} className="flex flex-col-reverse justify-end"><dt className="max-w-36 text-sm leading-snug text-muted-foreground">{p.name}</dt><dd className="text-2xl leading-tight font-bold tracking-tight">{p.value}</dd></div>)}</dl>
            <div className="mt-2.5 flex flex-wrap items-center gap-x-3.5 gap-y-1">
              <Away />
              <a href={site.github} className="link flex min-h-11 items-center gap-1.5 text-[.9375rem] font-[580]"><GitHubMark className="size-[1.0625rem]" />GitHub</a>
              <WorkGitHub />
            </div>
            <div className="mt-2 flex flex-wrap gap-2.5 max-sm:grid max-sm:grid-cols-3 max-sm:gap-2 max-sm:*:px-0 max-sm:*:text-sm">
              <Link href="/work" transitionTypes={['nav-forward']} className={button()}>See my work<ArrowRight aria-hidden className="max-sm:hidden" /></Link>
              <a href={site.cv} download className={button({ variant: 'card' })}><Download aria-hidden />My CV</a>
              <a href={`mailto:${site.email}`} className={button({ variant: 'card' })}><Mail aria-hidden />Email me</a>
            </div>
          </div>
          <div data-off className="rise mt-4.5 [--d:.08s]">
            <AskBox busy={busy} topic={topic} picked={picked} result={result} onAsk={(t) => void typed(t)} onPick={(q, ids) => pick(q, ids, 'my work')} onBack={() => setResult(null)} />
          </div>
          <p className="sr-only" aria-live="polite">{said}</p>
        </div>

        <Canvas stage={stage} plan={plan} tall label="Canvas. Arrow keys move between cards. Alt and an arrow key move a card." className="max-w-[30rem] pb-10 md:max-wide:pt-20 wide:max-w-none free:absolute free:inset-y-0 free:right-(--gutter) free:left-(--gutter) free:z-[2] free:pb-0">
          <Wires of={wires} />
          <Node id="joel" first label="Joel. Opus, since June 2025" hue={hue.joel} className="w-full wide:w-58">
            <Card level={0} title="Joel" by="Opus, since June 2025" icon={projectIcon.joel} hue={hue.joel}>
              <StepsScene />
              <div className="flex justify-center px-1.5 pt-1 pb-3">
                <Metal preset="gold"><span className="flex h-9 w-52 items-center justify-center gap-2 text-[.8125rem] font-[620]"><Award className="size-4" aria-hidden />Opus Impact Award 2026</span></Metal>
              </div>
            </Card>
          </Node>
          {under('joel')}
          {projects.flatMap((p) => [
            <Node key={p.id} id={p.id} from="joel" hue={hue[p.id]} label={`${p.title}. ${p.by}`} className="ml-5.5 w-[calc(100%-1.375rem)] wide:ml-0 wide:w-58">
              <Card level={0} to={page[p.id]} beam title={p.title} by={p.by} icon={projectIcon[p.id]} hue={hue[p.id]} status={looking === p.id ? 'running' : 'idle'} doing="Agent is looking here"><ViewTransition name={`scene${page[p.id].replaceAll('/', '-')}`} share="morph" default="none"><div>{scene[p.id]}</div></ViewTransition></Card>
            </Node>,
            ...under(p.id),
          ])}
          <Hand id="me" name="Joel" kind="person" on={hands.on && !moved} press={hands.me} />
          <Hand id="agent" name={hands.say} kind="ai" on={hands.on && !moved} press={hands.agent} />
        </Canvas>
        <Tidy stage={stage} className="bottom-20 left-[calc(var(--gutter)+30rem)]" />
        <a href="#opus" className="enter group absolute bottom-11 left-1/2 z-[3] flex h-11 -translate-x-1/2 items-center gap-2 rounded-full px-4 text-[.90625rem] font-[600] text-muted-foreground transition-colors [--d:1.6s] hover:text-foreground max-wide:hidden"><ArrowDown className="nod size-4" aria-hidden />Scroll to Work</a>
      </div>
    </section>
  )
}

/** Types itself out while the agent is writing. The whole text is always there, so the card never changes size. */
function Typed({ text, run }: { text: string; run: boolean }) {
  const [n, setN] = useState(0)
  useEffect(() => {
    if (!run) return
    if (still()) return setN(text.length)
    const id = setInterval(() => setN((v) => {
      if (v >= text.length) clearInterval(id)
      return v + 2
    }), 26)
    return () => clearInterval(id)
  }, [run, text])
  if (!run || n >= text.length) return text
  return <>{text.slice(0, n)}<span className="opacity-0">{text.slice(n)}</span></>
}
