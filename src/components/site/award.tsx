import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { award } from '@/content/work'
import { cn } from '@/lib/cn'

/** The award itself, photographed, and what it was for. `go` adds the way to the project that won it. */
export const Award = ({ go, level = 3, className }: { go?: boolean; level?: 3 | 4; className?: string }) => {
  const Heading = `h${level}` as const
  return (
    <div className={cn('lift relative flex gap-5 rounded-[1.375rem] bg-card p-4 max-sm:flex-col sm:items-center wide:gap-7 wide:p-5', go && 'raise group', className)}>
      <img src="/opus-impact-award-2026.webp" width={450} height={400} loading="lazy" decoding="async" alt="The Opus Impact Award 2026, engraved in a block of glass, in its box" className="h-auto w-full rounded-[.875rem] object-cover max-sm:aspect-[16/10] sm:w-48 wide:w-56" />
      <div className="min-w-0 flex-1 max-sm:px-1 max-sm:pb-1">
        <Heading className="text-[1.25rem] leading-[1.2] font-[660] tracking-[-.02em] wide:text-[1.5rem]">{award.title}</Heading>
        <p className="mt-2 max-w-[38rem] text-[1rem] leading-[1.5] text-pretty text-muted-foreground">{award.text}</p>
        {go && <Link href="/work/process-discovery" transitionTypes={['nav-forward']} className="mt-3 inline-flex min-h-11 items-center gap-1.5 text-[1rem] font-[620] after:absolute after:inset-0 after:rounded-[inherit]"><span className="link">See Process Discovery</span><ArrowRight className="size-4 transition-transform duration-500 ease-(--spring) group-hover:translate-x-1" aria-hidden /></Link>}
      </div>
    </div>
  )
}
