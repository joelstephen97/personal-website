'use client'
import { useRef, useState, type ClipboardEvent, type FormEvent, type KeyboardEvent, type ComponentProps } from 'react'
import dynamic from 'next/dynamic'
import { useRouter } from 'next/navigation'
import { ArrowRight, ArrowUp, ArrowLeft } from 'lucide-react'
import { Beam } from '@/components/brand/late-beam'
import { facts, questions, type FactId } from '@/content/facts'
import { site } from '@/content/site'
import { cn } from '@/lib/cn'
import { useStirred } from '@/lib/use-stirred'
import { isJob } from '@/lib/ask/match'
import type { Answer } from '@/lib/ask/client'
import { setJob } from '@/lib/job'
import { useTheme } from '@/lib/theme'
import { Glide } from '@/components/site/glide'
import { Button } from '@/components/ui/button'

const Dot = () => <span className="size-2 rounded-full bg-ai" />
const Thinking = dynamic(() => import('thinking-orbs').then((m) => m.ThinkingOrb), { ssr: false, loading: Dot })
/** A plain dot until somebody is here. */
const Orb = (props: ComponentProps<typeof Thinking>) => (useStirred() ? <Thinking {...props} /> : <Dot />)

export type Result = { text: string; answer: Answer }
type Props = {
  busy: boolean
  topic: string
  picked: string | null
  result: Result | null
  onAsk: (text: string) => void
  onPick: (q: string, ids: FactId[]) => void
  onBack: () => void
}

export function AskBox({ busy, topic, picked, result, onAsk, onPick, onBack }: Props) {
  const theme = useTheme()
  const [text, setText] = useState('')
  const field = useRef<HTMLTextAreaElement>(null)
  const send = (t: string) => {
    if (!t.trim()) return
    setText('')
    onAsk(t.trim())
  }
  const submit = (e?: FormEvent) => {
    e?.preventDefault()
    send(text)
  }
  const key = (e: KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) submit(e)
  }
  // A pasted job post is answered straight away. There's nothing to add to it.
  const paste = (e: ClipboardEvent) => {
    const t = e.clipboardData.getData('text')
    if (!isJob(t)) return
    e.preventDefault()
    send(t)
  }
  const hint = busy ? `Looking through ${topic}` : 'Ask me anything, or paste a job'
  return (
    <div className="lift relative rounded-[1.25rem]">
      <div className="card rounded-[1.25rem] p-2 shadow-none [--hue:var(--ai)]">
        <form onSubmit={submit} className="group/ask relative flex min-h-12 items-center gap-3 rounded-xl pr-1 pl-3 transition-[background-color,box-shadow] focus-within:bg-well focus-within:shadow-[inset_0_0_0_1.5px_var(--ai)]">
          <span className="grid size-6 shrink-0 place-items-center text-ai" aria-hidden><Orb state="searching" speed={busy ? 1 : 0.35} size={20} color={theme === 'dark' ? '#c9d8ff' : '#2f4fd0'} /></span>
          <label className="relative flex min-w-0 flex-1 items-center self-stretch">
            <span className="sr-only">Ask me anything, or paste a job</span>
            {!text && <span key={hint} className="swap pointer-events-none absolute left-0 -right-11 truncate text-[.9375rem] font-[600] group-focus-within/ask:text-muted-foreground" aria-hidden>{hint}</span>}
            <textarea
              ref={field} rows={1} value={text} maxLength={8000} enterKeyHint="send" autoComplete="off"
              onChange={(e) => setText(e.target.value)} onKeyDown={key} onPaste={paste}
              className="field-sizing-content block max-h-24 min-h-6 w-full resize-none bg-transparent text-base leading-6 font-[560] outline-none wide:text-[.9375rem]"
            />
          </label>
          <Button type="submit" size="icon" aria-label="Ask" disabled={!text.trim()} className={cn('size-9 rounded-[.625rem] max-wide:size-11 bg-ai text-on transition-[opacity,scale] duration-300 ease-(--spring) hover:bg-ai/90', !text.trim() && 'scale-50 opacity-0 disabled:opacity-0')}><ArrowUp strokeWidth={2.4} /></Button>
        </form>
        <div className="grid min-h-34 wide:min-h-31 *:col-start-1 *:row-start-1">
          {result ? <Found key="found" {...result} onBack={() => { onBack(); field.current?.focus() }} /> : (
            <ul key="questions" className="swap">
              {/* The first one is what the canvas opens with, so it isn't offered again. */}
              {questions.slice(1, 4).map(({ q, ids }) => (
                <li key={q}>
                  <button type="button" onClick={() => onPick(q, ids)} className="group relative flex h-11 w-full items-center justify-between wide:h-10 rounded-xl px-3 text-left text-[.90625rem] font-[540]">
                    {picked === q && <Glide id="picked" className="absolute inset-0 rounded-xl bg-ai/12" />}
                    <span className={cn('relative transition-colors', busy && picked !== q && 'text-muted-foreground')}>{q}</span>
                    <ArrowRight className="relative size-4 text-muted-foreground transition-transform duration-300 ease-(--spring) group-hover:translate-x-1" aria-hidden />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
      {busy && <Beam radius={1.25} />}
    </div>
  )
}

const list = (words: string[]) => new Intl.ListFormat('en', { type: 'conjunction' }).format(words)

function Found({ text, answer, onBack }: Result & { onBack: () => void }) {
  const router = useRouter()
  const { ids, missing, job, by, match, personal } = answer
  const used = match?.used ?? [], near = match?.near ?? []
  const none = !ids.length
  const gone = missing.length ? `${list(missing)} ${missing.length > 1 ? "aren't" : "isn't"} shown here.` : ''
  return (
    <div className="swap flex min-w-0 flex-col px-3 pt-2 pb-1 text-[.875rem] leading-[1.35rem]" role="status">
      {job ? (
        <>
          <p className="font-[640]">{used.length ? `I have used ${used.length} of the ${used.length + near.length + missing.length} tools it names` : near.length + missing.length ? 'I have not used the tools it names' : 'It names no tools I recognise'}</p>
          <ul className="my-2 flex max-h-[3.4rem] flex-wrap gap-1.5 overflow-hidden">{used.map((u) => <li key={u.name} className="tag text-foreground">{u.name}</li>)}</ul>
          {near.length > 0 && <p className="truncate text-muted-foreground">Something close to {list(near.map((n) => n.name))}.</p>}
          {gone && <p className="truncate text-muted-foreground">{gone}</p>}
        </>
      ) : (
        <>
          <p className="truncate font-[640]">{text}</p>
          <p className="mt-1 text-muted-foreground">
            {none ? <>{personal ? 'That is better by email.' : gone || "That isn't shown here."} <a href={`mailto:${site.email}`} className="link font-[600] text-foreground">Email me</a> and I'll answer it myself.</> : <>{gone} On the canvas: {list(ids.map((id) => facts[id].title))}.</>}
          </p>
          {!none && <p className="mt-1 text-[.8125rem] text-faint">{by === 'ai' ? 'Chosen by AI from facts I wrote.' : 'Matched by keyword to facts I wrote.'}</p>}
        </>
      )}
      <div className="mt-auto flex items-center gap-2 pt-2">
        <Button size="sm" variant="ghost" onClick={onBack} className="-ml-2 px-2.5"><ArrowLeft />Ask something else</Button>
        {match && used.length + near.length > 0 && (
          <Button size="sm" onClick={() => {
            setJob(match)
            router.push('/experience#skills', { transitionTypes: ['nav-forward'] })
          }}>See where I used them</Button>
        )}
      </div>
    </div>
  )
}
