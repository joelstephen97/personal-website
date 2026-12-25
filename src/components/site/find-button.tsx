'use client'
import { useEffect, useState } from 'react'
import dynamic from 'next/dynamic'
import { Search } from 'lucide-react'
import { cn } from '@/lib/cn'

const load = () => import('./find').then((m) => m.Find)
const Find = dynamic(load, { ssr: false })

/** Opens quick search. The search itself and everything it knows are only fetched when somebody reaches for it. */
export function FindButton({ className }: { className?: string }) {
  const [open, setOpen] = useState(false)
  const [asked, setAsked] = useState(false)
  const show = (to: boolean) => {
    if (to) setAsked(true)
    setOpen(to)
  }
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const typing = e.target instanceof Element && e.target.closest('input, textarea, select, [contenteditable]')
      const k = e.key.toLowerCase() === 'k' && (e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey
      if (!k && !(e.key === '/' && !typing && !e.ctrlKey && !e.metaKey && !e.altKey)) return
      e.preventDefault()
      setAsked(true)
      setOpen((v) => (k ? !v : true))
    }
    addEventListener('keydown', key)
    return () => removeEventListener('keydown', key)
  }, [])
  return (
    <>
      <button type="button" onClick={() => show(true)} onPointerEnter={() => void load()} onFocus={() => void load()} aria-haspopup="dialog" aria-keyshortcuts="Control+K Meta+K" className={cn('flex h-11 min-w-11 items-center justify-center gap-2 rounded-full px-3 text-base font-semibold text-muted-foreground transition-colors hover:bg-card hover:text-foreground', className)}>
        <Search className="size-4.5" aria-hidden /><span className="max-wide:sr-only">Search</span>
      </button>
      {asked && <Find open={open} onOpenChange={show} />}
    </>
  )
}
