import { cn } from '@/lib/cn'

export const ARROW = 'M3.4 2.3 18 9.1c1 .5.9 1.9-.1 2.2l-5.6 1.7c-.4.1-.7.4-.9.8l-2.3 5.4c-.4 1-1.9.9-2.2-.1L2 3.6c-.2-.9.6-1.7 1.4-1.3Z'

export function Label({ name, hue, className }: { name: string; hue: string; className?: string }) {
  return <b className={cn('flex h-6 items-center overflow-hidden rounded-full px-2.5 text-[.78125rem] font-[600] whitespace-nowrap text-on', className)} style={{ background: hue }}><bdi key={name} className="swap">{name}</bdi></b>
}
