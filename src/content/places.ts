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

/** Names on the map, read up close. Each one lies on its island, or in the water beside it where it would hide the shape. */
export type Label = { name: string; lon: number; lat: number; of: 'ad' | 'dxb' }
export const labels: Label[] = [
  { name: 'Al Reem', lon: 54.4087, lat: 24.4925, of: 'ad' },
  { name: 'Saadiyat', lon: 54.425, lat: 24.566, of: 'ad' },
  { name: 'Yas', lon: 54.603, lat: 24.515, of: 'ad' },
  { name: 'Al Jubail', lon: 54.4958, lat: 24.5252, of: 'ad' },
  { name: 'Hudayriyat', lon: 54.3921, lat: 24.3771, of: 'ad' },
  { name: 'Palm Jumeirah', lon: 55.085, lat: 25.15, of: 'dxb' },
  { name: 'The World', lon: 55.115, lat: 25.262, of: 'dxb' },
]
