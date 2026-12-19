import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { Dots } from '@/components/site/dots'
import { Title } from '@/components/site/text'

export const metadata: Metadata = { title: 'Page not found' }

export default function NotFound() {
  return (
    <div className="page grid min-h-svh place-items-center">
      <Dots />
      <main className="wrap relative grid justify-items-center gap-5 text-center">
        <Title level={1}>This page isn't on the canvas</Title>
        <p className="max-w-md text-[1.0625rem] text-pretty text-muted-foreground">It may have moved when I rebuilt the site. Everything about my work is on one page now.</p>
        <Link href="/" className="raise flex h-12 items-center gap-2 rounded-full bg-primary px-6 font-[600] text-primary-foreground"><ArrowLeft className="size-4" aria-hidden />Go to the canvas</Link>
      </main>
    </div>
  )
}
