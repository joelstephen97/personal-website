'use client'
import { Moon, Sun } from 'lucide-react'
import { cn } from '@/lib/cn'
import { toggleTheme } from '@/lib/theme'

/** Both icons are always there, and CSS shows the right one, so it is never wrong before the page wakes up. */
export function ThemeButton({ className }: { className?: string }) {
  return (
    <button
      type="button" aria-label="Switch between light and dark"
      onClick={toggleTheme}
      className={cn('grid size-11 shrink-0 place-items-center rounded-full transition-[background-color,scale] hover:bg-well active:scale-90 [&_svg]:col-start-1 [&_svg]:row-start-1 [&_svg]:size-[1.1875rem] [&_svg]:transition-[rotate,scale,opacity] [&_svg]:duration-500 [&_svg]:ease-(--spring)', className)}
    >
      <Moon className="turn dark:scale-50 dark:rotate-60 dark:opacity-0" aria-hidden />
      <Sun className="turn scale-50 -rotate-60 opacity-0 dark:scale-100 dark:rotate-0 dark:opacity-100" aria-hidden />
    </button>
  )
}
