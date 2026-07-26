import { MapPin } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { QrBlock } from '@/components/qr-block'
import { getCinema, getHall } from '@/lib/seed/cinemas'
import { MOVIES } from '@/lib/seed/movies'
import { formatShowDate, to12Hour } from '@/lib/format'
import { formatINR, groupSeatsByTier, TIER_LABEL } from '@/lib/pricing'
import { cn } from '@/lib/utils'
import type { Booking, BookingStatus } from '@/lib/types'

const STATUS_STYLES: Record<BookingStatus, string> = {
  confirmed: 'bg-primary/15 text-primary',
  completed: 'bg-muted text-muted-foreground',
  cancelled: 'bg-destructive/15 text-destructive',
}

export function TicketPass({ booking }: { booking: Booking }) {
  const movie = MOVIES.find((m) => m.id === booking.movieId)
  const cinema = getCinema(booking.cinemaId)
  const hall = getHall(booking.cinemaId, booking.hallId)
  const groups = groupSeatsByTier(booking.seats)
  const seatLabels = booking.seats
    .map((s) => s.seatId)
    .sort()
    .join(', ')

  return (
    <div className="overflow-hidden rounded-md border border-border bg-card">
      <div className="flex flex-col gap-4 p-5 sm:flex-row">
        {movie && (
          <img
            src={movie.posterUrl}
            alt={`${movie.title} poster`}
            className="aspect-[2/3] w-24 shrink-0 rounded-md object-cover"
          />
        )}
        <div className="flex flex-1 flex-col gap-2">
          <div className="flex items-start justify-between gap-2">
            <h2 className="font-heading text-2xl font-bold uppercase leading-tight">
              {movie?.title ?? 'Movie'}
            </h2>
            <Badge className={cn('capitalize', STATUS_STYLES[booking.status])}>
              {booking.status}
            </Badge>
          </div>
          <p className="flex items-center gap-1 text-sm text-muted-foreground">
            <MapPin className="size-3.5" /> {cinema?.name} · {hall?.name}
          </p>
          <p className="text-sm text-muted-foreground">
            {formatShowDate(booking.date)} · {to12Hour(booking.startTime)}
          </p>
          <div className="mt-1 flex flex-wrap gap-1.5">
            {groups.map((g) => (
              <Badge key={g.tier} variant="outline">
                {TIER_LABEL[g.tier]} × {g.seats.length}
              </Badge>
            ))}
          </div>
        </div>
      </div>

      <div className="relative border-t border-dashed border-border">
        <span className="absolute -left-3 -top-3 size-6 rounded-full bg-background" />
        <span className="absolute -right-3 -top-3 size-6 rounded-full bg-background" />
      </div>

      <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-3">
          <div>
            <p className="text-xs uppercase tracking-wide text-muted-foreground">
              Seats
            </p>
            <p className="font-heading text-lg font-bold">{seatLabels}</p>
          </div>
          <div className="flex gap-6">
            <div>
              <p className="text-xs uppercase tracking-wide text-muted-foreground">
                Booking ref
              </p>
              <p className="font-mono text-sm font-semibold tracking-wider">
                {booking.bookingRef}
              </p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wide text-muted-foreground">
                Paid
              </p>
              <p className="font-heading text-lg font-bold">
                {formatINR(booking.total)}
              </p>
            </div>
          </div>
        </div>
        <QrBlock value={booking.bookingRef} className="self-center" />
      </div>
    </div>
  )
}
