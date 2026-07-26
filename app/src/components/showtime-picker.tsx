import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { MapPin } from 'lucide-react'
import { addDays, format } from 'date-fns'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { useShowtimesForMovie, useOccupiedSeats } from '@/data'
import { useLayout } from '@/data'
import { getHall } from '@/lib/seed/cinemas'
import { useStore } from '@/lib/store'
import { formatDayShort, formatDayNum, to12Hour } from '@/lib/format'
import { formatINR } from '@/lib/pricing'
import type { Cinema, Showtime } from '@/lib/types'

const WINDOW_DAYS = 7

function useDateStrip(): string[] {
  return useMemo(() => {
    const today = new Date()
    return Array.from({ length: WINDOW_DAYS }, (_, i) =>
      format(addDays(today, i), 'yyyy-MM-dd'),
    )
  }, [])
}

export function ShowtimePicker({ movieId }: { movieId: string }) {
  const dates = useDateStrip()
  const [selectedDate, setSelectedDate] = useState(dates[0])
  const city = useStore((s) => s.city)
  const groups = useShowtimesForMovie(movieId, selectedDate, city)

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h2 className="font-heading text-2xl font-extrabold uppercase tracking-tight">
          Book tickets
        </h2>
        <p className="text-sm text-muted-foreground">
          Showtimes in {city}. Change your city from the top bar.
        </p>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {dates.map((date) => {
          const isActive = date === selectedDate
          return (
            <button
              key={date}
              type="button"
              onClick={() => setSelectedDate(date)}
              aria-pressed={isActive}
              className={cn(
                'flex min-w-[64px] flex-col items-center rounded-md border px-3 py-2 transition-colors',
                isActive
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'border-border text-muted-foreground hover:border-primary/50 hover:text-foreground',
              )}
            >
              <span className="text-xs font-medium uppercase">
                {formatDayShort(date)}
              </span>
              <span className="font-heading text-xl font-bold">
                {formatDayNum(date)}
              </span>
            </button>
          )
        })}
      </div>

      {groups.length === 0 ? (
        <div className="rounded-md border border-dashed border-border py-12 text-center">
          <p className="font-semibold">No shows on this date</p>
          <p className="text-sm text-muted-foreground">
            Try another day above, or switch your city.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {groups.map(({ cinema, showtimes }) => (
            <CinemaBlock key={cinema.id} cinema={cinema} showtimes={showtimes} />
          ))}
        </div>
      )}
    </div>
  )
}

function CinemaBlock({
  cinema,
  showtimes,
}: {
  cinema: Cinema
  showtimes: Showtime[]
}) {
  return (
    <div className="rounded-md border border-border p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-semibold">{cinema.name}</h3>
          <p className="flex items-center gap-1 text-sm text-muted-foreground">
            <MapPin className="size-3.5" /> {cinema.area}
          </p>
        </div>
        <div className="flex flex-wrap gap-1">
          {cinema.amenities.map((a) => (
            <Badge key={a} variant="outline" className="text-[10px]">
              {a}
            </Badge>
          ))}
        </div>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        {showtimes.map((st) => (
          <ShowtimeChip key={st.id} showtime={st} cinema={cinema} />
        ))}
      </div>
    </div>
  )
}

function ShowtimeChip({
  showtime,
  cinema,
}: {
  showtime: Showtime
  cinema: Cinema
}) {
  const navigate = useNavigate()
  const hall = getHall(cinema.id, showtime.hallId)
  const layout = useLayout(hall?.layoutId)
  const occupied = useOccupiedSeats(showtime)

  const totalSeats = useMemo(() => {
    if (!layout) return 0
    return layout.rows.reduce(
      (sum, r) => sum + r.seats.filter((s) => s.kind === 'seat').length,
      0,
    )
  }, [layout])

  const isSoldOut = totalSeats > 0 && occupied.size >= totalSeats
  const lowest = Math.min(...Object.values(showtime.basePriceByTier))

  return (
    <button
      type="button"
      disabled={isSoldOut}
      onClick={() => navigate(`/book/${showtime.id}`)}
      className={cn(
        'flex min-w-[92px] flex-col items-start gap-0.5 rounded-md border px-3 py-2 text-left transition-colors',
        isSoldOut
          ? 'cursor-not-allowed border-border bg-muted/40 text-muted-foreground'
          : 'border-border hover:border-primary hover:bg-primary/5',
      )}
      aria-label={`${to12Hour(showtime.startTime)} ${showtime.format} at ${hall?.name}${isSoldOut ? ', sold out' : ''}`}
    >
      <span className="text-sm font-semibold text-foreground">
        {to12Hour(showtime.startTime)}
      </span>
      <span className="text-[11px] text-muted-foreground">
        {showtime.format} · {hall?.name}
      </span>
      <span className="text-[11px] font-medium">
        {isSoldOut ? 'Sold out' : `from ${formatINR(lowest)}`}
      </span>
    </button>
  )
}

