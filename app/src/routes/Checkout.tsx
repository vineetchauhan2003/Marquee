import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CreditCard, LoaderCircle, Smartphone, Tag, Wallet } from 'lucide-react'
import { toast } from 'sonner'
import { useMovie, getCinema, getHall } from '@/data'
import { OrderSummary } from '@/components/order-summary'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card } from '@/components/ui/card'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { cn } from '@/lib/utils'
import { useStore } from '@/lib/store'
import { computeBreakdown } from '@/lib/pricing'
import { findPromo } from '@/lib/seed/showtimes'
import { formatShowDate, to12Hour } from '@/lib/format'
import type { Contact, PromoCode } from '@/lib/types'

const PROCESSING_MS = 1500
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PHONE_RE = /^\d{10}$/

const PAYMENT_METHODS = [
  { id: 'card', label: 'Card', icon: CreditCard },
  { id: 'upi', label: 'UPI', icon: Smartphone },
  { id: 'wallet', label: 'Wallet', icon: Wallet },
] as const
type PaymentMethod = (typeof PAYMENT_METHODS)[number]['id']

export default function Checkout() {
  const navigate = useNavigate()
  const selection = useStore((s) => s.selection)
  const storedContact = useStore((s) => s.contact)
  const setContact = useStore((s) => s.setContact)
  const createBooking = useStore((s) => s.createBooking)

  const { movie } = useMovie(selection?.movieId)
  const cinema = selection ? getCinema(selection.cinemaId) : undefined
  const hall = selection ? getHall(selection.cinemaId, selection.hallId) : undefined

  const [contact, setLocalContact] = useState<Contact>(storedContact)
  const [method, setMethod] = useState<PaymentMethod>('card')
  const [promoInput, setPromoInput] = useState('')
  const [promo, setPromo] = useState<PromoCode | null>(null)
  const [promoError, setPromoError] = useState('')
  const [processing, setProcessing] = useState(false)

  useEffect(() => {
    if (!selection) {
      toast.info('Select seats before checkout')
      navigate('/')
    }
  }, [selection, navigate])

  const breakdown = useMemo(
    () => computeBreakdown(selection?.seats ?? [], promo),
    [selection, promo],
  )

  if (!selection || !movie || !cinema || !hall) return null
  const sel = selection

  const emailValid = EMAIL_RE.test(contact.email)
  const phoneValid = PHONE_RE.test(contact.phone)
  const nameValid = contact.name.trim().length >= 2
  const formValid = emailValid && phoneValid && nameValid

  function handleApplyPromo() {
    const found = findPromo(promoInput)
    if (!found) {
      setPromo(null)
      setPromoError('That code isn’t valid.')
      return
    }
    const preTax = breakdown.subtotal + breakdown.convenienceFee
    if (preTax < found.minTotal) {
      setPromo(null)
      setPromoError(`Spend ₹${found.minTotal}+ to use ${found.code}.`)
      return
    }
    setPromo(found)
    setPromoError('')
    toast.success(`${found.code} applied — ${found.description}`)
  }

  function handlePay() {
    if (!formValid || processing) return
    setProcessing(true)
    setContact(contact)
    window.setTimeout(() => {
      const booking = createBooking({
        movieId: sel.movieId,
        cinemaId: sel.cinemaId,
        hallId: sel.hallId,
        showtimeId: sel.showtimeId,
        date: sel.date,
        startTime: sel.startTime,
        seats: sel.seats,
        subtotal: breakdown.subtotal,
        convenienceFee: breakdown.convenienceFee,
        taxes: breakdown.taxes,
        discount: breakdown.discount,
        total: breakdown.total,
        contact,
      })
      navigate(`/ticket/${booking.bookingRef}`)
    }, PROCESSING_MS)
  }

  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-heading text-3xl font-extrabold uppercase tracking-tight">
        Checkout
      </h1>

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="flex flex-col gap-6">
          <section className="flex flex-col gap-4">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
              Contact details
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                id="name"
                label="Full name"
                value={contact.name}
                onChange={(v) => setLocalContact({ ...contact, name: v })}
                placeholder="Your name"
                error={contact.name.length > 0 && !nameValid ? 'Enter your name' : ''}
              />
              <Field
                id="phone"
                label="Phone"
                value={contact.phone}
                onChange={(v) =>
                  setLocalContact({ ...contact, phone: v.replace(/\D/g, '').slice(0, 10) })
                }
                placeholder="10-digit mobile"
                inputMode="numeric"
                error={contact.phone.length > 0 && !phoneValid ? 'Enter a 10-digit number' : ''}
              />
              <div className="sm:col-span-2">
                <Field
                  id="email"
                  label="Email"
                  type="email"
                  value={contact.email}
                  onChange={(v) => setLocalContact({ ...contact, email: v })}
                  placeholder="you@example.com"
                  error={contact.email.length > 0 && !emailValid ? 'Enter a valid email' : ''}
                />
              </div>
            </div>
          </section>

          <section className="flex flex-col gap-4">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
              Payment method
            </h2>
            <RadioGroup
              value={method}
              onValueChange={(v) => setMethod(v as PaymentMethod)}
              className="grid grid-cols-3 gap-3"
            >
              {PAYMENT_METHODS.map((m) => (
                <Label
                  key={m.id}
                  htmlFor={`pay-${m.id}`}
                  className={cn(
                    'flex cursor-pointer flex-col items-center gap-2 rounded-md border p-4 transition-colors',
                    method === m.id
                      ? 'border-primary bg-primary/5'
                      : 'border-border hover:border-primary/50',
                  )}
                >
                  <RadioGroupItem id={`pay-${m.id}`} value={m.id} className="sr-only" />
                  <m.icon className="size-5 text-primary" />
                  <span className="text-sm font-medium">{m.label}</span>
                </Label>
              ))}
            </RadioGroup>
            {method === 'card' && (
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <Field id="card" label="Card number" value="" onChange={() => {}} placeholder="4242 4242 4242 4242" inputMode="numeric" />
                </div>
                <Field id="expiry" label="Expiry" value="" onChange={() => {}} placeholder="MM/YY" />
                <Field id="cvv" label="CVV" value="" onChange={() => {}} placeholder="123" inputMode="numeric" />
              </div>
            )}
            {method === 'upi' && (
              <Field id="upi" label="UPI ID" value="" onChange={() => {}} placeholder="name@bank" />
            )}
            {method === 'wallet' && (
              <p className="rounded-md border border-border p-4 text-sm text-muted-foreground">
                Your wallet balance covers this booking. Tap Pay to confirm.
              </p>
            )}
            <p className="text-xs text-muted-foreground">
              This is a demo — no real payment is processed.
            </p>
          </section>
        </div>

        <aside className="flex flex-col gap-4">
          <Card className="flex flex-col gap-4 p-5">
            <div>
              <h2 className="font-heading text-xl font-bold uppercase leading-tight">
                {movie.title}
              </h2>
              <p className="text-sm text-muted-foreground">
                {cinema.name} · {hall.name}
              </p>
              <p className="text-sm text-muted-foreground">
                {formatShowDate(selection.date)} · {to12Hour(selection.startTime)}
              </p>
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="promo" className="text-xs uppercase tracking-wide text-muted-foreground">
                Promo code
              </Label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Tag className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="promo"
                    value={promoInput}
                    onChange={(e) => {
                      setPromoInput(e.target.value.toUpperCase())
                      setPromoError('')
                    }}
                    placeholder="e.g. FIRST50"
                    className="pl-9 uppercase"
                  />
                </div>
                <Button variant="outline" onClick={handleApplyPromo}>
                  Apply
                </Button>
              </div>
              {promoError && (
                <p className="text-xs text-destructive">{promoError}</p>
              )}
              {promo && !promoError && (
                <p className="text-xs text-primary">{promo.description} applied</p>
              )}
            </div>

            <OrderSummary
              seats={selection.seats}
              breakdown={breakdown}
              promoLabel={promo?.code}
            />

            <Button size="lg" disabled={!formValid || processing} onClick={handlePay}>
              {processing ? (
                <>
                  <LoaderCircle className="size-4 animate-spin" /> Processing…
                </>
              ) : (
                `Pay ${new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(breakdown.total)}`
              )}
            </Button>
            {!formValid && (
              <p className="text-center text-xs text-muted-foreground">
                Fill in your contact details to continue.
              </p>
            )}
          </Card>
        </aside>
      </div>
    </div>
  )
}

function Field({
  id,
  label,
  value,
  onChange,
  placeholder,
  type = 'text',
  inputMode,
  error,
}: {
  id: string
  label: string
  value: string
  onChange: (v: string) => void
  placeholder?: string
  type?: string
  inputMode?: 'numeric' | 'text' | 'email'
  error?: string
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        type={type}
        inputMode={inputMode}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-invalid={!!error}
      />
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  )
}
