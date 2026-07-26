import type { BookedSeat, PromoCode, SeatTier } from '@/lib/types'

export const CONVENIENCE_FEE_PER_SEAT = 30
export const TAX_RATE = 0.18

export type PriceBreakdown = {
  subtotal: number
  convenienceFee: number
  taxes: number
  discount: number
  total: number
}

export function computeBreakdown(
  seats: BookedSeat[],
  promo: PromoCode | null,
): PriceBreakdown {
  const subtotal = seats.reduce((sum, s) => sum + s.price, 0)
  const convenienceFee = seats.length * CONVENIENCE_FEE_PER_SEAT
  const preTax = subtotal + convenienceFee
  let discount = 0
  if (promo && preTax >= promo.minTotal) {
    discount =
      promo.type === 'flat'
        ? promo.value
        : Math.round((preTax * promo.value) / 100)
    discount = Math.min(discount, preTax)
  }
  const taxes = Math.round((preTax - discount) * TAX_RATE)
  const total = preTax - discount + taxes
  return { subtotal, convenienceFee, taxes, discount, total }
}

export function groupSeatsByTier(
  seats: BookedSeat[],
): { tier: SeatTier; seats: BookedSeat[]; subtotal: number }[] {
  const order: SeatTier[] = ['recliner', 'premium', 'standard']
  return order
    .map((tier) => {
      const tierSeats = seats.filter((s) => s.tier === tier)
      return {
        tier,
        seats: tierSeats,
        subtotal: tierSeats.reduce((sum, s) => sum + s.price, 0),
      }
    })
    .filter((g) => g.seats.length > 0)
}

const INR = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})

export function formatINR(amount: number): string {
  return INR.format(amount)
}

export const TIER_LABEL: Record<SeatTier, string> = {
  recliner: 'Recliner',
  premium: 'Premium',
  standard: 'Standard',
}

export const TIER_CHART_VAR: Record<SeatTier, string> = {
  recliner: 'var(--chart-1)',
  premium: 'var(--chart-2)',
  standard: 'var(--chart-3)',
}
