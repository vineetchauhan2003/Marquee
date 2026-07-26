import { useEffect, useRef } from 'react'
import { Link, useParams } from 'react-router-dom'
import { CheckCircle2, Download, Film, Ticket } from 'lucide-react'
import { toast } from 'sonner'
import { TicketPass } from '@/components/ticket-pass'
import { Button } from '@/components/ui/button'
import { useStore } from '@/lib/store'

export default function Confirmation() {
  const { bookingRef } = useParams()
  const booking = useStore((s) =>
    s.bookings.find((b) => b.bookingRef === bookingRef),
  )
  const toasted = useRef(false)

  useEffect(() => {
    if (booking && !toasted.current) {
      toasted.current = true
      toast.success('Booking confirmed — enjoy the show!')
    }
  }, [booking])

  if (!booking) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3 text-center">
        <Ticket className="size-12 text-muted-foreground" />
        <h1 className="font-heading text-3xl font-bold uppercase">
          Ticket not found
        </h1>
        <p className="text-muted-foreground">
          We couldn’t find a booking with that reference.
        </p>
        <Button asChild>
          <Link to="/bookings">View my bookings</Link>
        </Button>
      </div>
    )
  }

  return (
    <div className="mx-auto flex max-w-xl flex-col gap-6">
      <div className="flex flex-col items-center gap-2 text-center">
        <span className="grid size-12 place-items-center rounded-full bg-primary/15 text-primary">
          <CheckCircle2 className="size-7" />
        </span>
        <h1 className="font-heading text-3xl font-extrabold uppercase tracking-tight">
          You’re all set
        </h1>
        <p className="text-muted-foreground">
          Your seats are booked. Show this ticket at the entrance.
        </p>
      </div>

      <TicketPass booking={booking} />

      <div className="flex flex-wrap justify-center gap-3">
        <Button variant="outline" onClick={() => window.print()}>
          <Download className="size-4" /> Download
        </Button>
        <Button variant="outline" asChild>
          <Link to="/bookings">
            <Ticket className="size-4" /> My bookings
          </Link>
        </Button>
        <Button asChild>
          <Link to="/">
            <Film className="size-4" /> Book another
          </Link>
        </Button>
      </div>
    </div>
  )
}
