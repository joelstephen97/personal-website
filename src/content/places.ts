import { jobs } from './work'

/** The places I have worked and studied, for the map. The jobs themselves come from the career. */
export type Stop = { id: string; title: string; by: string; when: string; icon: 'work' | 'flower' | 'shop' | 'table' | 'degree'; to: string }
const job = (id: string) => jobs.find((j) => j.id === id)!
export const stops: Record<'ad' | 'dxb', Stop[]> = {
  ad: [{ id: 'opus', title: 'Opus', by: job('opus').title, when: job('opus').when, icon: 'work', to: '/experience#opus' }],
  dxb: [
    { id: 'otani', title: 'Otani Trading', by: 'Software Engineer, then Senior', when: 'Sep 2023 to Feb 2025', icon: 'flower', to: '/experience#otani-trading' },
    { id: 'riot', title: 'RIOT', by: job('riot').title, when: job('riot').when, icon: 'shop', to: '/experience#riot' },
    { id: 'alucor', title: 'Alucor', by: job('alucor').title, when: job('alucor').when, icon: 'table', to: '/experience#alucor' },
    { id: 'bits', title: 'BITS Pilani Dubai Campus', by: 'Computer Science Engineering (Hons)', when: '2015 to 2019', icon: 'degree', to: '/experience#education' },
  ],
}
