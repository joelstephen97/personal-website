'use client'
import dynamic from 'next/dynamic'

/** The same height as the film to come, so nothing jumps when it arrives. */
const Waiting = () => <div className="lift h-[calc(72svh+10rem)] min-h-[34rem] rounded-[1.375rem] bg-card md:h-[calc(62svh+6rem)] md:min-h-[30rem] wide:h-[calc(min(46rem,100svh-15rem)+6rem)]" />
export const LateFilm = dynamic(() => import('./film'), { ssr: false, loading: Waiting })
