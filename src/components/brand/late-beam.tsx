'use client'
import type { ComponentProps } from 'react'
import dynamic from 'next/dynamic'
import { useStirred } from '@/lib/use-stirred'

const Light = dynamic(() => import('./beam'), { ssr: false })

/** The light round an edge, once somebody is here to see it. */
export const Beam = (props: ComponentProps<typeof Light>) => (useStirred() ? <Light {...props} /> : null)
