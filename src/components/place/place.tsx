'use client'
import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowRight, Briefcase, ChevronRight, CreditCard, Flower2, GraduationCap, MapPin, Minus, Orbit, Plus, SkipForward, TableProperties, ZoomIn, ZoomOut, type LucideIcon } from 'lucide-react'
import { labels, stops, type Stop } from '@/content/places'
import { nameOf } from '@/content/tree'
import { still } from '@/lib/canvas/loop'
import type { Plan } from '@/lib/canvas/stage'
import { ABU_DHABI, both, DUBAI, out, painter, pilot, project, type Flight, type Glass, type View } from '@/lib/globe'
import { cn } from '@/lib/cn'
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

/** Design units per degree, as the radius of the earth: both emirates at once, one city up close, and the island in the magnifier. */
const scale = (perDegree: number, u: number) => (perDegree * u * 180) / Math.PI
const BOTH = 150, CITY = 1850, LENS = 1100
/** Where Abu Dhabi ends up on a wide canvas, so that both emirates fit between the words and the cards. Everything else on the map follows from it. */
const spot = (W: number, H: number) => ({ x: W * 0.585, y: H * 0.5 })
/** The middle of each close view. */
const close = {
  ad: { lon: 54.46, lat: 24.462 },
  dxb: { lon: 55.2, lat: 25.172 },
} as const
const ISLAND = 'Abu Dhabi Island'
const zoom = 'grid size-11 place-items-center transition-colors hover:bg-accent disabled:text-faint disabled:hover:bg-transparent'

const plan: Plan = ({ W, H, box, boxes }) => {
  const home = spot(W, H)
  const on = (c: City) => project(cities[c].at, { ...ABU_DHABI, r: scale(BOTH, 1), ...home, curl: 1, glass: 0 })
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

/** On the way, both emirates, one city up close, or the whole earth. */
type Phase = 'fly' | 'map' | City | 'space'
const isCity = (p: Phase): p is City => p === 'ad' || p === 'dxb'

/** Abu Dhabi and Dubai, from space down to the islands. The dots of the page roll up into the earth, and the earth opens into a canvas. */
export function Place() {
  const stage = useStage()
  const router = useRouter()
  const theme = useTheme()
  const [phase, setPhase] = useState<Phase>('fly')
  const [globe, setGlobe] = useState(true)
  const section = useRef<HTMLElement>(null)
  const sheet = useRef<HTMLCanvasElement>(null)
  const halo = useRef<HTMLDivElement>(null)
  const lens = useRef<HTMLButtonElement>(null)
  const cone = useRef<SVGPathElement>(null)
  const names = useRef<(HTMLElement | null)[]>([])
  const glass = useRef<Glass | undefined>(undefined)
  const pins = useRef<Partial<Record<City, HTMLElement>>>({})
  const ship = useRef<ReturnType<typeof pilot> | null>(null)
  const paint = useRef<NonNullable<ReturnType<typeof painter>> | null>(null)
  const pull = useRef({ x: 0, y: 0, speed: 6, down: false })

  /** The places the camera rests, worked out from the size of the page right now. */
  const rests = useCallback(() => {
    const el = sheet.current!, w = el.clientWidth, h = el.clientHeight
    if (!stage.free) {
      const u = Math.min(1.5, w / 640), map = { ...ABU_DHABI, x: w * 0.62, y: h * 0.56, r: scale(BOTH, u) }
      glass.current = { ...ABU_DHABI, x: w * 0.27, y: h * 0.22, size: Math.min(w * 0.22, h * 0.18), r: scale(LENS * 0.72, 1) }
      return { ball: { x: w / 2, y: h / 2, r: Math.min(w, h) * 0.42 }, map, city: { x: w / 2, y: h / 2, r: scale(CITY * 0.55, Math.min(1.6, w / 390)) } }
    }
    const box = stage.el('ad')!.offsetParent!.getBoundingClientRect(), mine = el.getBoundingClientRect(), u = stage.u
    const p = spot(box.width / u, box.height / u), left = box.left - mine.left, top = box.top - mine.top
    glass.current = { ...ABU_DHABI, x: left + (p.x - 246) * u, y: top + (p.y - 160) * u, size: 114 * u, r: scale(LENS, u) }
    return {
      ball: { x: w * 0.68, y: h * 0.52, r: Math.min(w * 0.29, h * 0.4) },
      map: { ...ABU_DHABI, x: left + p.x * u, y: top + p.y * u, r: scale(BOTH, u) },
      city: { x: left + box.width * 0.62, y: top + box.height * 0.53, r: scale(CITY, u) },
    }
  }, [stage])

  const draw = useCallback((v: View) => {
    const g = glass.current
    paint.current?.draw(v, g)
    const light = halo.current
    if (light) {
      light.style.transform = `translate(${v.x}px, ${v.y}px) scale(${Math.min(6, v.r / 100)})`
      light.style.opacity = String(Math.max(0, Math.min(1, v.curl * 1.5 - 0.5)) * Math.max(0, 1 - Math.max(0, v.r / 100 - 5) / 12))
    }
    if (g && lens.current) {
      const size = g.size * v.glass, on = v.glass > 0.02
      lens.current.style.visibility = on ? 'visible' : 'hidden'
      lens.current.style.transform = `translate(${g.x - g.size}px, ${g.y - g.size}px) scale(${v.glass})`
      lens.current.style.width = lens.current.style.height = `${g.size * 2}px`
      // Two lines from the magnifier to the piece of the map it shows, touching both circles.
      const to = project(ABU_DHABI, v), small = (size * v.r) / g.r, dx = to.x - g.x, dy = to.y - g.y, far = Math.hypot(dx, dy)
      const mid = Math.atan2(dy, dx), open = Math.acos(Math.max(-1, Math.min(1, (size - small) / far)))
      const edge = (x: number, y: number, r: number, a: number) => `${(x + r * Math.cos(a)).toFixed(1)} ${(y + r * Math.sin(a)).toFixed(1)}`
      cone.current?.setAttribute('d', on ? `M${edge(g.x, g.y, size, mid - open)} L${edge(to.x, to.y, small, mid - open)} A${small} ${small} 0 0 1 ${edge(to.x, to.y, small, mid + open)} L${edge(g.x, g.y, size, mid + open)}` : '')
    }
    for (const c of ids) {
      const el = pins.current[c], p = project(cities[c].at, v)
      if (!el) continue
      el.style.transform = `translate(${p.x}px, ${p.y}px)`
      // From far away the two cities are one dot, so only mine is named.
      el.toggleAttribute('data-on', p.front && v.curl > 0.9 && (c === 'ad' || v.r > 3000))
    }
    for (const [i, l] of labels.entries()) {
      const el = names.current[i], p = project(l, v)
      if (!el) continue
      el.style.transform = `translate(${p.x}px, ${p.y}px)`
      el.toggleAttribute('data-on', v.r > 36_000)
    }
  }, [])

  /** The cards come out of the map, city by city, and the magnifier opens over the island. */
  const unfold = useCallback(async () => {
    setPhase('map')
    void ship.current?.fly({ time: 0.7, legs: { glass: { to: 1, start: 0, end: 0.7, ease: out } } }, still())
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

  const land = useCallback(async (from: 'paper' | 'space' | 'city', quick = false) => {
    const s = ship.current
    if (!s) return unfold()
    const { ball, map } = rests()
    setPhase('fly')
    // The short way round.
    const lon = map.lon + Math.round((s.view.lon - map.lon) / 360) * 360
    const first = from === 'paper', t0 = first ? 1.5 : from === 'city' ? 0 : 0.2, t1 = first ? 4.1 : from === 'city' ? 1.5 : 2.6
    if (first) s.set({ lon: map.lon - 285, lat: 4, r: ball.r, x: ball.x, y: ball.y, curl: 0, glass: 0 })
    const down = { start: t0, end: t1, ease: both }
    const flight: Flight = {
      time: t1,
      legs: {
        ...(first && { curl: { to: 1, start: 0, end: 1.5, ease: (t) => t } }),
        lon: { to: first ? map.lon : lon, start: 0, end: first ? 3.1 : Math.min(1.7, t1), ease: first ? out : both },
        lat: { to: map.lat, start: 0, end: first ? 3.1 : Math.min(1.7, t1), ease: both },
        r: { to: map.r, ...down }, x: { to: map.x, ...down }, y: { to: map.y, ...down }, glass: { to: 0, start: 0, end: 0.25, ease: out },
      },
    }
    if (await s.fly(flight, quick || still())) await unfold()
  }, [rests, unfold])

  /** Down to one city. The cards make room, because the map is the thing to look at there. */
  const dive = useCallback(async (c: City) => {
    const s = ship.current
    if (!s) return
    const { city } = rests(), from = s.view, way = { start: 0, end: 1.7, ease: both }
    fold()
    setPhase(c)
    const { lon, lat } = close[c]
    // From one city to the other, the camera rises first, so both stay in sight on the way.
    if (from.r > city.r * 0.6 && Math.abs(from.lon - lon) > 0.3) {
      const up = { start: 0, end: 0.8, ease: both }
      if (!(await s.fly({ time: 0.8, legs: { r: { to: city.r / 5, ...up }, lon: { to: (from.lon + lon) / 2, ...up }, lat: { to: (from.lat + lat) / 2, ...up } } }, still()))) return
    }
    await s.fly({ time: 1.7, legs: { glass: { to: 0, start: 0, end: 0.35, ease: out }, lon: { to: lon, ...way, end: 1.2 }, lat: { to: lat, ...way, end: 1.2 }, r: { to: city.r, ...way }, x: { to: city.x, ...way }, y: { to: city.y, ...way } } }, still())
  }, [fold, rests])

  const leave = useCallback(async () => {
    const s = ship.current
    if (!s) return
    const { ball } = rests()
    fold()
    setPhase('space')
    pull.current.speed = 6
    const go = { start: 0, end: 1.9, ease: both }
    if (await s.fly({ time: 1.9, legs: { r: { to: ball.r, ...go }, x: { to: ball.x, ...go }, y: { to: ball.y, ...go }, lat: { to: 18, ...go }, glass: { to: 0, start: 0, end: 0.3, ease: out } } }, still()) && !still()) s.spin(() => pull.current.down ? 0 : (pull.current.speed += (6 - pull.current.speed) * 0.03))
  }, [fold, rests])

  useEffect(() => {
    let alive = true
    const el = sheet.current!
    const p = painter(el)
    paint.current = p
    const { x, y, r } = { x: el.clientWidth / 2, y: el.clientHeight / 2, r: 200 }
    const s = p ? pilot(draw, { ...ABU_DHABI, x, y, r, curl: 0, glass: 0 }) : null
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
      if (alive) void land('paper', p?.slow)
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
    paint.current?.colour({ dot: css.getPropertyValue('--ink-3'), land: css.getPropertyValue('--ink-2'), here: css.getPropertyValue('--person'), there: css.getPropertyValue('--wc') })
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
        const { ball, map, city } = rests()
        if (resting.current === 'map') s.set({ ...map, glass: 1 })
        else if (isCity(resting.current)) s.set(city)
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
      await s.fly({ time: t + 0.5, legs: { ...(far && { r: { to: ball.r, ...go }, x: { to: ball.x, ...go }, y: { to: ball.y, ...go } }), curl: { to: 0, start: t - 0.25, end: t + 0.5, ease: (k) => k }, glass: { to: 0, start: 0, end: 0.2, ease: out } } })
    }
    router.push('/', { transitionTypes: ['space'] })
  }

  const drag = {
    onPointerDown: (e: PointerEvent<HTMLElement>) => {
      if ((phase !== 'space' && !isCity(phase)) || e.button) return
      e.currentTarget.setPointerCapture(e.pointerId)
      Object.assign(pull.current, { x: e.clientX, y: e.clientY, down: true, speed: 0 })
    },
    onPointerMove: (e: PointerEvent<HTMLElement>) => {
      const p = pull.current, s = ship.current
      if (!p.down || !s) return
      const k = 57 / s.view.r, dx = e.clientX - p.x, dy = e.clientY - p.y
      Object.assign(p, { x: e.clientX, y: e.clientY })
      if (isCity(phase)) {
        // The pin never leaves the screen, so nobody gets lost at sea.
        const { clientWidth: w, clientHeight: h } = sheet.current!, at = s.view, pin = cities[phase].at, wide = at.r / 57.3 * Math.cos((pin.lat * Math.PI) / 180), tall = at.r / 57.3
        const keep = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))
        return s.set({
          lon: keep(at.lon - dx / wide, pin.lon - (w * 0.9 - at.x) / wide, pin.lon - (w * (stage.free ? 0.34 : 0.1) - at.x) / wide),
          lat: keep(at.lat + dy / tall, pin.lat - (at.y - h * 0.15) / tall, pin.lat + (h * 0.85 - at.y) / tall),
        })
      }
      s.set({ lon: s.view.lon - dx * k, lat: Math.max(-70, Math.min(70, s.view.lat + dy * k)) })
      p.speed = Math.max(-220, Math.min(220, -dx * k * 45))
    },
    onPointerUp: () => {
      const p = pull.current
      if (!p.down) return
      p.down = false
      if (still() || phase !== 'space') return
      ship.current?.spin(() => (p.speed += (6 - p.speed) * 0.03))
    },
  }

  return (
    <section ref={section} id="map" aria-label="Where I live and work" className="relative wide:min-h-[max(46rem,100svh)]" data-phase={phase}>
      <div className={`select-none overflow-hidden max-wide:relative max-wide:mt-24 max-wide:h-[64svh] max-wide:min-h-96 wide:absolute wide:inset-0 ${globe ? '' : 'hidden'}`}>
        <div ref={halo} className="halo" aria-hidden />
        <canvas ref={sheet} {...drag} aria-hidden className={cn('sheet-map absolute inset-0 size-full', phase === 'space' && 'cursor-grab touch-pan-y active:cursor-grabbing', isCity(phase) && 'cursor-grab touch-none active:cursor-grabbing')} />
        <svg className="pointer-events-none absolute inset-0 size-full" aria-hidden><path ref={cone} className="fill-[color-mix(in_oklab,var(--person)_7%,transparent)] stroke-person" strokeWidth="1.25" /></svg>
        {labels.map((l, i) => <span key={l.name} ref={(el) => void (names.current[i] = el)} aria-hidden className="place-name"><b>{l.name}</b></span>)}
        {ids.map((c) => (
          <div key={c} ref={(el) => void (pins.current[c] = el ?? undefined)} aria-hidden className="pinpoint" style={{ '--hue': hue[c] } as React.CSSProperties}>
            <i className="now" /><i />{phase === 'ad' && c === 'ad' ? <><b className="led max-wide:hidden">{ISLAND}, where I live</b><b className="wide:hidden">I live here</b></> : <b className={phase === 'map' ? 'wide:invisible' : ''}>{cities[c].name}</b>}
          </div>
        ))}
        <button ref={lens} type="button" onClick={() => void dive('ad')} tabIndex={phase === 'map' ? 0 : -1} aria-label={`Zoom in on ${ISLAND}, where I live`} className="lens group z-[3]">
          <span className="pinpoint" data-on style={{ '--hue': 'var(--person)' } as React.CSSProperties} aria-hidden><i className="now" /><i /></span>
          <span className="lens-name" aria-hidden>{ISLAND}</span>
        </button>
        {globe && phase !== 'fly' && (
          <div role="group" aria-label="Zoom" className="lift enter absolute right-4 bottom-4 z-[4] flex flex-col overflow-hidden rounded-xl bg-card wide:right-[calc(max(0px,(100%-97.5rem)/2)+var(--gutter)+20.5rem)] wide:bottom-7">
            <button type="button" aria-label="Zoom in" disabled={isCity(phase)} onClick={() => void (phase === 'space' ? land('space') : dive('ad'))} className={zoom}><Plus className="size-5" aria-hidden /></button>
            <button type="button" aria-label="Zoom out" disabled={phase === 'space'} onClick={() => void (phase === 'map' ? leave() : land('city'))} className={`${zoom} border-t`}><Minus className="size-5" aria-hidden /></button>
          </div>
        )}
        {globe && <a href="https://www.openstreetmap.org/copyright" className="absolute bottom-1 left-2 z-[4] flex min-h-6 items-center rounded-md px-1.5 text-[.75rem] text-muted-foreground underline decoration-(--edge) underline-offset-3 hover:text-foreground wide:bottom-3 wide:left-[calc(max(0px,(100%-97.5rem)/2)+var(--gutter)-.375rem)]">Map data © OpenStreetMap contributors</a>}
      </div>

      <div className="wrap pointer-events-none relative wide:min-h-[max(46rem,100svh)]">
        <div className="relative z-[3] max-wide:pt-4 wide:flex wide:min-h-[max(46rem,100svh)] wide:w-82 wide:flex-col wide:justify-center wide:pt-14">
          <nav aria-label="Breadcrumb" className="pointer-events-auto">
            <ol className="flex flex-wrap items-center gap-1 text-[.9375rem] font-[560] text-muted-foreground">
              <li><Link href="/" onClick={(e) => void home(e)} transitionTypes={['space']} className="link flex min-h-11 items-center">Home</Link></li>
              <li className="flex items-center gap-1"><ChevronRight className="size-3.5 text-faint" aria-hidden /><Link href="/experience" transitionTypes={['nav-back']} className="link flex min-h-11 items-center">{nameOf('/experience')}</Link></li>
              <li className="flex items-center gap-1"><ChevronRight className="size-3.5 text-faint" aria-hidden /><span aria-current="page" className="flex min-h-11 items-center text-foreground">Map</span></li>
            </ol>
          </nav>
          <h1 className="wdth mt-3 text-[3.25rem] leading-[.96] font-[660] tracking-[-.04em] wide:text-[4.5rem]">Abu Dhabi</h1>
          <Clock />
          <p className="mt-4 text-[1.0625rem] leading-[1.5] text-pretty text-muted-foreground">I live on {ISLAND}, and work at Opus in the city. My degree and my first four roles were in Dubai, just up the coast.</p>
          <ul className="mt-3.5 flex flex-wrap gap-x-5 gap-y-1 text-[.9375rem] font-[600]">{ids.map((c) => <li key={c} className="flex items-center gap-2"><i className="size-3 rounded-full" style={{ background: hue[c] }} aria-hidden />Emirate of {cities[c].name}</li>)}</ul>
          {globe && (
            <div className="pointer-events-auto mt-5 flex min-h-25 flex-wrap content-start gap-2.5">
              {phase === 'fly' && <Button key="skip" variant="card" className="enter rounded-full" onClick={() => void land('space', true)}><SkipForward />Skip the flight</Button>}
              {phase === 'map' && <><Button key="ad" className="enter rounded-full" onClick={() => void dive('ad')}><ZoomIn />My island</Button><Button key="dxb" variant="card" className="enter rounded-full" onClick={() => void dive('dxb')}><ZoomIn />Dubai</Button><Button key="out" variant="card" className="enter rounded-full" onClick={() => void leave()}><Orbit />See it from space</Button></>}
              {isCity(phase) && <><Button key="both" className="enter rounded-full" onClick={() => void land('city')}><ZoomOut />Both emirates</Button><Button key="other" variant="card" className="enter rounded-full" onClick={() => void dive(phase === 'ad' ? 'dxb' : 'ad')}><MapPin />{phase === 'ad' ? 'Dubai' : 'My island'}</Button><p className="enter flex h-11 items-center text-[.875rem] text-muted-foreground">Drag to move the map</p></>}
              {phase === 'space' && <><Button key="in" className="enter rounded-full" onClick={() => void land('space')}><MapPin />Fly to Abu Dhabi</Button><p className="enter flex h-11 items-center text-[.875rem] text-muted-foreground">Drag to turn it</p></>}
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
