'use client'
import { useState, type ReactNode } from 'react'
import Link from 'next/link'
import { Check, Link2 } from 'lucide-react'
import { site } from '@/content/site'
import { linkOf, type Match as Found } from '@/lib/ask/job'
import { Button } from '@/components/ui/button'

const list = (words: string[]) => new Intl.ListFormat('en', { type: 'conjunction' }).format(words)
const Nice = () => <span className="ml-1.5 text-[.875rem] font-[500] text-muted-foreground">(optional)</span>

/** A pasted job next to what I have done: used it, something close to it, or not here. */
export function Match({ of: m }: { of: Found }) {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(location.origin + linkOf(m))
      setCopied(true)
      setTimeout(() => setCopied(false), 2500)
    } catch {
      // Without the clipboard, the address bar can be copied by hand.
      history.replaceState(history.state, '', linkOf(m))
    }
  }
  return (
    <section aria-label="Your job and my work" className="swap mt-6 rounded-[1.375rem] bg-card p-5 shadow-(--lift-1) wide:p-6">
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
        <div>
          <h3 className="text-[1.375rem] leading-[1.2] font-[660] tracking-[-.022em]">{m.shared ? 'What this job and my work share' : 'Your job and my work'}</h3>
          <p className="mt-1.5 text-[1rem] leading-[1.5] text-muted-foreground">
            {m.shared ? 'This link carries only the tools that matched.' : 'Read in your browser. The text was not sent anywhere.'}
            {m.plain > 0 && ` ${m.plain} ${m.plain === 1 ? 'line names' : 'lines name'} no tool, so ${m.plain === 1 ? 'it is' : 'they are'} left out.`}
          </p>
        </div>
        {m.used.length > 0 && <Button variant="card" onClick={() => void copy()} className="shadow-none ring-1 ring-border">{copied ? <Check aria-hidden /> : <Link2 aria-hidden />}<span aria-live="polite">{copied ? 'Copied' : 'Copy a link to the match'}</span></Button>}
      </div>
      <div className="mt-5 grid gap-x-10 gap-y-6 wide:grid-cols-[minmax(0,1fr)_21rem]">
        {m.used.length > 0 && (
          <Group title="Used it">
            <ul className="grid gap-x-8 sm:grid-cols-2">
              {m.used.map((u) => (
                <li key={u.name} className="border-t py-2.5">
                  <p className="text-[1rem] leading-[1.4] font-[640]">{u.to ? <Link href={u.to} className="link">{u.name}</Link> : u.name}{u.nice && <Nice />}</p>
                  <p className="text-[.9375rem] leading-[1.45] text-muted-foreground">{u.where}</p>
                </li>
              ))}
            </ul>
          </Group>
        )}
        {m.near.length + m.gone.length > 0 && <div className="grid content-start gap-6">
          {m.near.length > 0 && (
            <Group title="Related">
              <ul>{m.near.map((n) => <li key={n.name} className="border-t py-2.5"><p className="text-[1rem] leading-[1.4] font-[640]">{n.name}{n.nice && <Nice />}</p><p className="text-[.9375rem] leading-[1.45] text-muted-foreground">Not this one. I have used {list(n.mine)}.</p></li>)}</ul>
            </Group>
          )}
          {m.gone.length > 0 && (
            <Group title="Not shown here">
              <p className="border-t py-2.5 text-[1rem] leading-[1.5]">{list(m.gone.map((g) => g.name))}. <a href={`mailto:${site.email}`} className="link font-[600]">Ask me about {m.gone.length === 1 ? 'it' : 'them'}</a></p>
            </Group>
          )}
        </div>}
      </div>
    </section>
  )
}

const Group = ({ title, children }: { title: string; children: ReactNode }) => <div><h4 className="pb-2 text-[1.0625rem] font-[660] tracking-[-.012em]">{title}</h4>{children}</div>
