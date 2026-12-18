export type PortalApp = {
  id: string
  name: string
  topic: string
  line: string
  /** Signature light of the app (night), and its second tone. */
  light: string
  light2: string
  /** Preview of the app's 3D figure, relative to the site root. */
  image: string
  /** Where the app lives. Missing while the app is not out yet. */
  url?: string
  badge?: string
}

export const APPS: PortalApp[] = [
  {
    id: 'fluo',
    name: 'Fluo',
    topic: 'Atmen',
    line: 'In wenigen Minuten ruhiger werden.',
    light: '#c7bbff',
    light2: '#7dd3fc',
    image: 'figures/fluo.webp',
    url: 'https://mssnr1.github.io/atmen/',
  },
  {
    id: 'fayo',
    name: 'Fayo',
    topic: 'Gesicht',
    line: 'Übungen für einen wachen, frischen Blick.',
    light: '#ffc2d6',
    light2: '#ffd8b0',
    image: 'figures/fayo.webp',
    url: 'https://mssnr1.github.io/Fayo/',
    badge: 'Neu',
  },
  {
    id: 'tono',
    name: 'Tono',
    topic: 'Dehnen',
    line: '10 Minuten gegen Verspannung.',
    light: '#fcd38d',
    light2: '#ffbf8a',
    image: 'figures/fayo.webp',
  },
]

/** The app an exercise comes from. */
export function appById(id: string): PortalApp {
  const app = APPS.find((a) => a.id === id)
  if (!app) throw new Error(`Unknown app ${id}`)
  return app
}

/** "Guten Morgen" etc. for the hour of the day. */
export function greeting(hour: number): string {
  if (hour < 5) return 'Gute Nacht'
  if (hour < 11) return 'Guten Morgen'
  if (hour < 17) return 'Guten Tag'
  if (hour < 22) return 'Guten Abend'
  return 'Gute Nacht'
}
