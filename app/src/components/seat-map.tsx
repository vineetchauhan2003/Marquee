import { cn } from '@/lib/utils'
import { TIER_CHART_VAR, TIER_LABEL, formatINR } from '@/lib/pricing'
import { SEAT_TIERS } from '@/lib/types'
import type { PriceByTier, SeatLayout, SeatTier } from '@/lib/types'

export type SeatState = 'available' | 'selected' | 'occupied' | 'unavailable'

type SeatCellProps = {
  seatId: string
  tier: SeatTier
  state: SeatState
  onToggle: (seatId: string, tier: SeatTier) => void
}

function SeatCell({ seatId, tier, state, onToggle }: SeatCellProps) {
  const isInteractive = state === 'available' || state === 'selected'
  const tierColor = TIER_CHART_VAR[tier]

  return (
    <button
      type="button"
      disabled={!isInteractive}
      onClick={() => onToggle(seatId, tier)}
      aria-label={`Seat ${seatId}, ${TIER_LABEL[tier]}, ${state}`}
      aria-pressed={state === 'selected'}
      style={
        state === 'available'
          ? { borderColor: tierColor, color: tierColor }
          : state === 'selected'
            ? { backgroundColor: 'var(--primary)', borderColor: 'var(--primary)' }
            : undefined
      }
      className={cn(
        'grid size-6 place-items-center rounded-[4px] border text-[9px] font-semibold transition-transform sm:size-7 sm:text-[10px]',
        state === 'available' && 'bg-transparent hover:scale-110',
        state === 'selected' && 'scale-105 text-primary-foreground',
        state === 'occupied' &&
          'cursor-not-allowed border-transparent bg-muted text-muted-foreground/50',
        state === 'unavailable' && 'cursor-not-allowed border-transparent bg-transparent',
      )}
    >
      {state === 'unavailable' ? '' : seatId.replace(/^[A-Z]+/, '')}
    </button>
  )
}

export function SeatMap({
  layout,
  occupied,
  selected,
  onToggle,
}: {
  layout: SeatLayout
  occupied: Set<string>
  selected: Set<string>
  onToggle: (seatId: string, tier: SeatTier) => void
}) {
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="w-full max-w-2xl">
        <div className="mx-auto h-2 w-3/4 rounded-t-[50%] bg-primary/70 shadow-[0_0_30px_6px] shadow-primary/30" />
        <p className="mt-2 text-center font-heading text-xs font-bold uppercase tracking-[0.3em] text-muted-foreground">
          Screen this way
        </p>
      </div>

      <div className="w-full overflow-x-auto">
        <div className="mx-auto flex w-fit flex-col gap-1.5 py-2">
          {layout.rows.map((row) => (
            <div key={row.label} className="flex items-center gap-1.5">
              <span className="w-4 text-right text-[10px] font-semibold text-muted-foreground">
                {row.label}
              </span>
              <div className="flex items-center gap-1">
                {row.seats.map((seat, i) => {
                  if (seat.kind === 'aisle')
                    return <span key={`aisle-${i}`} className="w-3" />
                  if (seat.kind === 'blocked')
                    return <span key={`blocked-${i}`} className="size-6 sm:size-7" />
                  const seatId = `${row.label}${seat.seatNumber}`
                  const state: SeatState = occupied.has(seatId)
                    ? 'occupied'
                    : selected.has(seatId)
                      ? 'selected'
                      : 'available'
                  return (
                    <SeatCell
                      key={seatId}
                      seatId={seatId}
                      tier={seat.tier}
                      state={state}
                      onToggle={onToggle}
                    />
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export function SeatLegend({ prices }: { prices: PriceByTier }) {
  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-2 rounded-md border border-border p-3 text-xs">
      {SEAT_TIERS.map((tier) => (
        <span key={tier} className="flex items-center gap-1.5">
          <span
            className="size-3.5 rounded-[3px] border"
            style={{ borderColor: TIER_CHART_VAR[tier], color: TIER_CHART_VAR[tier] }}
          />
          <span className="font-medium">{TIER_LABEL[tier]}</span>
          <span className="text-muted-foreground">{formatINR(prices[tier])}</span>
        </span>
      ))}
      <span className="flex items-center gap-1.5">
        <span className="size-3.5 rounded-[3px] bg-primary" />
        <span className="font-medium">Selected</span>
      </span>
      <span className="flex items-center gap-1.5">
        <span className="size-3.5 rounded-[3px] bg-muted" />
        <span className="text-muted-foreground">Sold</span>
      </span>
    </div>
  )
}
