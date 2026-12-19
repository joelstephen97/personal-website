'use client'
import { usePathname } from 'next/navigation'
import { useEffect, useState, useSyncExternalStore } from 'react'
import { Button } from '@/components/ui/button'

const id = process.env.NEXT_PUBLIC_GA_ID
const KEY = 'cookies'
type Choice = 'yes' | 'no' | null
type Win = { dataLayer?: unknown[]; gtag?: (...a: unknown[]) => void } & Record<`ga-disable-${string}`, boolean>
const win = () => window as unknown as Win

const listeners = new Set<() => void>()
let here: Choice | undefined
function read(): Choice {
  if (here !== undefined) return here
  try {
    const v = localStorage.getItem(KEY)
    here = v === 'yes' || v === 'no' ? v : null
  } catch {
    here = null
  }
  return here
}
function choose(v: Choice) {
  here = v
  try {
    if (v) localStorage.setItem(KEY, v)
    else localStorage.removeItem(KEY)
  } catch {
    // Private windows may refuse. The choice still holds for this visit.
  }
  if (v !== 'yes') forget()
  listeners.forEach((f) => f())
}
const useChoice = () => useSyncExternalStore<Choice | 'unknown'>((f) => {
  listeners.add(f)
  return () => void listeners.delete(f)
}, read, () => 'unknown')

function load() {
  const w = win()
  if (!id) return
  w[`ga-disable-${id}`] = false
  if (w.gtag) return
  const layer: unknown[] = (w.dataLayer = [])
  // Google reads the `arguments` object itself, so this can't take a list.
  const gtag = (w.gtag = function () {
    layer.push(arguments)
  } as (...a: unknown[]) => void)
  gtag('consent', 'default', { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' })
  gtag('js', new Date())
  gtag('config', id, { allow_google_signals: false })
  const s = document.createElement('script')
  s.async = true
  s.src = `https://www.googletagmanager.com/gtag/js?id=${id}`
  document.head.append(s)
}

/** Stops Google, and removes what it left behind. */
function forget() {
  if (!id) return
  win()[`ga-disable-${id}`] = true
  for (const c of document.cookie.split('; ')) {
    const name = c.split('=')[0]!
    if (name.startsWith('_ga')) for (const at of ['', `; domain=${location.hostname}`]) document.cookie = `${name}=; max-age=0; path=/${at}`
  }
}

/** Google Analytics, only after a yes. Until then nothing from Google is on the page. */
export function Google() {
  const choice = useChoice()
  useEffect(() => {
    if (choice === 'yes') load()
  }, [choice])
  // It waits until the visitor has moved on from the opening, so it never sits on top of the questions there.
  const path = usePathname()
  const [past, setPast] = useState(false)
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => !e!.isIntersecting && e!.boundingClientRect.bottom < innerHeight && setPast(true), { rootMargin: '0px 0px -50% 0px' })
    const opening = document.getElementById('top') ?? document.querySelector('h1')
    if (opening) io.observe(opening)
    return () => io.disconnect()
  }, [path])
  if (!id || choice !== null || !past) return null
  return (
    <aside aria-label="Cookies" className="ask-first enter fixed inset-x-3 bottom-20 z-[55] mx-auto max-w-md rounded-[1.25rem] bg-card p-4 text-[.875rem] leading-[1.3rem] shadow-(--lift-2) wide:inset-x-auto wide:right-4 wide:bottom-4 wide:w-80">
      <p>May Google Analytics use cookies to show Joel how this site is used? Everything works either way.</p>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <Button variant="card" onClick={() => choose('no')}>No thanks</Button>
        <Button variant="card" onClick={() => choose('yes')}>Allow</Button>
      </div>
    </aside>
  )
}

export function CookieChoice() {
  const choice = useChoice()
  if (!id || choice === 'unknown' || choice === null) return null
  return <button type="button" onClick={() => choose(null)} className="link mt-8 min-h-11 text-[.84375rem] text-muted-foreground">Change my cookie choice</button>
}
