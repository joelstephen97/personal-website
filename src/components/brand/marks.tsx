import { siGithub } from 'simple-icons'
import { site } from '@/content/site'
import { cn } from '@/lib/cn'

export const GitHubMark = ({ className }: { className?: string }) => <svg viewBox="0 0 24 24" fill="currentColor" className={cn('shrink-0', className)} aria-hidden><path d={siGithub.path} /></svg>
export const WorkBadge = () => <span className="rounded-full bg-person px-2 text-[.75rem] leading-5 font-[680] text-on">Work</span>

/** My work account, marked so nobody takes it for the personal one. */
export const WorkGitHub = () => (
  <a href={site.work} aria-label="Work GitHub, joel-aaico" className="work pointer-events-auto flex h-11 w-fit items-center gap-2 rounded-full pr-2.5 pl-3.5 text-[.9375rem] font-[600]">
    <GitHubMark className="size-[1.0625rem]" />joel-aaico<WorkBadge />
  </a>
)
