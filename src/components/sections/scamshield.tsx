'use client'
import { useEffect, useRef, useState } from 'react'
import { Puzzle, ShieldCheck } from 'lucide-react'
import { shieldIcon } from '@/content/icons'
import type { Page } from '@/content/pages'
import { site } from '@/content/site'
import { hue, shield } from '@/content/work'
import { columns, type Edge } from '@/lib/canvas/layout'
import type { Plan } from '@/lib/canvas/stage'
import { check, type Verdict } from '@/lib/scam/check'
import { useOnSeen } from '@/lib/seen'
import { wait } from '@/lib/wait'
import { Canvas, Node, Tidy, Wires, useStage, type WireSpec } from '@/components/canvas/canvas'
import { Card, Note, type Status } from '@/components/canvas/card'
import { button } from '@/components/ui/button'
import { count } from '@/lib/count'
import { Browser } from './scam-browser'

const wires: WireSpec[] = shield.map((s) => ({ a: 'shot', b: s.id, hue: hue.ss }))
const edges: Edge[] = wires.map((w) => [w.a, w.b])
const plan: Plan = ({ W, H, grow, box, boxes }) => {
  const across = grow(76, 120)
  return columns(boxes('shot', ...shield.map((s) => s.id)), edges, { x: W - box('shot').w - box('s0').w - across - grow(0, 50), y: 0, h: H, across, between: 14 })
}

const FIRST = 'paypa1-login.com'
const tries = ['paypa1-login.com', 'netflix-billing.top', 'github.com']
const outcome = { dangerous: 'Stopped it', suspicious: 'Not sure about this one', safe: 'Nothing suspicious here' } as const

/** The extension at work: type an address and it gets checked, here on the page. */
export function ScamShield({ page: p }: { page: Page }) {
  const stage = useStage()
  const [address, setAddress] = useState(FIRST)
  const [verdict, setVerdict] = useState<Verdict | null>(() => check(FIRST))
  const [phase, setPhase] = useState<'waiting' | 'scan' | 'done' | 'left'>('done')
  const runs = useRef(0)

  const scan = async (text: string, ms = 900) => {
    const me = ++runs.current
    setAddress(text)
    setPhase('scan')
    await wait(ms)
    if (me !== runs.current) return false
    setVerdict(check(text))
    setPhase('done')
    stage.ripple('shot')
    return true
  }

  const box = useOnSeen<HTMLDivElement>(async () => {
    await stage.ready
    setPhase('waiting')
    stage.show('shot', true)
    await wait(650)
    if (!(await scan(FIRST, 1500))) return
    for (const s of shield) {
      stage.link(`shot-${s.id}`)
      stage.spark(`shot-${s.id}`)
      await wait(150)
      stage.show(s.id, true)
      await wait(90)
    }
  }, 0.3)
  useEffect(() => () => void runs.current++, [])

  const leave = () => {
    runs.current++
    setAddress('')
    setPhase('left')
  }
  const status: Status = phase === 'done' || phase === 'left' ? 'done' : 'running'

  return (
    <header>
      <div ref={box} id="try" className="relative scroll-mt-32 wide:min-h-[38rem]">
        <div className="relative z-[1] pb-7 wide:w-[27rem]">
          <h1 className="wdth mt-2 text-[2.5rem] leading-[1.02] font-[660] tracking-[-.038em] text-balance wide:text-[2.875rem]">{p.heading}</h1>
          <p className="mt-4 text-[1.125rem] leading-[1.5] text-pretty text-muted-foreground">{p.lead}</p>
          <div className="mt-5 flex flex-wrap gap-2.5">
            <a href={site.store} onClick={() => count('store', { store: 'chrome' })} className={button()}><Puzzle aria-hidden />Add to Chrome</a>
            <a href={site.firefox} onClick={() => count('store', { store: 'firefox' })} className={button({ variant: 'card' })}>Add to Firefox</a>
            <a href={site.scamshield} className={button({ variant: 'ghost' })}>See the code</a>
          </div>
          <div className="mt-6">
            <p className="text-[.9375rem] font-[600]">Try it on an address</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {tries.map((t) => <button key={t} type="button" aria-pressed={address === t} onClick={() => void scan(t)} className="raise lift h-10 rounded-full bg-card px-4 text-[.875rem] font-[560] aria-pressed:shadow-[0_0_0_2px_var(--ss)]">{t}</button>)}
            </div>
          </div>
        </div>
        <Canvas stage={stage} plan={plan} tall label="How ScamShield works. Arrow keys move between cards. Alt and an arrow key move a card." className="free:absolute free:inset-y-6 free:inset-x-0 free:z-[2]">
          <Wires of={wires} />
          <Node id="shot" first label="ScamShield, checking an address" hue={hue.ss} className="w-full max-w-[26rem] wide:w-80">
            <Card beam title="ScamShield" by={phase === 'left' ? 'You left in time' : verdict ? outcome[verdict.level] : 'Waiting for an address'} icon={ShieldCheck} hue={hue.ss} status={status} doing={phase === 'scan' ? 'Checking this page' : 'Opening a page'}>
              <Browser key={address} address={address} verdict={verdict} phase={phase} onCheck={(t) => void scan(t)} onLeave={leave} />
            </Card>
          </Node>
          {shield.map((s) => (
            <Node key={s.id} id={s.id} from="shot" label={`${s.title}. ${s.text}`} hue={hue.ss} className="ml-5.5 w-[calc(100%-1.375rem)] max-w-[26rem] wide:ml-0 wide:w-85">
              <Card title={s.title} by={s.by} icon={shieldIcon[s.icon]} hue={hue.ss}><Note>{s.text}</Note></Card>
            </Node>
          ))}
        </Canvas>
        <Tidy stage={stage} className="bottom-0 left-0" />
      </div>
    </header>
  )
}
