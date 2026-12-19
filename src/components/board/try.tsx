'use client'
import dynamic from 'next/dynamic'

/** The same height as the canvas to come, so nothing jumps when it arrives. */
const Waiting = () => <div className="lift h-[58svh] min-h-[24rem] md:h-[70svh] rounded-[1.375rem] wide:h-[min(48rem,calc(100svh-9rem))]" />
const BigCanvas = dynamic(() => import('./board'), { ssr: false, loading: Waiting })

export const Try = () => <section id="board" aria-label="Try the canvas" className="mt-7 min-h-[calc(58svh+30rem)] md:min-h-[calc(70svh+30rem)] scroll-mt-20 wide:min-h-[calc(min(48rem,100svh-9rem)+19rem)]"><BigCanvas /></section>
