/**
 * What a page may load, and where it may connect. Scripts and styles only come from this site, so nothing can be pulled in from elsewhere.
 * Inline scripts are allowed: the pages are built ahead of time, and Next writes their content as inline scripts that differ per page.
 * Nothing a visitor types is ever written into a page as HTML.
 */
export function policy({ live, google }: { live?: string; google: boolean }) {
  const tag = google ? ' https://www.googletagmanager.com' : ''
  const stats = google ? ' https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com' : ''
  return [
    "default-src 'self'",
    `script-src 'self' 'unsafe-inline'${tag}`,
    "style-src 'self' 'unsafe-inline'",
    `img-src 'self' data: blob:${stats}`,
    "font-src 'self'",
    `connect-src 'self'${live ? ` ${new URL(live).origin} ${new URL(live.replace(/^ws/, 'http')).origin}` : ''}${stats}`,
    "worker-src 'self' blob:",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join('; ')
}
