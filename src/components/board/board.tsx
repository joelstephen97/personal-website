'use client'
import { useCallback, useEffect, useRef, useState, type FormEvent, type KeyboardEvent, type ReactNode } from 'react'
import { ChevronRight, Maximize, Minus, Plus, Redo2, Search, Shuffle, Sparkles, Undo2, Wand, X } from 'lucide-react'
import { Board, type Run, type Stats, type Tricks } from '@/lib/board/board'
import { build, stepName, type Flow } from '@/lib/board/flow'
import { connect } from '@/lib/board/live'
import { still } from '@/lib/canvas/loop'
import { cn } from '@/lib/cn'
import { count } from '@/lib/count'
import { useTheme } from '@/lib/theme'
import { wait } from '@/lib/wait'
import { Button } from '@/components/ui/button'

const whole = (n: number) => n.toLocaleString('en')
const ms = (n: number) => `${n < 10 ? n.toFixed(1) : Math.round(n)} ms`
const switches: { id: keyof Tricks; name: string; text: string }[] = [
  { id: 'cull', name: 'Skip what is off screen', text: 'Off: every step is drawn, seen or not.' },
  { id: 'detail', name: 'Simplify from far away', text: 'Off: words and curves at every size.' },
  { id: 'together', name: 'Draw alike things together', text: 'Off: one drawing call for each shape.' },
  { id: 'background', name: 'Lay out in the background', text: 'Off: tidying holds up the page.' },
]

/** Asks the worker for a layout, or works it out here when that is what someone wants to feel. */
async function plan(base: number, background: boolean): Promise<{ flow: Flow; ms: number; here: boolean }> {
  if (background) try {
    const w = new Worker(new URL('../../lib/board/layout.worker.ts', import.meta.url), { type: 'module' })
    return await new Promise((done, no) => {
      w.onmessage = (e) => { done({ ...e.data, here: false }); w.terminate() }
      w.onerror = () => { no(new Error('No worker')); w.terminate() }
      w.postMessage({ id: 0, base })
    })
  } catch {
    // Some browsers refuse workers. The page can do it, a little less smoothly.
  }
  const from = performance.now(), flow = build(base)
  return { flow, ms: performance.now() - from, here: true }
}

export default function BigCanvas() {
  const canvas = useRef<HTMLCanvasElement>(null), map = useRef<HTMLCanvasElement>(null)
  const numbers = useRef<HTMLDListElement>(null)
  const [board, setBoard] = useState<Board | null>(null)
  const [, redraw] = useState(0)
  const [narrow] = useState(() => matchMedia('(width < 48rem)').matches)
  const [size, setSize] = useState(narrow ? 2_000 : 10_000)
  const [tricks, setTricks] = useState<Tricks>({ cull: true, detail: true, together: true, background: true })
  const [runs, setRuns] = useState<Run[]>([])
  const [testing, setTesting] = useState(false)
  const [said, setSaid] = useState('')
  const [helping, setHelping] = useState(false)
  const theme = useTheme()
  const used = useRef(false)
  // A swipe over the canvas scrolls the page, until a tap says that the canvas is what someone wants to move.
  const [held, setHeld] = useState(false)
  useEffect(() => {
    if (!held) return
    const io = new IntersectionObserver(([e]) => e && !e.isIntersecting && canvas.current?.blur())
    io.observe(canvas.current!)
    return () => io.disconnect()
  }, [held])
  const use = () => {
    if (used.current) return
    used.current = true
    count('canvas')
  }

  useEffect(() => {
    let alive = true, made: Board | null = null, leave = () => {}
    void plan(narrow ? 2_000 : 10_000, true).then(({ flow }) => {
      if (!alive) return
      made = new Board(canvas.current!, map.current!, flow)
      made.onChange = () => redraw((n) => n + 1)
      made.onStats = (s) => write(numbers.current, s, made!.flow.n)
      leave = connect(made)
      made.open()
      setBoard(made)
    })
    return () => {
      alive = false
      leave()
      made?.stop()
    }
  }, [narrow])
  // The class on the page changes first, and the colours follow from it.
  useEffect(() => {
    const id = requestAnimationFrame(() => board?.colours())
    return () => cancelAnimationFrame(id)
  }, [theme, board])

  const resize = async (n: number) => {
    if (!board || n === size) return
    use()
    setSize(n)
    const { flow } = await plan(n, true)
    board.load(flow)
    setRuns([])
  }
  const flip = (id: keyof Tricks) => {
    if (!board) return
    use()
    const next = { ...tricks, [id]: !tricks[id] }
    board.tricks = next
    setTricks(next)
    board.wake()
  }
  const tidy = async () => {
    if (!board) return
    use()
    const r = await plan(size, tricks.background)
    setSaid(`Layout for ${whole(size)} steps: ${ms(r.ms)}, ${r.here ? 'on the page, which stood still meanwhile' : 'in the background'}.`)
    board.tidy()
  }
  const test = async () => {
    if (!board || testing) return
    use()
    setTesting(true)
    const r = await board.measure()
    setRuns((all) => [r, ...all].slice(0, 4))
    setTesting(false)
  }

  /** A cursor that isn't anybody: it adds three steps, the way someone working next to you would. */
  const help = async () => {
    if (!board || helping) return
    use()
    const from = [...board.selected][0] ?? board.nearest(board.middle())
    if (from < 0) return setSaid('Move closer to some steps first.')
    setHelping(true)
    const spots = board.free(from, 3), names = ['Check the result', 'Tell the team', 'Write it down']
    board.show(from, 500)
    await wait(still() ? 0 : 560)
    const start = board.middle(), p = { name: 'Helper', hue: getComputedStyle(canvas.current!).getPropertyValue('--ai').trim(), x: start.x + 260, y: start.y + 180, to: spots[0]!, on: true }
    board.people.set(-1, p)
    for (const s of spots) {
      p.to = { x: s.x + 30, y: s.y + 10 }
      board.wake()
      await wait(still() ? 0 : 420)
    }
    const first = board.add(from, spots.map((s, k) => ({ ...s, name: names[k]! })))
    if (first === null) setSaid('There is no room for more steps.')
    else {
      board.choose([first, first + 1, first + 2])
      setSaid(`The helper added three steps after "${board.name(from)}". Undo takes them back.`)
    }
    await wait(1100)
    board.people.delete(-1)
    board.wake()
    setHelping(false)
  }

  const undo = () => { board?.history.undo(); redraw((n) => n + 1) }
  const redo = () => { board?.history.redo(); redraw((n) => n + 1) }
  const pick = useCallback((i: number) => {
    board?.choose([i])
    board?.show(i, 350)
  }, [board])
  /** With a step chosen, the arrows follow the lines and the columns. With none, they move the view. */
  const go = (b: Board, dx: number, dy: number) => {
    const [i] = b.selected
    if (i === undefined) return b.by(-dx * 120, -dy * 120)
    if (dx) {
      const to = (dx > 0 ? b.next(i) : b.before(i))[0]
      if (to !== undefined) pick(to)
      return
    }
    const { x, y, n } = b.flow
    let best = -1, far = 400
    for (let j = 0; j < n; j++) {
      const d = (y[j]! - y[i]!) * dy
      if (j !== i && d > 4 && Math.abs(x[j]! - x[i]!) < 60 && d < far) [best, far] = [j, d]
    }
    if (best >= 0) pick(best)
  }
  const key = (e: KeyboardEvent) => {
    if (!board) return
    const k = e.key, cmd = e.ctrlKey || e.metaKey
    const way = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[k]
    if (cmd && k.toLowerCase() === 'z') (e.shiftKey ? redo : undo)()
    else if (cmd && k.toLowerCase() === 'y') redo()
    else if (cmd) return
    else if (way && e.altKey) board.nudge(way[0]! * 14, way[1]! * 14)
    else if (way) go(board, way[0]!, way[1]!)
    else if (k === 'Enter') { const i = board.nearest(board.middle()); if (i >= 0) pick(i) }
    else if (k === 'Escape') { if (board.selected.size) board.choose([]); else canvas.current?.blur() }
    else if (k === '+' || k === '=') board.step(1.5)
    else if (k === '-') board.step(1 / 1.5)
    else if (k === '0') board.fit()
    else return
    e.preventDefault()
    use()
  }

  const chosen = board ? [...board.selected] : [], one = chosen.length === 1 ? chosen[0]! : null
  const can = board?.history.can ?? { undo: false, redo: false }
  const sizes = narrow ? [1_000, 2_000, 10_000] : [1_000, 5_000, 10_000]

  return (
    <div>
      <div className="lift relative h-[58svh] min-h-[24rem] md:h-[70svh] overflow-hidden rounded-[1.375rem] bg-background wide:h-[min(48rem,calc(100svh-9rem))]">
        <canvas
          ref={canvas} tabIndex={0} role="application" onKeyDown={key} onPointerDown={use} onFocus={() => setHeld(true)} onBlur={() => setHeld(false)}
          aria-label={`A canvas with ${whole(size)} connected steps. Press Enter to choose the step in the middle, then use the arrow keys to follow the lines. Alt and an arrow key move it. Plus and minus zoom, 0 shows everything.`}
          className={cn('block size-full cursor-grab outline-none focus-visible:shadow-[inset_0_0_0_2.5px_var(--ai)]', held ? 'touch-none' : 'touch-pan-y')}
        />
        {!board && <p className="pointer-events-none absolute inset-0 grid place-items-center text-muted-foreground">Placing {whole(size)} steps</p>}
        <div className="pointer-events-none absolute inset-x-3 top-3 flex flex-wrap items-start justify-between gap-2 *:pointer-events-auto">
          {board && <Find board={board} pick={pick} say={setSaid} />}
          <div className="flex gap-1 rounded-2xl bg-card p-1 shadow-(--lift-1)">
            <Tool name="Undo" onClick={undo} disabled={!can.undo}><Undo2 /></Tool>
            <Tool name="Redo" onClick={redo} disabled={!can.redo}><Redo2 /></Tool>
            <Tool name="Zoom out" onClick={() => board?.step(1 / 1.6)}><Minus /></Tool>
            <Tool name="Zoom in" onClick={() => board?.step(1.6)}><Plus /></Tool>
            <Tool name="Show everything" onClick={() => board?.fit()}><Maximize /></Tool>
          </div>
        </div>
        {board && !chosen.length && (held
          ? <Button variant="card" onClick={() => canvas.current?.blur()} className="absolute bottom-3 left-3 hidden pointer-coarse:flex">Done</Button>
          : <p className="pointer-events-none absolute bottom-3 left-3 hidden h-11 items-center rounded-xl bg-card px-4 text-[.9375rem] font-[600] shadow-(--lift-1) pointer-coarse:flex">Tap to explore</p>)}
        {board && one !== null && <Step key={one} small={narrow} board={board} i={one} pick={pick} />}
        {board && chosen.length > 1 && <p className="swap absolute bottom-3 left-3 rounded-2xl bg-card px-4 py-3 text-[.9375rem] font-[600] shadow-(--lift-1)">{whole(chosen.length)} steps chosen. Drag one to move them all.</p>}
        <canvas ref={map} aria-hidden className={cn('absolute right-3 bottom-3 h-24 w-44 max-sm:h-18 max-sm:w-32 cursor-pointer touch-none rounded-2xl bg-card p-0 shadow-(--lift-1) wide:h-30 wide:w-56', one !== null && 'max-md:hidden')} />
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <div role="group" aria-label="Number of steps" className="flex gap-1 rounded-2xl bg-card p-1 shadow-(--lift-1)">
          {sizes.map((n) => <button key={n} type="button" aria-pressed={size === n} onClick={() => void resize(n)} className={cn('h-9 rounded-xl px-3.5 text-[.9375rem] font-[600] transition-colors max-wide:h-11', size === n ? 'bg-foreground text-background' : 'text-muted-foreground hover:text-foreground')}>{whole(n)}</button>)}
        </div>
        <Button variant="card" onClick={() => void help()} disabled={!board || helping}><Wand />Ask the helper</Button>
        <Button variant="card" onClick={() => { use(); board?.shuffle(); setSaid('Every step has moved. Now tidy up.') }} disabled={!board}><Shuffle />Shuffle</Button>
        <Button variant="card" onClick={() => void tidy()} disabled={!board}><Sparkles />Tidy up</Button>
        <p aria-live="polite" className="min-h-6 text-[.9375rem] text-muted-foreground">{said}</p>
      </div>

      <div className="mt-5 grid items-start gap-5 wide:grid-cols-[minmax(0,1fr)_27rem]">
        <fieldset className="rounded-[1.375rem] bg-card p-5 shadow-(--lift-1)">
          <legend className="sr-only">What keeps it fast</legend>
          <p className="text-[1.1875rem] font-[660] tracking-[-.018em]" aria-hidden>What keeps it fast</p>
          <div className="mt-2 grid gap-x-6 sm:grid-cols-2">
            {switches.map((s) => (
              <label key={s.id} className="flex min-h-11 cursor-pointer items-start gap-3 py-2.5">
                <input type="checkbox" role="switch" checked={tricks[s.id]} onChange={() => flip(s.id)} className="peer sr-only" />
                <span aria-hidden className="mt-0.5 h-6 w-10 shrink-0 rounded-full bg-(--edge) p-0.5 transition-colors peer-checked:bg-ai peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ring peer-checked:*:translate-x-4"><i className="block size-5 rounded-full bg-white transition-transform duration-300 ease-(--spring)" /></span>
                <span><span className="block text-[1rem] leading-[1.4] font-[600]">{s.name}</span><span className="block text-[.9375rem] leading-[1.4] text-muted-foreground">{s.text}</span></span>
              </label>
            ))}
          </div>
        </fieldset>
        <div className="rounded-[1.375rem] bg-card p-5 shadow-(--lift-1)">
          <dl ref={numbers} className="grid grid-cols-3 gap-3 [&_dd]:text-[1.375rem] [&_dd]:leading-8 [&_dd]:font-[660] [&_dd]:tabular-nums [&_dt]:text-[.875rem] [&_dt]:leading-[1.3] [&_dt]:text-muted-foreground">
            <div className="flex flex-col-reverse justify-end"><dt>steps drawn</dt><dd>0</dd></div>
            <div className="flex flex-col-reverse justify-end"><dt>to draw a frame</dt><dd>0 ms</dd></div>
            <div className="flex flex-col-reverse justify-end"><dt>slowest lately</dt><dd>0 ms</dd></div>
          </dl>
          <Button onClick={() => void test()} disabled={!board || testing} className="mt-4 w-full">{testing ? 'Flying the route' : 'Test it on this device'}</Button>
          <ul aria-live="polite" className="mt-3 grid gap-2 text-[.9375rem] leading-[1.4]">
            {runs.map((r, k) => <li key={runs.length - k} className={cn(k && 'text-muted-foreground')}><b className="font-[640]">{r.fps} frames a second</b>, {ms(r.draw)} to draw one, {ms(r.slow)} the longest wait. {off(r.tricks)}</li>)}
          </ul>
        </div>
      </div>
    </div>
  )
}

const off = (t: Tricks) => {
  const names = switches.filter((s) => s.id !== 'background' && !t[s.id]).map((s) => s.name.toLowerCase())
  return names.length ? `Without: ${names.join(', ')}.` : 'Everything on.'
}
/** These change several times a second, so they go straight to the page. */
function write(el: HTMLElement | null, s: Stats, n: number) {
  if (!el) return
  const [a, b, c] = el.querySelectorAll('dd')
  a!.textContent = whole(Math.min(n, s.drawn))
  b!.textContent = ms(s.draw)
  c!.textContent = ms(s.slow)
}

const Tool = ({ name, children, ...rest }: { name: string; onClick: () => void; disabled?: boolean; children: ReactNode }) => <Button variant="ghost" size="icon" aria-label={name} title={name} className="size-10 max-wide:size-11" {...rest}>{children}</Button>

function Find({ board, pick, say }: { board: Board; pick: (i: number) => void; say: (t: string) => void }) {
  const [text, setText] = useState('')
  const last = useRef(-1)
  const find = (e: FormEvent) => {
    e.preventDefault()
    const t = text.trim().toLowerCase(), { n } = board.flow
    if (!t) return
    const has = (i: number) => `${board.name(i)} ${board.place(i)}`.toLowerCase().includes(t)
    let all = 0, to = -1
    for (let i = 0; i < n; i++) if (has(i)) all++
    for (let k = 1; k <= n && all; k++) if (has((last.current + k) % n)) { to = (last.current + k) % n; break }
    if (to < 0) return say(`No step is called "${text.trim()}". Try "${stepName(3)}".`)
    last.current = to
    pick(to)
    say(`${whole(all)} ${all === 1 ? 'step matches' : 'steps match. Press Enter again for the next one'}.`)
  }
  return (
    <form onSubmit={find} role="search" className="flex h-12 w-52 items-center gap-2 rounded-2xl bg-card pr-1 pl-3.5 shadow-(--lift-1) focus-within:outline-2 focus-within:outline-ring max-sm:w-full">
      <Search className="size-4 shrink-0 text-muted-foreground" aria-hidden />
      <input value={text} onChange={(e) => setText(e.target.value)} aria-label="Find a step" placeholder="Find a step" enterKeyHint="search" maxLength={40} className="min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground wide:text-[.9375rem]" />
      {text && <button type="button" aria-label="Clear" onClick={() => setText('')} className="grid size-9 place-items-center rounded-xl text-muted-foreground hover:text-foreground"><X className="size-4" aria-hidden /></button>}
    </form>
  )
}

/** The chosen step, as ordinary HTML: it can be read, renamed, and followed to the steps after it. A phone has no room for that last part. */
function Step({ board, i, pick, small }: { board: Board; i: number; small: boolean; pick: (i: number) => void }) {
  const [text, setText] = useState(board.name(i))
  const save = () => {
    const t = text.trim()
    if (t) board.rename(i, t)
    else setText(board.name(i))
  }
  const next = board.next(i).slice(0, 4)
  return (
    <section aria-label="The chosen step" className="swap absolute bottom-3 left-3 w-[min(19rem,calc(100%-1.5rem))] rounded-[1.25rem] bg-card p-4 shadow-(--lift-2)">
      <p className="text-[.875rem] text-muted-foreground">{board.place(i)}</p>
      <input value={text} aria-label="Name of this step" maxLength={40} onChange={(e) => setText(e.target.value)} onBlur={save} onKeyDown={(e) => e.key === 'Enter' && save()} className="-mx-2 mt-0.5 h-10 w-[calc(100%+1rem)] rounded-lg bg-transparent px-2 text-[1.125rem] font-[650] outline-none hover:bg-well focus:bg-well" />
      {!small && next.length > 0 && (
        <>
          <p className="mt-2 text-[.875rem] text-muted-foreground">Leads to</p>
          <ul>{next.map((n) => <li key={n}><button type="button" onClick={() => pick(n)} className="group flex min-h-9 w-full items-center justify-between text-left text-[.9375rem] font-[560] max-wide:min-h-11"><span className="link">{board.name(n)}</span><ChevronRight className="size-4 text-faint transition-transform group-hover:translate-x-0.5" aria-hidden /></button></li>)}</ul>
        </>
      )}
    </section>
  )
}
