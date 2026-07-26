import type { SeatLayout, SeatRow, SeatTier, LayoutSeat } from '@/lib/types'

// Row labels A..N. Tier zones: front rows = standard, middle = premium, back = recliner.
const ROW_LABELS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'J', 'K', 'L', 'M', 'N']

// Aisle gaps sit after these seat indices (0-based) within a row.
const AISLE_AFTER = new Set([3, 15])
const SEATS_PER_ROW = 20

function tierForRow(index: number, total: number): SeatTier {
  const back = total - index
  if (back <= 2) return 'recliner'
  if (index >= 4 && index <= 8) return 'premium'
  return 'standard'
}

function buildRow(label: string, rowIndex: number, total: number): SeatRow {
  const tier = tierForRow(rowIndex, total)
  const seats: LayoutSeat[] = []
  let seatNumber = 1
  for (let col = 0; col < SEATS_PER_ROW; col++) {
    if (AISLE_AFTER.has(col)) {
      seats.push({ seatNumber: 0, tier, kind: 'aisle' })
    }
    // recliner rows are shorter (blocked ends) for a lounge feel
    const isBlocked = tier === 'recliner' && (col < 2 || col > SEATS_PER_ROW - 3)
    seats.push({
      seatNumber: isBlocked ? 0 : seatNumber,
      tier,
      kind: isBlocked ? 'blocked' : 'seat',
    })
    if (!isBlocked) seatNumber++
  }
  return { label, seats }
}

function buildLayout(rowCount: number): SeatLayout {
  const labels = ROW_LABELS.slice(0, rowCount)
  return { rows: labels.map((label, i) => buildRow(label, i, rowCount)) }
}

// A couple of hall sizes reused across cinemas.
export const SEAT_LAYOUTS: Record<string, SeatLayout> = {
  'layout-large': buildLayout(13),
  'layout-medium': buildLayout(11),
  'layout-imax': buildLayout(12),
}

export function getLayout(layoutId: string): SeatLayout | undefined {
  return SEAT_LAYOUTS[layoutId]
}

export function seatId(rowLabel: string, seatNumber: number): string {
  return `${rowLabel}${seatNumber}`
}

export function countSeats(layout: SeatLayout): number {
  return layout.rows.reduce(
    (sum, r) => sum + r.seats.filter((s) => s.kind === 'seat').length,
    0,
  )
}
