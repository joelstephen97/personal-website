import type { MetadataRoute } from 'next'
import { addresses } from '@/content/pages'
import { site } from '@/content/site'

/** Dates come from the content, not from the build. Google stops trusting dates that change by themselves. */
export default function sitemap(): MetadataRoute.Sitemap {
  return addresses.map((a) => ({ url: `${site.url}${a.path}`, lastModified: a.updated }))
}
