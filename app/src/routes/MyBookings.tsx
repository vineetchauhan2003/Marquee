import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { CalendarX2, Film, MapPin, Ticket } from 'lucide-react'
import { toast } from 'sonner'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { useStore } from '@/lib/store'
import { getCinema } from '@/lib/seed/cinemas'
import { MOVIES } from '@/lib/seed/movies'
import { formatShowDate, to12Hour, isPastShow } from '@/lib/format'
import { formatINR } from '@/lib/pricing'
import { cn } from '@/lib/utils'
import type { Booking, BookingStatus } from '@/lib/types'

const STATUS_STYLES: Record<BookingStatus, string> = {
  confirmed: 'bg-primary/15 text-primary',
  completed: 'bg-muted text-muted-foreground',
  cancelled: 'bg-destructive/15 text-destructive',
}

export default function MyBookings() {
  const bookings = useStore((s) => s.bookings)

  const { upcoming, past } = useMemo(() => {
    const up: Booking[] = []
    const pa: Booking[] = []
    for (const b of bookings) {
      if (b.status === 'confirmed' && !isPastShow(b.date)) up.push(b)
      else pa.push(b)
    }
    const byDate = (a: Booking, b: Booking) => a.date.localeCompare(b.date)
    up.sort(byDate)
    pa.sort((a, b) => b.date.localeCompare(a.date))
    return { upcoming: up, past: pa }
  }, [bookings])

  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-heading text-3xl font-extrabold uppercase tracking-tight">
        My Bookings
      </h1>

      <Tabs defaultValue="upcoming">
        <TabsList>
          <TabsTrigger value="upcoming">Upcoming ({upcoming.length})</TabsTrigger>
          <TabsTrigger value="past">Past ({past.length})</TabsTrigger>
        </TabsList>
        <TabsContent value="upcoming" className="mt-5">
          {upcoming.length === 0 ? (
            <EmptyBookings label="No upcoming bookings" />
          ) : (
            <BookingList bookings={upcoming} cancellable />
          )}
        </TabsContent>
        <TabsContent value="past" className="mt-5">
          {past.length === 0 ? (
            <EmptyBookings label="No past bookings yet" />
          ) : (
            <BookingList bookings={past} />
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}

function BookingList({
  bookings,
  cancellable,
}: {
  bookings: Booking[]
  cancellable?: boolean
}) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {bookings.map((b) => (
        <BookingCard key={b.bookingRef} booking={b} cancellable={cancellable} />
      ))}
    </div>
  )
}

function BookingCard({
  booking,
  cancellable,
}: {
  booking: Booking
  cancellable?: boolean
}) {
  const cancelBooking = useStore((s) => s.cancelBooking)
  const [open, setOpen] = useState(false)
  const movie = MOVIES.find((m) => m.id === booking.movieId)
  const cinema = getCinema(booking.cinemaId)
  const seatLabels = booking.seats.map((s) => s.seatId).sort().join(', ')

  function handleCancel() {
    cancelBooking(booking.bookingRef)
    setOpen(false)
    toast.success('Booking cancelled — seats released')
  }

  return (
    <Card className="flex gap-4 p-4">
      {movie && (
        <img
          src={movie.posterUrl}
          alt={`${movie.title} poster`}
          className="aspect-[2/3] w-20 shrink-0 rounded-md object-cover"
        />
      )}
      <div className="flex flex-1 flex-col gap-1.5">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-heading text-lg font-bold uppercase leading-tight">
            {movie?.title}
          </h3>
          <Badge className={cn('capitalize', STATUS_STYLES[booking.status])}>
            {booking.status}
          </Badge>
        </div>
        <p className="flex items-center gap-1 text-xs text-muted-foreground">
          <MapPin className="size-3" /> {cinema?.name}
        </p>
        <p className="text-xs text-muted-foreground">
          {formatShowDate(booking.date)} · {to12Hour(booking.startTime)}
        </p>
        <p className="text-xs">
          <span className="text-muted-foreground">Seats: </span>
          {seatLabels}
        </p>
        <div className="mt-auto flex items-center justify-between pt-2">
          <span className="font-heading text-base font-bold">
            {formatINR(booking.total)}
          </span>
          <div className="flex gap-2">
            <Button asChild variant="ghost" size="sm">
              <Link to={`/ticket/${booking.bookingRef}`}>View ticket</Link>
            </Button>
            {cancellable && (
              <AlertDialog open={open} onOpenChange={setOpen}>
                <AlertDialogTrigger asChild>
                  <Button variant="outline" size="sm">
                    Cancel
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Cancel this booking?</AlertDialogTitle>
                    <AlertDialogDescription>
                      Your seats ({seatLabels}) will be released and made available
                      to others. This can’t be undone.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Keep booking</AlertDialogCancel>
                    <AlertDialogAction onClick={handleCancel}>
                      Cancel booking
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            )}
          </div>
        </div>
      </div>
    </Card>
  )
}

function EmptyBookings({ label }: { label: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-md border border-dashed border-border py-16 text-center">
      <span className="grid size-12 place-items-center rounded-full bg-muted">
        {label.includes('past') ? (
          <CalendarX2 className="size-6 text-muted-foreground" />
        ) : (
          <Ticket className="size-6 text-muted-foreground" />
        )}
      </span>
      <p className="text-lg font-semibold">{label}</p>
      <p className="max-w-sm text-muted-foreground">
        When you book a show, your tickets will appear here.
      </p>
      <Button asChild>
        <Link to="/">
          <Film className="size-4" /> Browse movies
        </Link>
      </Button>
    </div>
  )
}
