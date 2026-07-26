import type { Showtime, MovieFormat, PriceByTier, PromoCode } from '@/lib/types'
import { MOVIES } from '@/lib/seed/movies'
import { CINEMAS } from '@/lib/seed/cinemas'
import { SEAT_LAYOUTS } from '@/lib/seed/layouts'
import { addDays, format } from 'date-fns'

export const BOOKING_WINDOW_DAYS = 7
export const PARTY_SIZE_MAX = 10

// Deterministic hash → 0..1
function rand(seed: string): number {
  let h = 2166136261
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return ((h >>> 0) % 100000) / 100000
}

const SLOTS = ['10:15', '13:00', '16:30', '19:45', '22:30']

// Base ticket prices scale a bit by format.
function priceFor(format: MovieFormat, tierBump: number): PriceByTier {
  const fmtMul = format === 'IMAX' ? 1.5 : format === '3D' ? 1.25 : 1
  return {
    standard: Math.round((200 + tierBump) * fmtMul),
    premium: Math.round((320 + tierBump) * fmtMul),
    recliner: Math.round((520 + tierBump) * fmtMul),
  }
}

// All seatIds present in a layout, so occupancy can be scattered realistically.
function allSeatIds(layoutId: string): string[] {
  const layout = SEAT_LAYOUTS[layoutId]
  if (!layout) return []
  const ids: string[] = []
  for (const row of layout.rows) {
    for (const seat of row.seats) {
      if (seat.kind === 'seat') ids.push(`${row.label}${seat.seatNumber}`)
    }
  }
  return ids
}

function scatterOccupied(seatIds: string[], fillRatio: number, seed: string): string[] {
  return seatIds.filter((id) => rand(`${seed}-${id}`) < fillRatio)
}

export function buildShowtimes(fromDate: Date): Showtime[] {
  const nowShowing = MOVIES.filter((m) => m.status === 'now-showing')
  const shows: Showtime[] = []

  for (let d = 0; d < BOOKING_WINDOW_DAYS; d++) {
    const date = format(addDays(fromDate, d), 'yyyy-MM-dd')
    for (const cinema of CINEMAS) {
      for (const hall of cinema.halls) {
        // Each hall runs 2 films per day, rotating by day for variety.
        const filmCount = 2
        for (let f = 0; f < filmCount; f++) {
          const pick = Math.floor(
            rand(`${cinema.id}-${hall.hallId}-${date}-${f}`) * nowShowing.length,
          )
          const movie = nowShowing[(pick + f) % nowShowing.length]
          if (!movie.formats.includes(hall.format)) continue
          const slotStart = f === 0 ? 0 : 3
          const slotEnd = f === 0 ? 3 : SLOTS.length
          for (let s = slotStart; s < slotEnd; s++) {
            const id = `st-${hall.hallId}-${date}-${s}`
            const soldSeed = `${id}-occ`
            const fill = 0.2 + rand(soldSeed) * 0.25
            const seatIds = allSeatIds(hall.layoutId)
            const occupied = scatterOccupied(seatIds, fill, soldSeed)
            const bump = Math.round(rand(`${id}-p`) * 60)
            shows.push({
              id,
              movieId: movie.id,
              cinemaId: cinema.id,
              hallId: hall.hallId,
              date,
              startTime: SLOTS[s],
              format: hall.format,
              basePriceByTier: priceFor(hall.format, bump),
              occupiedSeats: occupied,
            })
          }
        }
      }
    }
  }
  return shows
}

export const PROMO_CODES: PromoCode[] = [
  { code: 'FIRST50', type: 'flat', value: 50, minTotal: 300, description: '₹50 off your first booking' },
  { code: 'WEEKEND15', type: 'percent', value: 15, minTotal: 500, description: '15% off (max on ₹500+)' },
  { code: 'IMAX100', type: 'flat', value: 100, minTotal: 800, description: '₹100 off premium screens' },
]

export function findPromo(code: string): PromoCode | undefined {
  return PROMO_CODES.find((p) => p.code.toUpperCase() === code.trim().toUpperCase())
}
