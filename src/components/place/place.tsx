'use client'
import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowLeft, ArrowRight, Briefcase, CreditCard, Flower2, GraduationCap, MapPin, Orbit, SkipForward, TableProperties, type LucideIcon } from 'lucide-react'
import { stops, type Stop } from '@/content/places'
import { still } from '@/lib/canvas/loop'
import type { Plan } from '@/lib/canvas/stage'
import { ABU_DHABI, both, DUBAI, out, painter, pilot, project, type Flight, type View } from '@/lib/globe'
import { useTheme } from '@/lib/theme'
import { wait } from '@/lib/wait'
import { Canvas, Node, Tidy, Wires, useStage, type WireSpec } from '@/components/canvas/canvas'
import { Card } from '@/components/canvas/card'
import { Button } from '@/components/ui/button'
import { Clock } from './clock'

const icon: Record<Stop['icon'], LucideIcon> = { work: Briefcase, flower: Flower2, shop: CreditCard, table: TableProperties, degree: GraduationCap }
const cities = { ad: { name: 'Abu Dhabi', by: 'Where I live and work', at: ABU_DHABI }, dxb: { name: 'Dubai', by: 'Where I studied, then worked', at: DUBAI } } as const
type City = keyof typeof cities
const ids = Object.keys(cities) as City[]
const hue = { ad: 'var(--person)', dxb: 'var(--wc)' } as const
const wires: WireSpec[] = ids.flatMap((c) => stops[c].map((s) => ({ a: c, b: s.id, hue: hue[c] })))

/** Design units per degree when the camera has landed, and the same thing as the radius of the earth. */
const CLOSE = 224
const radius = (u: number) => (CLOSE * u * 180) / Math.PI
/** Where Abu Dhabi ends up on a wide canvas. Everything else on the map follows from it. */
const spot = (W: number, H: number) => ({ x: W * 0.475, y: H * 0.66 })

const plan: Plan = ({ W, H, box, boxes }) => {
  const home = spot(W, H)
  const on = (c: City) => project(cities[c].at, { ...ABU_DHABI, r: radius(1), ...home, curl: 1 })
  const list = boxes(...stops.dxb.map((s) => s.id), ...stops.ad.map((s) => s.id))
  const w = Math.max(...list.map((b) => b.w)), tall = list.reduce((a, b) => a + b.h + 14, 10)
  let y = Math.max(84, (H - tall) / 2 + 20)
  const at: Record<string, { x: number; y: number }> = {}
  list.forEach((b, i) => {
    // The last card belongs to the other city, so it stands a little apart.
    if (i === stops.dxb.length) y += 24
    at[b.id] = { x: W - w, y }
    y += b.h + 14
  })
  // A city's card ends exactly where the city is, so its line starts on the map.
  for (const c of ids) {
    const p = on(c), b = box(c)
    at[c] = { x: p.x - b.w - 12, y: p.y - b.h / 2 }
  }
  return at
}

type Phase = 'fly' | 'map' | 'space'

/** Abu Dhabi, from space down to the street map. The dots of the page roll up into the earth, and the earth opens into a canvas. */
export function Place() {
  const stage = useStage()
  const router = useRouter()
  const theme = useTheme()
  const [phase, setPhase] = useState<Phase>('fly')
  const [globe, setGlobe] = useState(true)
  const section = useRef<HTMLElement>(null)
  const sheet = useRef<HTMLCanvasElement>(null)
  const halo = useRef<HTMLDivElement>(null)
  const pins = useRef<Partial<Record<City, HTMLElement>>>({})
  const ship = useRef<ReturnType<typeof pilot> | null>(null)
  const paint = useRef<NonNullable<ReturnType<typeof painter>> | null>(null)
  const pull = useRef({ x: 0, y: 0, speed: 6, down: false })

  /** The two places the camera rests, worked out from the size of the page right now. */
  const rests = useCallback(() => {
    const el = sheet.current!, w = el.clientWidth, h = el.clientHeight
    const ball = stage.free ? { x: w * 0.68, y: h * 0.52, r: Math.min(w * 0.29, h * 0.4) } : { x: w / 2, y: h / 2, r: Math.min(w, h) * 0.42 }
    if (!stage.free) return { ball, map: { ...ABU_DHABI, x: w * 0.36, y: h * 0.68, r: radius(Math.min(1, w / 620)) } }
    const box = stage.el('ad')!.offsetParent!.getBoundingClientRect(), mine = el.getBoundingClientRect(), u = stage.u
    const p = spot(box.width / u, box.height / u)
    return { ball, map: { ...ABU_DHABI, x: box.left - mine.left + p.x * u, y: box.top - mine.top + p.y * u, r: radius(u) } }
  }, [stage])

  const draw = useCallback((v: View) => {
    paint.current?.draw(v)
    const light = halo.current
    if (light) {
      light.style.transform = `translate(${v.x}px, ${v.y}px) scale(${Math.min(6, v.r / 100)})`
      light.style.opacity = String(Math.max(0, Math.min(1, v.curl * 1.5 - 0.5)) * Math.max(0, 1 - Math.max(0, v.r / 100 - 5) / 12))
    }
    for (const c of ids) {
      const el = pins.current[c], p = project(cities[c].at, v)
      if (!el) continue
      el.style.transform = `translate(${p.x}px, ${p.y}px)`
      // From far away the two cities are one dot, so only mine is named.
      el.toggleAttribute('data-on', p.front && v.curl > 0.9 && (c === 'ad' || v.r > 3000))
    }
  }, [])

  /** The cards come out of the map, city by city. */
  const unfold = useCallback(async () => {
    setPhase('map')
    for (const c of ids) {
      stage.show(c, true)
      await wait(140)
      for (const s of stops[c]) {
        stage.link(`${c}-${s.id}`)
        stage.spark(`${c}-${s.id}`)
        await wait(70)
        stage.show(s.id)
      }
    }
  }, [stage])
  const fold = useCallback(() => {
    for (const w of wires) stage.link(`${w.a}-${w.b}`, false)
    if (stage.free) stage.hide(...ids, ...wires.map((w) => w.b))
  }, [stage])

  const land = useCallback(async (from: 'paper' | 'space', quick = false) => {
    const s = ship.current
    if (!s) return unfold()
    const { ball, map } = rests()
    setPhase('fly')
    // The short way round.
    const lon = map.lon + Math.round((s.view.lon - map.lon) / 360) * 360
    const first = from === 'paper', t0 = first ? 1.5 : 0.2, t1 = first ? 4.1 : 2.6
    if (first) s.set({ lon: map.lon - 285, lat: 4, r: ball.r, x: ball.x, y: ball.y, curl: 0 })
    const zoom = { start: t0, end: t1, ease: both }
    const flight: Flight = {
      time: t1,
      legs: {
        ...(first && { curl: { to: 1, start: 0, end: 1.5, ease: (t) => t } }),
        lon: { to: first ? map.lon : lon, start: 0, end: first ? 3.1 : 1.7, ease: first ? out : both },
        lat: { to: map.lat, start: 0, end: first ? 3.1 : 1.7, ease: both },
        r: { to: map.r, ...zoom }, x: { to: map.x, ...zoom }, y: { to: map.y, ...zoom },
      },
    }
    if (await s.fly(flight, quick || still())) await unfold()
  }, [rests, unfold])

  const leave = useCallback(async () => {
    const s = ship.current
    if (!s) return
    const { ball } = rests()
    fold()
    setPhase('space')
    pull.current.speed = 6
    const go = { start: 0, end: 1.9, ease: both }
    if (await s.fly({ time: 1.9, legs: { r: { to: ball.r, ...go }, x: { to: ball.x, ...go }, y: { to: ball.y, ...go }, lat: { to: 18, ...go } } }, still()) && !still()) s.spin(() => pull.current.down ? 0 : (pull.current.speed += (6 - pull.current.speed) * 0.03))
  }, [fold, rests])

  useEffect(() => {
    let alive = true
    const el = sheet.current!
    const p = painter(el)
    paint.current = p
    const { x, y, r } = { x: el.clientWidth / 2, y: el.clientHeight / 2, r: 200 }
    const s = p ? pilot(draw, { ...ABU_DHABI, x, y, r, curl: 0 }) : null
    ship.current = s
    if (!p) setGlobe(false)
    const lost = () => {
      if (!alive) return
      ship.current = null
      setGlobe(false)
      void unfold()
    }
    el.addEventListener('webglcontextlost', lost)
    void stage.ready.then(() => {
      if (alive) void land('paper')
    })
    return () => {
      alive = false
      el.removeEventListener('webglcontextlost', lost)
      s?.stop()
      p?.stop()
      ship.current = null
      paint.current = null
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps -- plays once

  // Colours come from the page, so the globe changes with it.
  useEffect(() => {
    const css = getComputedStyle(section.current!)
    paint.current?.colour({ dot: css.getPropertyValue('--ink-3'), land: css.getPropertyValue('--ink-2'), here: css.getPropertyValue('--person') })
    if (ship.current) draw(ship.current.view)
  }, [theme, draw])

  // A new window size moves the resting places.
  const resting = useRef(phase)
  useEffect(() => void (resting.current = phase), [phase])
  useEffect(() => {
    let timer = 0
    const fit = new ResizeObserver(() => {
      clearTimeout(timer)
      timer = window.setTimeout(() => {
        const s = ship.current
        if (!s || resting.current === 'fly') return
        const { ball, map } = rests()
        if (resting.current === 'map') s.set(map)
        else {
          s.set({ x: ball.x, y: ball.y, r: ball.r })
          if (!still()) s.spin(() => pull.current.speed)
        }
      }, 80)
    })
    fit.observe(sheet.current!)
    return () => {
      fit.disconnect()
      clearTimeout(timer)
    }
  }, [rests])

  /** The way home: the earth lies flat again, and the page is paper. */
  const home = async (e: React.MouseEvent) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    router.prefetch('/')
    const s = ship.current
    if (s && !still()) {
      const { ball } = rests()
      fold()
      setPhase('fly')
      const far = s.view.r > ball.r * 1.2, t = far ? 0.75 : 0
      const go = { start: 0, end: 0.9, ease: both }
      await s.fly({ time: t + 0.5, legs: { ...(far && { r: { to: ball.r, ...go }, x: { to: ball.x, ...go }, y: { to: ball.y, ...go } }), curl: { to: 0, start: t - 0.25, end: t + 0.5, ease: (k) => k } } })
    }
    router.push('/', { transitionTypes: ['space'] })
  }

  const drag = {
    onPointerDown: (e: PointerEvent<HTMLElement>) => {
      if (phase !== 'space' || e.button) return
      e.currentTarget.setPointerCapture(e.pointerId)
      Object.assign(pull.current, { x: e.clientX, y: e.clientY, down: true, speed: 0 })
    },
    onPointerMove: (e: PointerEvent<HTMLElement>) => {
      const p = pull.current, s = ship.current
      if (!p.down || !s) return
      const k = 57 / s.view.r, dx = e.clientX - p.x, dy = e.clientY - p.y
      Object.assign(p, { x: e.clientX, y: e.clientY })
      s.set({ lon: s.view.lon - dx * k, lat: Math.max(-70, Math.min(70, s.view.lat + dy * k)) })
      p.speed = Math.max(-220, Math.min(220, -dx * k * 45))
    },
    onPointerUp: () => {
      const p = pull.current
      if (!p.down) return
      p.down = false
      if (still()) return
      ship.current?.spin(() => (p.speed += (6 - p.speed) * 0.03))
    },
  }

  return (
    <section ref={section} id="map" aria-label="Where I live and work" className="relative wide:min-h-[max(46rem,100svh)]" data-phase={phase}>
      <div aria-hidden className={`overflow-hidden max-wide:relative max-wide:mt-30 max-wide:h-[58svh] max-wide:min-h-80 wide:absolute wide:inset-0 ${globe ? '' : 'hidden'}`}>
        <div ref={halo} className="halo" />
        <canvas ref={sheet} {...drag} className={`sheet-map absolute inset-0 size-full ${phase === 'space' ? 'cursor-grab touch-pan-y active:cursor-grabbing' : ''}`} />
        {ids.map((c) => (
          <div key={c} ref={(el) => void (pins.current[c] = el ?? undefined)} className="pinpoint" style={{ '--hue': hue[c] } as React.CSSProperties}>
            <i className="now" /><i /><b className={phase === 'map' ? 'wide:invisible' : ''}>{cities[c].name}</b>
          </div>
        ))}
      </div>

      <div className="wrap pointer-events-none relative wide:min-h-[max(46rem,100svh)]">
        <div className="relative z-[3] max-wide:pt-6 wide:flex wide:min-h-[max(46rem,100svh)] wide:w-88 wide:flex-col wide:justify-center wide:pt-14">
          <Link href="/" onClick={(e) => void home(e)} transitionTypes={['space']} className="raise lift pointer-events-auto flex h-11 w-fit items-center gap-2 rounded-full bg-card pr-5 pl-4 text-[.9375rem] font-[600]"><ArrowLeft className="size-4" aria-hidden />Back to home</Link>
          <h1 className="wdth mt-6 text-[3.25rem] leading-[.96] font-[660] tracking-[-.04em] wide:text-[4.5rem]">Abu Dhabi</h1>
          <Clock />
          <p className="mt-4 text-[1.0625rem] leading-[1.5] text-pretty text-muted-foreground">I live here, and work at Opus. My degree and my first four roles were in Dubai, just up the coast.</p>
          {globe && (
            <div className="pointer-events-auto mt-6 flex h-11 gap-2.5">
              {phase === 'fly' && <Button key="skip" variant="card" className="enter rounded-full" onClick={() => void land('space', true)}><SkipForward />Skip the flight</Button>}
              {phase === 'map' && <Button key="out" className="enter rounded-full" onClick={() => void leave()}><Orbit />See it from space</Button>}
              {phase === 'space' && <><Button key="in" className="enter rounded-full" onClick={() => void land('space')}><MapPin />Fly to Abu Dhabi</Button><p className="enter flex items-center text-[.875rem] text-muted-foreground">Drag to turn it</p></>}
            </div>
          )}
        </div>
        <Canvas stage={stage} plan={plan} tall label="My workplaces on a map. Arrow keys move between cards. Alt and an arrow key move a card." className="pt-8 pb-12 free:absolute free:inset-y-0 free:right-(--gutter) free:left-(--gutter) free:z-[2] free:py-0">
          <Wires of={wires} />
          {ids.flatMap((c, n) => [
            <Node key={c} id={c} first={!n} label={`${cities[c].name}. ${cities[c].by}`} hue={hue[c]} className="w-full max-w-[34rem] wide:w-auto">
              <Card title={cities[c].name} by={cities[c].by} icon={MapPin} hue={hue[c]} level={2} className="wide:pr-1" />
            </Node>,
            ...stops[c].map((s) => (
              <Node key={s.id} id={s.id} from={c} label={`${s.title}. ${s.by}, ${s.when}`} hue={hue[c]} className="ml-5.5 w-[calc(100%-1.375rem)] max-w-[32.625rem] wide:ml-0 wide:w-76">
                <Card title={s.title} by={s.by} icon={icon[s.icon]} hue={hue[c]}>
                  <p className="flex items-center justify-between gap-3 pr-3 pb-1.5 pl-10 text-[.8125rem] font-[600]">
                    {s.when}
                    <Link href={s.to} aria-label={`Read about ${s.title}`} transitionTypes={['nav-forward']} className="link flex min-h-8 items-center gap-1 max-wide:min-h-11">Details<ArrowRight className="size-3.5" aria-hidden /></Link>
                  </p>
                </Card>
              </Node>
            )),
          ])}
        </Canvas>
        <Tidy stage={stage} className="bottom-8 left-(--gutter) z-[4]" />
      </div>
    </section>
  )
}
