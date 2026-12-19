import type { MetadataRoute } from 'next'
import { site } from '@/content/site'
import { description } from '@/lib/seo'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: site.name, short_name: site.name, description, start_url: '/', display: 'browser', background_color: '#eceff5', theme_color: '#eceff5',
    icons: [{ src: '/icon.svg', sizes: 'any', type: 'image/svg+xml' }, { src: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  }
}
