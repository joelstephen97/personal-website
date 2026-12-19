'use client'
import { BorderBeam } from 'border-beam'
import { useTheme } from '@/lib/theme'

const colour = { 'var(--pd)': 'candy', 'var(--wc)': 'ice', 'var(--sf)': 'gold', 'var(--ss)': 'forest', 'var(--person)': 'sunset' } as const

/** A light that runs round the edge of whatever it sits in. Loaded only when something first needs it. */
export default function Beam({ hue, radius = 1.125 }: { hue?: string; radius?: number }) {
  const theme = useTheme()
  const px = radius * parseFloat(getComputedStyle(document.documentElement).fontSize)
  return (
    <span className="beam" aria-hidden>
      <BorderBeam size="md" colorVariant={colour[hue as keyof typeof colour] ?? 'ocean'} theme={theme} borderRadius={px} staticColors={!!hue} saturation={1.5} hueRange={10} duration={2.4} strength={0.95}>
        <span className="block h-full" style={{ borderRadius: px }} />
      </BorderBeam>
    </span>
  )
}
