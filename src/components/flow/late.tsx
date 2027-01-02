'use client'
import dynamic from 'next/dynamic'
import { useEffect, useRef, useState, type ComponentType } from 'react'

/** As tall as the canvas to come, with its line of text. */
const Waiting = () => <div className="lift h-[calc(21rem+3.75rem)] rounded-[1.125rem] bg-card" />
const late = (pick: (m: typeof import('./demos')) => ComponentType) => dynamic(() => import('./demos').then(pick), { ssr: false, loading: Waiting })
const demos = {
  magnet: late((m) => m.MagnetDemo), rope: late((m) => m.RopeDemo), around: late((m) => m.AroundDemo), groups: late((m) => m.GroupsDemo),
  doubt: late((m) => m.DoubtDemo), together: late((m) => m.TogetherDemo), flight: late((m) => m.FlightDemo),
}

/** Starts a demo when the reader is about to reach it. */
export function Demo({ of }: { of: keyof typeof demos }) {
  const box = useRef<HTMLDivElement>(null), [near, setNear] = useState(false), It = demos[of]
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => e!.isIntersecting && setNear(true), { rootMargin: '700px 0px' })
    io.observe(box.current!)
    return () => io.disconnect()
  }, [])
  return <div ref={box} className="mb-1 min-h-[24.75rem]">{near ? <It /> : <Waiting />}</div>
}
