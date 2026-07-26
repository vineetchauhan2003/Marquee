import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Booking, BookedSeat, Contact } from '@/lib/types'
import { MOVIES } from '@/lib/seed/movies'
import { computeBreakdown } from '@/lib/pricing'
import { addDays, format, subDays } from 'date-fns'

export const CITIES = ['Mumbai', 'Bengaluru', 'Delhi'] as const
export type City = (typeof CITIES)[number]
export type ThemeMode = 'dark' | 'light'

// The current in-progress selection carried between seat map and checkout.
export type Selection = {
  showtimeId: string
  movieId: string
  cinemaId: string
  hallId: string
  date: string
  startTime: string
  seats: BookedSeat[]
}

function makeRef(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let out = 'MQ-'
  for (let i = 0; i < 6; i++) out += chars[Math.floor(Math.random() * chars.length)]
  return out
}

function seedBookings(): Booking[] {
  const today = new Date()
  const contact: Contact = {
    name: 'You',
    email: 'you@example.com',
    phone: '9876543210',
  }
  const specs: {
    ref: string
    movieId: string
    cinemaId: string
    hallId: string
    dayOffset: number
    startTime: string
    seats: BookedSeat[]
    completed?: boolean
    cancelled?: boolean
  }[] = [
    {
      ref: 'MQ-K7P2QX',
      movieId: 'mv-eclipse-run',
      cinemaId: 'cn-aurora-bandra',
      hallId: 'h-aurora-1',
      dayOffset: 2,
      startTime: '19:45',
      seats: [
        { seatId: 'H8', tier: 'premium', price: 480 },
        { seatId: 'H9', tier: 'premium', price: 480 },
      ],
    },
    {
      ref: 'MQ-M4T9RB',
      movieId: 'mv-cinder-crown',
      cinemaId: 'cn-cine-koramangala',
      hallId: 'h-cine-1',
      dayOffset: 4,
      startTime: '16:30',
      seats: [
        { seatId: 'M3', tier: 'recliner', price: 780 },
        { seatId: 'M4', tier: 'recliner', price: 780 },
      ],
    },
    {
      ref: 'MQ-B2N5WD',
      movieId: 'mv-the-long-inning',
      cinemaId: 'cn-metro-lower-parel',
      hallId: 'h-metro-1',
      dayOffset: -6,
      startTime: '13:00',
      seats: [
        { seatId: 'D5', tier: 'standard', price: 220 },
        { seatId: 'D6', tier: 'standard', price: 220 },
        { seatId: 'D7', tier: 'standard', price: 220 },
      ],
      completed: true,
    },
    {
      ref: 'MQ-Z9C1LP',
      movieId: 'mv-neon-harvest',
      cinemaId: 'cn-riviera-andheri',
      hallId: 'h-riviera-2',
      dayOffset: -3,
      startTime: '22:30',
      seats: [{ seatId: 'F10', tier: 'premium', price: 520 }],
      completed: true,
    },
    {
      ref: 'MQ-Q5X8VT',
      movieId: 'mv-glasshouse',
      cinemaId: 'cn-galaxy-indiranagar',
      hallId: 'h-galaxy-1',
      dayOffset: 5,
      startTime: '22:30',
      seats: [
        { seatId: 'C4', tier: 'standard', price: 250 },
        { seatId: 'C5', tier: 'standard', price: 250 },
      ],
      cancelled: true,
    },
  ]

  return specs.map((s): Booking => {
    const date =
      s.dayOffset >= 0
        ? format(addDays(today, s.dayOffset), 'yyyy-MM-dd')
        : format(subDays(today, -s.dayOffset), 'yyyy-MM-dd')
    const b = computeBreakdown(s.seats, null)
    return {
      bookingRef: s.ref,
      movieId: s.movieId,
      cinemaId: s.cinemaId,
      hallId: s.hallId,
      showtimeId: `seed-${s.ref}`,
      date,
      startTime: s.startTime,
      seats: s.seats,
      subtotal: b.subtotal,
      convenienceFee: b.convenienceFee,
      taxes: b.taxes,
      discount: b.discount,
      total: b.total,
      contact,
      status: s.cancelled ? 'cancelled' : s.completed ? 'completed' : 'confirmed',
      createdAt: new Date().toISOString(),
    }
  })
}

type StoreState = {
  city: City
  theme: ThemeMode
  bookings: Booking[]
  // Extra occupied seats per showtime from in-app bookings, keyed by showtimeId.
  occupancy: Record<string, string[]>
  selection: Selection | null
  contact: Contact

  setCity: (city: City) => void
  toggleTheme: () => void
  setSelection: (selection: Selection | null) => void
  setContact: (contact: Contact) => void
  addOccupied: (showtimeId: string, seatIds: string[]) => void
  removeOccupied: (showtimeId: string, seatIds: string[]) => void
  createBooking: (input: Omit<Booking, 'bookingRef' | 'status' | 'createdAt'>) => Booking
  cancelBooking: (bookingRef: string) => void
}

const STORAGE_KEY = 'marquee-store-v1'

export const useStore = create<StoreState>()(
  persist(
    (set, get) => ({
      city: 'Mumbai',
      theme: 'dark',
      bookings: seedBookings(),
      occupancy: {},
      selection: null,
      contact: { name: '', email: '', phone: '' },

      setCity: (city) => set({ city }),
      toggleTheme: () =>
        set((s) => ({ theme: s.theme === 'dark' ? 'light' : 'dark' })),
      setSelection: (selection) => set({ selection }),
      setContact: (contact) => set({ contact }),

      addOccupied: (showtimeId, seatIds) =>
        set((s) => ({
          occupancy: {
            ...s.occupancy,
            [showtimeId]: Array.from(
              new Set([...(s.occupancy[showtimeId] ?? []), ...seatIds]),
            ),
          },
        })),

      removeOccupied: (showtimeId, seatIds) =>
        set((s) => ({
          occupancy: {
            ...s.occupancy,
            [showtimeId]: (s.occupancy[showtimeId] ?? []).filter(
              (id) => !seatIds.includes(id),
            ),
          },
        })),

      createBooking: (input) => {
        const booking: Booking = {
          ...input,
          bookingRef: makeRef(),
          status: 'confirmed',
          createdAt: new Date().toISOString(),
        }
        set((s) => ({ bookings: [booking, ...s.bookings] }))
        get().addOccupied(
          input.showtimeId,
          input.seats.map((seat) => seat.seatId),
        )
        return booking
      },

      cancelBooking: (bookingRef) => {
        const booking = get().bookings.find((b) => b.bookingRef === bookingRef)
        if (!booking) return
        set((s) => ({
          bookings: s.bookings.map((b) =>
            b.bookingRef === bookingRef ? { ...b, status: 'cancelled' } : b,
          ),
        }))
        get().removeOccupied(
          booking.showtimeId,
          booking.seats.map((seat) => seat.seatId),
        )
      },
    }),
    {
      name: STORAGE_KEY,
      partialize: (s) => ({
        city: s.city,
        theme: s.theme,
        bookings: s.bookings,
        occupancy: s.occupancy,
        contact: s.contact,
      }),
    },
  ),
)

// MOVIES referenced to keep import used for potential future seed expansion.
export const SEED_MOVIE_COUNT = MOVIES.length
