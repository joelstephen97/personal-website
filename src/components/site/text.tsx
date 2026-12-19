'use client'
import { Fragment, type ReactNode } from 'react'
import { cn } from '@/lib/cn'
import { useSeen } from '@/lib/seen'

/** A section heading. Its words spring up one after another, the first time it is seen. */
export function Title({ children, className, level = 2 }: { children: string; className?: string; level?: 1 | 2 | 3 }) {
  const Heading = `h${level}` as const
  const ref = useSeen<HTMLHeadingElement>(0.4)
  return (
    <Heading ref={ref} className={cn('title wdth text-[2.4rem] leading-[1.02] font-[650] tracking-[-.035em] text-balance wide:text-[3rem]', level === 3 && 'text-[1.75rem] wide:text-[2.125rem]', className)}>
      {children.split(' ').map((w, i) => <Fragment key={i}><span style={{ '--i': i } as React.CSSProperties}>{w}</span> </Fragment>)}
    </Heading>
  )
}

export const Lead = ({ children, className }: { children: ReactNode; className?: string }) => (
  <p className={cn('mt-2.5 max-w-[30rem] text-[1.0625rem] leading-[1.45] text-pretty text-muted-foreground wide:text-[1.125rem]', className)}>{children}</p>
)

/** A heading on the left, and something to do on the right. */
export const Top = ({ children, side }: { children: ReactNode; side?: ReactNode }) => (
  <div className="pb-6 wide:flex wide:items-start wide:justify-between wide:gap-10 wide:pb-5">
    <div>{children}</div>
    {side && <div className="max-wide:mt-4 wide:shrink-0 wide:pt-1">{side}</div>}
  </div>
)
