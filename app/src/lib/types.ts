// Domain types for Marquee — the movie ticket booking app.

export const SEAT_TIERS = ['recliner', 'premium', 'standard'] as const
export type SeatTier = (typeof SEAT_TIERS)[number]

export const SEAT_KINDS = ['seat', 'aisle', 'blocked'] as const
export type SeatKind = (typeof SEAT_KINDS)[number]

export const MOVIE_FORMATS = ['2D', '3D', 'IMAX'] as const
export type MovieFormat = (typeof MOVIE_FORMATS)[number]

export const MOVIE_STATUSES = ['now-showing', 'coming-soon'] as const
export type MovieStatus = (typeof MOVIE_STATUSES)[number]

export const BOOKING_STATUSES = ['confirmed', 'cancelled', 'completed'] as const
export type BookingStatus = (typeof BOOKING_STATUSES)[number]

export type CastMember = {
  name: string
  role: string
  photoUrl: string
}

export type Movie = {
  id: string
  title: string
  certification: string
  runtimeMinutes: number
  genres: string[]
  languages: string[]
  formats: MovieFormat[]
  rating: number
  releaseDate: string
  status: MovieStatus
  synopsis: string
  posterUrl: string
  backdropUrl: string
  accentColor: string
  cast: CastMember[]
}

export type LayoutSeat = {
  seatNumber: number
  tier: SeatTier
  kind: SeatKind
}

export type SeatRow = {
  label: string
  seats: LayoutSeat[]
}

export type SeatLayout = {
  rows: SeatRow[]
}

export type Hall = {
  hallId: string
  name: string
  format: MovieFormat
  layoutId: string
}

export type Cinema = {
  id: string
  name: string
  area: string
  city: string
  amenities: string[]
  halls: Hall[]
}

export type PriceByTier = Record<SeatTier, number>

export type Showtime = {
  id: string
  movieId: string
  cinemaId: string
  hallId: string
  date: string // yyyy-MM-dd
  startTime: string // HH:mm
  format: MovieFormat
  basePriceByTier: PriceByTier
  occupiedSeats: string[] // seatIds e.g. "A5"
}

export type BookedSeat = {
  seatId: string
  tier: SeatTier
  price: number
}

export type Contact = {
  name: string
  email: string
  phone: string
}

export type Booking = {
  bookingRef: string
  movieId: string
  cinemaId: string
  hallId: string
  showtimeId: string
  date: string
  startTime: string
  seats: BookedSeat[]
  subtotal: number
  convenienceFee: number
  taxes: number
  discount: number
  total: number
  contact: Contact
  status: BookingStatus
  createdAt: string
}

export const PROMO_TYPES = ['flat', 'percent'] as const
export type PromoType = (typeof PROMO_TYPES)[number]

export type PromoCode = {
  code: string
  type: PromoType
  value: number
  minTotal: number
  description: string
}
