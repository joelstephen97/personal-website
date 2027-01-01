'use client'
import { useId, useRef, useState, type FormEvent } from 'react'
import { usePathname } from 'next/navigation'
import { Check } from 'lucide-react'
import { Popover } from 'radix-ui'
import { sections } from '@/content/site'
import { cn } from '@/lib/cn'
import { count } from '@/lib/count'
import { called, colour } from '@/lib/live/person'
import { advice, bare, typed } from '@/lib/live/name'
import { live, rename, useRoom } from '@/lib/live/room'
import { Button } from '@/components/ui/button'

const kinds = ['Hiring', 'An engineer', 'Just looking'] as const

/** Who is on the page, and a way to put a name on your own cursor. Nobody has to. */
export function Here() {
  const { on, me, name, guests, all: everyone } = useRoom(), at = usePathname()
  const [open, setOpen] = useState(false)
  const button = useRef<HTMLButtonElement>(null)
  const going = useRef(false)
  if (!live || !on) return null
  const all = [{ id: me }, ...guests]
  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger ref={button} className="enter flex h-11 min-w-11 shrink-0 items-center justify-center whitespace-nowrap gap-2 max-wide:gap-0 max-[22.5rem]:hidden rounded-full px-3 text-[.90625rem] font-[560] text-muted-foreground transition-colors hover:bg-card hover:text-foreground data-[state=open]:bg-card">
        <span className="flex -space-x-1.5 max-wide:[&>:nth-child(n+3)]:hidden" aria-hidden>{all.slice(0, 4).map((g) => <i key={g.id} className="size-4 rounded-full ring-2 ring-background" style={{ background: colour(g.id) }} />)}</span>
        {/* Only the dots where room is short. The words are still read out. */}
        <span className="flex gap-2 max-wide:sr-only">
          {everyone > 1 && `${everyone.toLocaleString('en')} here`}
          {everyone > 1 && !name && <span className="text-foreground">Add your name</span>}
          {everyone < 2 && (name ?? "Who's visiting?")}
        </span>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          onCloseAutoFocus={(e) => {
            // Going to someone shouldn't pull the page back up to this button.
            e.preventDefault()
            if (!going.current) button.current?.focus({ preventScroll: true })
            going.current = false
          }}
          align="end" sideOffset={8} collisionPadding={12} aria-label="Who's visiting" className="swap z-[70] w-[min(20rem,calc(100vw-1.5rem))] rounded-[1.25rem] bg-card p-4 text-[.875rem] shadow-(--lift-2) outline-none">
          <Form start={bare(name ?? '')} done={() => setOpen(false)} />
          {guests.length > 0 && (
            <ul className="mt-4 grid max-h-44 gap-0.5 overflow-y-auto border-t pt-3">
              {guests.map((g) => {
                const s = g.at?.s === 'board' ? { name: 'the big canvas', to: '/work/canvases/try' } : sections.flatMap((x) => (x.id === g.at?.s ? [{ name: x.name, to: `${at === '/' ? '' : '/'}#${x.id}` }] : []))[0]
                return (
                  <li key={g.id}>
                    <a href={s?.to} onClick={() => { going.current = Boolean(s); setOpen(false) }} className="flex min-h-11 items-center gap-2.5 rounded-lg px-2 [&[href]]:hover:bg-accent">
                      <i className="size-3 shrink-0 rounded-full" style={{ background: colour(g.id) }} />
                      <bdi className="min-w-0 flex-1 truncate font-[600]">{called(g)}</bdi>
                      <span className="text-muted-foreground">{s ? `At ${s.name}` : 'Looking away'}</span>
                    </a>
                  </li>
                )
              })}
            </ul>
          )}
          {everyone > guests.length + 1 && <p className="mt-3 text-muted-foreground">You see the {guests.length + 1} people in your group. {(everyone - guests.length - 1).toLocaleString('en')} more are on the page.</p>}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  )
}

function Form({ start, done }: { start: string; done: () => void }) {
  const id = useId()
  const [text, setText] = useState(start)
  const [kind, setKind] = useState<(typeof kinds)[number] | null>(null)
  const [why, setWhy] = useState<keyof typeof advice | null>(null)
  const [busy, setBusy] = useState(false)
  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (busy) return
    if (text.trim() && text.trim() !== start) {
      setBusy(true)
      const no = await rename(text)
      setBusy(false)
      if (no) return setWhy(no)
    }
    if (kind) count(`visitor ${kind}`)
    done()
  }
  return (
    <form onSubmit={submit}>
      <label htmlFor={id} className="text-[1rem] font-[660]">Who&apos;s visiting?</label>
      <p id={`${id}-about`} className="mt-1 leading-[1.25rem] text-muted-foreground">Other visitors see this name on your cursor. On a computer, you can all move the cards together.</p>
      <input
        id={id} value={text} autoComplete="given-name" placeholder="Your name, or a nickname" aria-describedby={`${id}-about ${id}-bad`} aria-invalid={Boolean(why)}
        onChange={(e) => {
          // Some keyboards build a letter in steps. Wait until it is whole.
          setText((e.nativeEvent as InputEvent).isComposing ? e.target.value : typed(e.target.value))
          setWhy(null)
        }}
        onCompositionEnd={(e) => setText(typed(e.currentTarget.value))}
        className="mt-3 h-11 w-full rounded-xl bg-well px-3 text-base font-[560] outline-none placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-ai"
      />
      <p id={`${id}-bad`} role="alert" className={cn('mt-1.5 text-(--bad)', !why && 'hidden')}>{why && advice[why]}</p>
      <fieldset className="mt-3">
        <legend className="text-muted-foreground">What brings you here? Joel only sees a count.</legend>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {kinds.map((k) => (
            <button key={k} type="button" aria-pressed={kind === k} onClick={() => setKind(kind === k ? null : k)} className={cn('flex h-11 items-center gap-1.5 rounded-full px-3.5 font-[580] transition-colors', kind === k ? 'bg-foreground text-background' : 'bg-well hover:bg-accent')}>{kind === k && <Check className="size-3.5" aria-hidden />}{k}</button>
          ))}
        </div>
      </fieldset>
      <Button type="submit" className="mt-4 w-full" disabled={busy || (!text.trim() && !kind)}>{busy ? 'Saving' : 'Save'}</Button>
    </form>
  )
}
