import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Armchair } from 'lucide-react'
import { toast } from 'sonner'
import {
  useShowtime,
  useLayout,
  useOccupiedSeats,
  useMovie,
  getCinema,
  getHall,
} from '@/data'
import { SeatMap, SeatLegend } from '@/components/seat-map'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { useStore } from '@/lib/store'
import { PARTY_SIZE_MAX } from '@/lib/seed/showtimes'
import { formatINR } from '@/lib/pricing'
import { formatShowDate, to12Hour } from '@/lib/format'
import type { BookedSeat, SeatTier } from '@/lib/types'

export default function SeatSelection() {
  const { showtimeId } = useParams()
  const navigate = useNavigate()
  const showtime = useShowtime(showtimeId)
  const { movie } = useMovie(showtime?.movieId)
  const cinema = showtime ? getCinema(showtime.cinemaId) : undefined
  const hall = showtime ? getHall(showtime.cinemaId, showtime.hallId) : undefined
  const layout = useLayout(hall?.layoutId)
  const occupied = useOccupiedSeats(showtime)
  const setSelection = useStore((s) => s.setSelection)

  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
  const [tierById, setTierById] = useState<Record<string, SeatTier>>({})

  const selectedSeats: BookedSeat[] = useMemo(() => {
    if (!showtime) return []
    return Array.from(selectedIds).map((seatId) => {
      const tier = tierById[seatId] ?? 'standard'
      return { seatId, tier, price: showtime.basePriceByTier[tier] }
    })
  }, [selectedIds, tierById, showtime])

  const total = selectedSeats.reduce((sum, s) => sum + s.price, 0)

  if (!showtime || !movie || !cinema || !hall) {
    return <SeatSkeleton />
  }

  if (!layout) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3 text-center">
        <p className="text-lg font-semibold">Couldn’t load this hall</p>
        <Button onClick={() => navigate(-1)}>Go back</Button>
      </div>
    )
  }

  function handleToggle(seatId: string, tier: SeatTier) {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      if (next.has(seatId)) {
        next.delete(seatId)
        return next
      }
      if (next.size >= PARTY_SIZE_MAX) {
        toast.warning(`You can pick up to ${PARTY_SIZE_MAX} seats per booking`)
        return prev
      }
      next.add(seatId)
      setTierById((t) => ({ ...t, [seatId]: tier }))
      return next
    })
  }

  function handleProceed() {
    if (selectedSeats.length === 0 || !showtime) return
    setSelection({
      showtimeId: showtime.id,
      movieId: showtime.movieId,
      cinemaId: showtime.cinemaId,
      hallId: showtime.hallId,
      date: showtime.date,
      startTime: showtime.startTime,
      seats: selectedSeats,
    })
    navigate('/checkout')
  }

  const seatLabels = Array.from(selectedIds).sort().join(', ')

  return (
    <div className="flex flex-col gap-6 pb-24">
      <div className="flex flex-col gap-3">
        <Button asChild variant="ghost" size="sm" className="-ml-2 w-fit">
          <Link to={`/movies/${movie.id}`}>
            <ArrowLeft className="size-4" /> Change showtime
          </Link>
        </Button>
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h1 className="font-heading text-3xl font-extrabold uppercase tracking-tight">
            {movie.title}
          </h1>
          <p className="text-sm text-muted-foreground">
            {cinema.name} · {hall.name} · {formatShowDate(showtime.date)} ·{' '}
            {to12Hour(showtime.startTime)}
          </p>
        </div>
      </div>

      <SeatLegend prices={showtime.basePriceByTier} />

      <SeatMap
        layout={layout}
        occupied={occupied}
        selected={selectedIds}
        onToggle={handleToggle}
      />

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-background/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-md bg-muted">
              <Armchair className="size-5 text-primary" />
            </span>
            <div>
              <p className="text-sm font-semibold">
                {selectedIds.size === 0
                  ? 'No seats selected'
                  : `${selectedIds.size} seat${selectedIds.size > 1 ? 's' : ''}`}
              </p>
              <p className="max-w-[50vw] truncate text-xs text-muted-foreground">
                {seatLabels || 'Tap a seat on the map to begin'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-xs text-muted-foreground">Total</p>
              <p className="font-heading text-xl font-bold">{formatINR(total)}</p>
            </div>
            <Button
              size="lg"
              disabled={selectedIds.size === 0}
              onClick={handleProceed}
            >
              Proceed
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}

function SeatSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      <Skeleton className="h-8 w-64" />
      <Skeleton className="h-12 w-full" />
      <div className="flex flex-col items-center gap-2">
        {Array.from({ length: 10 }).map((_, i) => (
          <Skeleton key={i} className="h-7 w-3/4" />
        ))}
      </div>
    </div>
  )
}
