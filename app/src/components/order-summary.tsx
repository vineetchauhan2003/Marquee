import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import {
  formatINR,
  groupSeatsByTier,
  TIER_LABEL,
  type PriceBreakdown,
} from '@/lib/pricing'
import type { BookedSeat } from '@/lib/types'

function Line({
  label,
  value,
  muted,
  accent,
}: {
  label: string
  value: string
  muted?: boolean
  accent?: boolean
}) {
  return (
    <div className="flex items-center justify-between text-sm">
      <span className={muted ? 'text-muted-foreground' : ''}>{label}</span>
      <span
        className={
          accent ? 'font-medium text-primary' : muted ? 'text-muted-foreground' : ''
        }
      >
        {value}
      </span>
    </div>
  )
}

export function OrderSummary({
  seats,
  breakdown,
  promoLabel,
}: {
  seats: BookedSeat[]
  breakdown: PriceBreakdown
  promoLabel?: string
}) {
  const groups = groupSeatsByTier(seats)
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-2">
        {groups.map((g) => (
          <div key={g.tier} className="flex items-start justify-between gap-3 text-sm">
            <div>
              <p className="font-medium">
                {TIER_LABEL[g.tier]}{' '}
                <span className="text-muted-foreground">× {g.seats.length}</span>
              </p>
              <p className="text-xs text-muted-foreground">
                {g.seats.map((s) => s.seatId).join(', ')}
              </p>
            </div>
            <span className="font-medium">{formatINR(g.subtotal)}</span>
          </div>
        ))}
      </div>
      <Separator />
      <div className="flex flex-col gap-1.5">
        <Line label="Subtotal" value={formatINR(breakdown.subtotal)} muted />
        <Line
          label="Convenience fee"
          value={formatINR(breakdown.convenienceFee)}
          muted
        />
        {breakdown.discount > 0 && (
          <Line
            label={promoLabel ? `Discount (${promoLabel})` : 'Discount'}
            value={`− ${formatINR(breakdown.discount)}`}
            accent
          />
        )}
        <Line label="Taxes (18%)" value={formatINR(breakdown.taxes)} muted />
      </div>
      <Separator />
      <div className="flex items-center justify-between">
        <span className="font-heading text-lg font-bold uppercase">Total</span>
        <span className="font-heading text-2xl font-bold">
          {formatINR(breakdown.total)}
        </span>
      </div>
    </div>
  )
}
