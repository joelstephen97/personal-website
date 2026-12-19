'use client'
import { useEffect, useState } from 'react'
import { Check, Copy as Icon } from 'lucide-react'

export function Copy({ text }: { text: string }) {
  const [done, setDone] = useState(false)
  useEffect(() => {
    if (!done) return
    const id = setTimeout(() => setDone(false), 1800)
    return () => clearTimeout(id)
  }, [done])
  return (
    <button type="button" onClick={() => void navigator.clipboard.writeText(text).then(() => setDone(true), () => {})} className="flex h-11 items-center gap-1.5 px-4 font-[600] text-foreground transition-[scale] active:scale-95">
      {done ? <Check className="swap size-4 text-(--ss)" aria-hidden /> : <Icon className="size-4" aria-hidden />}
      <span aria-live="polite">{done ? 'Copied' : 'Copy'}</span>
    </button>
  )
}
