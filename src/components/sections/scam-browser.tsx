'use client'
import { useState } from 'react'
import { ArrowRight, Check, Globe, LockOpen, ShieldAlert, ShieldCheck, ShieldX, type LucideIcon } from 'lucide-react'
import { cn } from '@/lib/cn'
import type { Level, Verdict } from '@/lib/scam/check'

const face: Record<Level, { icon: LucideIcon; title: string; hue: string }> = {
  dangerous: { icon: ShieldX, title: 'Dangerous page', hue: 'var(--stop)' },
  suspicious: { icon: ShieldAlert, title: 'Suspicious page', hue: 'var(--sf)' },
  safe: { icon: ShieldCheck, title: 'Nothing suspicious here', hue: 'var(--ss)' },
}
type Props = { address: string; verdict: Verdict | null; phase: 'waiting' | 'scan' | 'done' | 'left'; onCheck: (address: string) => void; onLeave: () => void }

/** A small browser with ScamShield's own popup in it, rebuilt here. No address typed into it is ever opened. */
export function Browser({ address, verdict, phase, onCheck, onLeave }: Props) {
  const [text, setText] = useState(address)
  return (
    <div className="plate relative h-[23.75rem] max-wide:h-[27rem]">
      <form
        onSubmit={(e) => {
          e.preventDefault()
          if (text.trim()) onCheck(text.trim())
        }}
        className="flex items-center gap-2 p-2"
      >
        <label className="flex h-9 min-w-0 flex-1 items-center gap-2 max-wide:h-11 rounded-lg bg-(--chip) px-2.5 shadow-[inset_0_0_0_1px_var(--chip-line)] focus-within:shadow-[inset_0_0_0_1.5px_var(--ai)]">
          {verdict?.level === 'safe' && phase === 'done' ? <Globe className="size-3.5 shrink-0 text-faint" aria-hidden /> : <LockOpen className="size-3.5 shrink-0 text-faint" aria-hidden />}
          <span className="sr-only">Address to check. It is never opened.</span>
          <input value={text} onChange={(e) => setText(e.target.value)} inputMode="url" autoCapitalize="none" autoCorrect="off" spellCheck={false} maxLength={200} className="min-w-0 flex-1 bg-transparent text-base font-[560] outline-none wide:text-[.84375rem]" />
        </label>
        <button type="submit" aria-label="Check this address" className="grid size-9 shrink-0 max-wide:size-11 place-items-center rounded-lg bg-(--ss) text-on transition-[scale] active:scale-90"><ArrowRight className="size-4" strokeWidth={2.4} /></button>
      </form>

      {phase === 'left' ? <p className="swap mx-auto mt-16 max-w-48 text-center text-[.875rem] leading-5 text-muted-foreground">You left before typing anything. That's the idea. Try another address.</p> : <Page dim={phase === 'done'} />}
      {phase === 'scan' && <div className="scan top-13 max-wide:top-15" />}
      <div aria-live="polite" className="absolute inset-x-2 top-13 max-wide:top-15">{phase === 'done' && <Popup key={verdict?.host ?? 'none'} verdict={verdict} onCheck={onCheck} onLeave={onLeave} />}</div>
    </div>
  )
}

/** The outline of a sign-in page: the kind of page that asks for a password. */
const Page = ({ dim }: { dim: boolean }) => (
  <div className={cn('grid justify-items-center gap-3 px-8 pt-6 transition-opacity duration-300', dim && 'opacity-35')} aria-hidden>
    <span className="size-11 rounded-full bg-(--chip-line)" />
    <span className="h-2.5 w-28 rounded-full bg-(--chip-line)" />
    <span className="mt-2 h-9 w-full rounded-lg bg-(--chip) shadow-[inset_0_0_0_1px_var(--chip-line)]" />
    <span className="h-9 w-full rounded-lg bg-(--chip) shadow-[inset_0_0_0_1px_var(--chip-line)]" />
    <span className="h-9 w-full rounded-lg bg-(--chip-line)" />
  </div>
)

function Popup({ verdict, onCheck, onLeave }: Pick<Props, 'verdict' | 'onCheck' | 'onLeave'>) {
  if (!verdict) return <p className="swap rounded-xl bg-(--chip) p-3 text-[.84375rem] leading-5 shadow-(--lift-2)">That doesn't look like a web address. Try something like example.com.</p>
  const { icon: Icon, title, hue } = face[verdict.level]
  const { brand, home, level, host } = verdict
  // One of each kind is enough here. The later one is the more specific.
  const signs = verdict.signs.filter((s, i, all) => all.findLastIndex((o) => o.kind === s.kind) === i)
  return (
    <div className="overflow-hidden rounded-xl bg-(--chip) text-[.8125rem] leading-[1.15rem] shadow-(--lift-2) [animation:enter_.6s_var(--spring)]" style={{ '--hue': hue } as React.CSSProperties}>
      <div className="flex gap-2.5 p-3">
        <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-[color-mix(in_oklab,var(--hue)_15%,transparent)] text-(--hue)"><Icon className="size-[1.125rem]" strokeWidth={2.2} aria-hidden /></span>
        <div className="min-w-0">
          <p className="text-[1rem] leading-5 font-[640]">{title}</p>
          <p className="truncate text-muted-foreground">{host}</p>
          {level !== 'safe' && <p className="mt-1">{brand ? `Looks like ${brand}, but isn't. Don't enter your password here.` : 'Take care before typing anything here.'}</p>}
        </div>
      </div>
      {level !== 'safe' && (
        <div className="flex flex-wrap gap-1.5 px-3 pb-3">
          <button type="button" onClick={onLeave} className="h-8 rounded-lg max-wide:h-11 max-wide:text-sm bg-(--stop) px-3 text-[.78125rem] font-[620] text-white transition-[scale] active:scale-95">Leave this page</button>
          {brand && home && <button type="button" onClick={() => onCheck(home)} className="h-8 rounded-lg max-wide:h-11 max-wide:text-sm px-3 text-[.78125rem] font-[620] shadow-[inset_0_0_0_1px_var(--chip-line)] transition-[scale] active:scale-95">The real {brand}</button>}
        </div>
      )}
      {signs.length > 0 ? (
        <div className="border-t px-3 py-2">
          <p className="font-[620]">Why this verdict?</p>
          <ul>
            {signs.map((s) => (
              <li key={s.text} className="flex gap-2 py-1 text-muted-foreground"><span className="h-5 shrink-0 rounded-md bg-[color-mix(in_oklab,var(--hue)_12%,transparent)] px-1.5 text-xs leading-5 font-[600] text-foreground">{s.kind}</span>{s.text}</li>
            ))}
          </ul>
        </div>
      ) : (
        <p className="flex items-center gap-2 border-t px-3 py-2.5 text-muted-foreground"><Check className="size-4 text-(--hue)" aria-hidden />Nothing in the address looks wrong.</p>
      )}
    </div>
  )
}
