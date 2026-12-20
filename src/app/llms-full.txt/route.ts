import { everything } from '@/lib/markdown'

/** Every page as one text file, built from the same content. */
export const dynamic = 'force-static'
export const GET = () => new Response(everything(), { headers: { 'content-type': 'text/plain; charset=utf-8' } })
