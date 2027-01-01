import { site } from '@/content/site'
import { markdown, missing } from '@/lib/markdown'

/** Answers for any page when the visitor asks for Markdown. The rewrite in next.config.ts sends them here. Never cached by the network, so a browser can't be handed the Markdown. */
export async function GET(_: Request, { params }: { params: Promise<{ slug?: string[] }> }) {
  const path = `/${((await params).slug ?? []).join('/')}`.replace(/^\/index$/, '/')
  const text = markdown(path)
  return new Response(text ?? missing, {
    status: text ? 200 : 404,
    headers: {
      'content-type': 'text/markdown; charset=utf-8', vary: 'Accept', 'cache-control': 'public, max-age=0, must-revalidate',
      ...(text && { link: `<${site.url}${path === '/' ? '' : path}>; rel="canonical", </llms.txt>; rel="describedby"` }),
    },
  })
}
