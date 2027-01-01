/** 2026-12-19 becomes 19 December 2026. */
export const day = (iso: string) => new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
/** The same day for machines, as it begins in Abu Dhabi. Without a zone, a search engine has to guess one. */
export const moment = (iso: string) => `${iso}T00:00:00+04:00`
