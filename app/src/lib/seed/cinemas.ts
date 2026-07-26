import type { Cinema } from '@/lib/types'

export const CINEMAS: Cinema[] = [
  {
    id: 'cn-aurora-bandra',
    name: 'Aurora Grand',
    area: 'Bandra West',
    city: 'Mumbai',
    amenities: ['Recliner', 'Dolby Atmos', 'F&B'],
    halls: [
      { hallId: 'h-aurora-1', name: 'Audi 1 · IMAX', format: 'IMAX', layoutId: 'layout-imax' },
      { hallId: 'h-aurora-2', name: 'Audi 2', format: '3D', layoutId: 'layout-large' },
      { hallId: 'h-aurora-3', name: 'Audi 3', format: '2D', layoutId: 'layout-medium' },
    ],
  },
  {
    id: 'cn-metro-lower-parel',
    name: 'Metro Screens',
    area: 'Lower Parel',
    city: 'Mumbai',
    amenities: ['Dolby Atmos', 'F&B'],
    halls: [
      { hallId: 'h-metro-1', name: 'Screen A', format: '2D', layoutId: 'layout-large' },
      { hallId: 'h-metro-2', name: 'Screen B · 3D', format: '3D', layoutId: 'layout-medium' },
    ],
  },
  {
    id: 'cn-riviera-andheri',
    name: 'Riviera Multiplex',
    area: 'Andheri East',
    city: 'Mumbai',
    amenities: ['Recliner', 'F&B'],
    halls: [
      { hallId: 'h-riviera-1', name: 'Hall 1', format: '2D', layoutId: 'layout-medium' },
      { hallId: 'h-riviera-2', name: 'Hall 2 · IMAX', format: 'IMAX', layoutId: 'layout-imax' },
    ],
  },
  {
    id: 'cn-cine-koramangala',
    name: 'Cine Republic',
    area: 'Koramangala',
    city: 'Bengaluru',
    amenities: ['Recliner', 'Dolby Atmos', 'F&B'],
    halls: [
      { hallId: 'h-cine-1', name: 'Audi 1 · IMAX', format: 'IMAX', layoutId: 'layout-imax' },
      { hallId: 'h-cine-2', name: 'Audi 2', format: '2D', layoutId: 'layout-large' },
    ],
  },
  {
    id: 'cn-galaxy-indiranagar',
    name: 'Galaxy Lounge',
    area: 'Indiranagar',
    city: 'Bengaluru',
    amenities: ['Recliner', 'F&B'],
    halls: [
      { hallId: 'h-galaxy-1', name: 'Lounge 1', format: '3D', layoutId: 'layout-medium' },
      { hallId: 'h-galaxy-2', name: 'Lounge 2', format: '2D', layoutId: 'layout-medium' },
    ],
  },
  {
    id: 'cn-prism-whitefield',
    name: 'Prism Cinemas',
    area: 'Whitefield',
    city: 'Bengaluru',
    amenities: ['Dolby Atmos', 'F&B'],
    halls: [
      { hallId: 'h-prism-1', name: 'Screen 1', format: '2D', layoutId: 'layout-large' },
      { hallId: 'h-prism-2', name: 'Screen 2 · 3D', format: '3D', layoutId: 'layout-medium' },
    ],
  },
  {
    id: 'cn-empire-cp',
    name: 'Empire Talkies',
    area: 'Connaught Place',
    city: 'Delhi',
    amenities: ['Recliner', 'Dolby Atmos', 'F&B'],
    halls: [
      { hallId: 'h-empire-1', name: 'Grand Audi · IMAX', format: 'IMAX', layoutId: 'layout-imax' },
      { hallId: 'h-empire-2', name: 'Audi 2', format: '2D', layoutId: 'layout-large' },
    ],
  },
  {
    id: 'cn-crescent-saket',
    name: 'Crescent Cinema',
    area: 'Saket',
    city: 'Delhi',
    amenities: ['Recliner', 'F&B'],
    halls: [
      { hallId: 'h-crescent-1', name: 'Hall 1', format: '3D', layoutId: 'layout-medium' },
      { hallId: 'h-crescent-2', name: 'Hall 2', format: '2D', layoutId: 'layout-large' },
    ],
  },
]

export const CITIES = ['Mumbai', 'Bengaluru', 'Delhi'] as const

export function getCinema(id: string): Cinema | undefined {
  return CINEMAS.find((c) => c.id === id)
}

export function getHall(cinemaId: string, hallId: string) {
  return getCinema(cinemaId)?.halls.find((h) => h.hallId === hallId)
}
