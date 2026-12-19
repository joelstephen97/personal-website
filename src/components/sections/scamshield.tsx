'use client'
import { useEffect, useRef, useState } from 'react'
import dynamic from 'next/dynamic'
import Link from 'next/link'
import { ShieldCheck } from 'lucide-react'
import { shieldIcon } from '@/content/icons'
import { site } from '@/content/site'
import { hue, shield } from '@/content/work'
import { columns, type Edge } from '@/lib/canvas/layout'
import type { Plan } from '@/lib/canvas/stage'
import { check, type Verdict } from '@/lib/scam/check'
import { useOnSeen } from '@/lib/seen'
import { wait } from '@/lib/wait'
import { Canvas, Node, Tidy, Wires, useStage, type WireSpec } from '@/components/canvas/canvas'
import { Card, Note, type Status } from '@/components/canvas/card'
import { Lead, Title } from '@/components/site/text'
import { Browser } from './scam-browser'

const Count = dynamic(() => import('@animate-ui/react/primitives/texts/sliding-number').then((m) => m.SlidingNumber), { ssr: false, loading: () => <>1.09</> })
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
export function ScamShield() {
  const stage = useStage()
  const [address, setAddress] = useState(FIRST)
  const [verdict, setVerdict] = useState<Verdict | null>(() => check(FIRST))
  const [phase, setPhase] = useState<'waiting' | 'scan' | 'done' | 'left'>('done')
  const [count, setCount] = useState(false)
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
    setCount(true)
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
    <section id="scamshield" aria-label="ScamShield" className="scroll-mt-4">
      <div ref={box} className="wrap relative pt-5 pb-12 wide:min-h-[37rem] wide:py-0">
        <div className="relative z-[1] pb-7 wide:w-[calc(15.8rem+15.96%)] wide:pt-16">
          <Title level={3}>ScamShield, my own project</Title>
          <Lead className="wide:max-w-[27rem]">A browser extension I have been building on my own since June 2026. It spots scam pages before you type anything into them, and does the checking on your device.</Lead>
          <p className="digits mt-5.5 -ml-[.08em] flex items-baseline text-[3.2rem] leading-none font-[650] tracking-[-.03em] wide:text-[4rem]">{count ? <Count number={1.09} decimalPlaces={2} fromNumber={0} /> : '1.09'}<span className="ml-2 text-[.47em]">million</span></p>
          <p className="mt-2 text-base leading-6 text-muted-foreground">addresses used to tune out false alarms</p>
          <div className="mt-5">
            <p className="text-[.9375rem] font-[600]">Try it on an address</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {tries.map((t) => <button key={t} type="button" aria-pressed={address === t} onClick={() => void scan(t)} className="raise lift h-10 rounded-full bg-card px-4 text-[.875rem] font-[560] aria-pressed:shadow-[0_0_0_2px_var(--ss)]">{t}</button>)}
            </div>
          </div>
          <p className="mt-4 flex flex-wrap gap-x-5 text-base font-[600]">
            <Link className="link inline-flex min-h-11 items-center" href="/scamshield" transitionTypes={['nav-forward']}>How ScamShield works</Link>
            <a className="link inline-flex min-h-11 items-center" href={site.scamshield}>See the code</a>
          </p>
        </div>
        <Canvas stage={stage} plan={plan} tall label="How ScamShield works. Arrow keys move between cards. Alt and an arrow key move a card." className="free:absolute free:inset-y-6 free:right-(--gutter) free:left-(--gutter) free:z-[2]">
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
        <Tidy stage={stage} className="bottom-4 left-(--gutter)" />
      </div>
    </section>
  )
}
