'use client'
import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type KeyboardEvent as Press } from 'react'
import { ConnectionMode, ReactFlow, ReactFlowProvider, useReactFlow, useReactFlowStoreApi } from '@xyflow/react'
import '@xyflow/react/base.css'
import './film.css'
import { Pause, Play } from 'lucide-react'
import { still } from '@/lib/canvas/loop'
import { cn } from '@/lib/cn'
import { PHONE, useMedia } from '@/lib/media'
import { chapterAt, chapters, cuts, LENGTH } from '@/lib/film/film'
import { cast, Director } from '@/lib/film/director'
import { ariaLabelConfig } from '@/components/flow/keys'
import { Directed, edgeTypes, Helper, nodeTypes, Paper } from './cast'

/** Each cut has its own nodes, so turning a tablet starts the film again. */
export default function Film() {
  const tall = useMedia(PHONE)
  return <ReactFlowProvider key={String(tall)}><Screen tall={tall} /></ReactFlowProvider>
}

function Screen({ tall }: { tall: boolean }) {
  const [film] = useState(() => new Director(tall ? cuts.tall : cuts.wide))
  const [start] = useState(() => cast(film.cut))
  const flow = useReactFlow(), store = useReactFlowStoreApi()
  const box = useRef<HTMLDivElement>(null)
  const { playing, yours, chapter } = useSyncExternalStore(film.subscribe, film.read, film.read)
  /** Until somebody presses the picture, the wheel and a finger still scroll the page. */
  const [inside, setInside] = useState(false)
  const touch = useMedia('(pointer: coarse)')

  useEffect(() => film.mount(box.current!, flow, store), [film, flow, store])
  /** The lines are for the eye. Read aloud, they would be 125 pictures without a name. React Flow has no prop for the layer they are in. */
  useEffect(() => box.current!.querySelector('.react-flow__edges')?.setAttribute('aria-hidden', 'true'), [])

  /** It starts when it is on screen and waits when it isn't. Not for someone who asked for less motion. */
  const asked = useRef(false)
  useEffect(() => {
    if (still()) return film.seek(5.4)
    let mine = true
    const io = new IntersectionObserver(([e]) => {
      if (e!.isIntersecting && mine && !film.read().yours && !asked.current) film.play()
      else if (!e!.isIntersecting && film.read().playing) film.pause()
      mine = !asked.current
    }, { threshold: 0.45 })
    io.observe(box.current!)
    return () => io.disconnect()
  }, [film])

  useEffect(() => {
    if (!inside) return
    const leave = (e: Event) => (e instanceof KeyboardEvent ? e.key === 'Escape' : !box.current?.contains(e.target as globalThis.Node)) && setInside(false)
    addEventListener('pointerdown', leave)
    addEventListener('keydown', leave)
    return () => {
      removeEventListener('pointerdown', leave)
      removeEventListener('keydown', leave)
    }
  }, [inside])

  const toggle = () => {
    asked.current = playing
    if (playing) film.pause()
    else film.play()
  }
  const free = !touch || inside

  return (
    <Directed value={film}>
      <div className="lift overflow-hidden rounded-[1.375rem] bg-card">
        <div ref={box} data-inside={inside ? '' : undefined} className={cn('film relative h-[72svh] min-h-[24rem] bg-background md:h-[62svh] wide:h-[min(46rem,calc(100svh-15rem))]', inside && 'ring-2 ring-inset ring-ring')} onClick={() => setInside(true)}>
          <Paper />
          <ReactFlow
            id="film-flow"
            defaultNodes={start.nodes} defaultEdges={start.edges} nodeTypes={nodeTypes} edgeTypes={edgeTypes}
            minZoom={0.002} maxZoom={4} connectionMode={ConnectionMode.Loose} zIndexMode="manual" elevateNodesOnSelect={false}
            nodesDraggable={free} panOnDrag={free} zoomOnScroll={inside} zoomOnPinch={inside} zoomOnDoubleClick={false} preventScrolling={inside} nodesConnectable={false} deleteKeyCode={null} selectionKeyCode={null}
            autoPanOnNodeFocus={false} ariaLabelConfig={ariaLabelConfig}
            onKeyDownCapture={(e) => /^(Arrow|Enter$| $)/.test(e.key) && (e.target as Element).matches('.react-flow__node') && film.take()}
            onNodeDragStart={() => film.take()} onMoveStart={(e) => e && film.take()}
            aria-label="The film. Each card is a node that can be moved."
          >
            <Helper />
          </ReactFlow>
        </div>
        <div className="grid h-40 content-between gap-x-5 px-4 pt-3 pb-3 md:h-24 md:grid-cols-[auto_minmax(0,1fr)] md:content-center md:items-center wide:px-5">
          <div className="flex items-center gap-3">
            <button type="button" onClick={toggle} className="grid size-12 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground" aria-label={playing ? 'Pause the film' : 'Play the film'}>{playing ? <Pause className="size-5" fill="currentColor" strokeWidth={0} aria-hidden /> : <Play className="ml-0.5 size-5" fill="currentColor" strokeWidth={0} aria-hidden />}</button>
            <p className="min-w-0 md:w-80 wide:w-96"><b className="block font-[660]">{yours ? "It's yours now" : chapters[chapter]!.name}</b><span className="block text-[.9375rem] leading-[1.4] text-muted-foreground">{yours ? 'Press play, and everything goes back to its place.' : chapters[chapter]!.text}</span></p>
          </div>
          <Time film={film} />
        </div>
      </div>
    </Directed>
  )
}

/** Moves by itself without React. Dragging it plays the film by hand, in either direction. */
function Time({ film }: { film: Director }) {
  const ref = useCallback((el: HTMLInputElement | null) => (el ? film.clock((t) => {
    el.value = String(t)
    el.ariaValueText = `${Math.round(t)} of ${LENGTH} seconds, ${chapters[chapterAt(t)]!.name}`
    el.style.setProperty('--at', String((t / LENGTH) * 100))
  }) : undefined), [film])
  /** The arrows move half a second. With shift, they go from chapter to chapter. */
  const key = (e: Press) => {
    const way = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]
    if (!way) return
    e.preventDefault()
    film.pause()
    const at = chapterAt(film.t) + way
    film.seek(e.shiftKey ? (chapters[Math.max(0, at)]?.at ?? LENGTH) : Math.min(LENGTH, Math.max(0, film.t + way / 2)))
  }
  return <input ref={ref} type="range" min={0} max={LENGTH} step={0.01} defaultValue={0} className="film-time" aria-label="Time in the film" onPointerDown={() => film.pause()} onKeyDown={key} onChange={(e) => film.seek(Number(e.target.value))} />
}
