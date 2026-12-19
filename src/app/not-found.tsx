import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { Dots } from '@/components/site/dots'
import { Contact } from '@/components/site/contact'
import { Footer } from '@/components/site/footer'
import { Title } from '@/components/site/text'

export const metadata: Metadata = { title: 'Page not found' }

export default function NotFound() {
  return (
    <div className="page grid min-h-svh content-between gap-16">
      <Dots />
      <main id="main" tabIndex={-1} className="wrap relative pt-36 grid justify-items-center gap-5 text-center">
        <Title level={1}>This page isn't on the canvas</Title>
        <p className="max-w-md text-[1.0625rem] text-pretty text-muted-foreground">It may have moved when I rebuilt the site. The menu above and the list below have every page.</p>
        <Link href="/" className="raise flex h-12 items-center gap-2 rounded-full bg-primary px-6 font-[600] text-primary-foreground"><ArrowLeft className="size-4" aria-hidden />Go home</Link>
      </main>
      <div className="w-full"><Contact /><Footer at="/nowhere" /></div>
    </div>
  )
}
