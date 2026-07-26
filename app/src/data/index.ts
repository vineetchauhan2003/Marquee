// Data layer — all reads of the seeded catalog + derived live data go through here.
// This is a local (localStorage) app: static seed data plus store-backed overrides.
import { useMemo } from 'react'
import { useData } from '@/lib/data'
import { MOVIES } from '@/lib/seed/movies'
import { CINEMAS, getCinema, getHall } from '@/lib/seed/cinemas'
import { buildShowtimes, PROMO_CODES } from '@/lib/seed/showtimes'
import { getLayout } from '@/lib/seed/layouts'
import { useStore } from '@/lib/store'
import type { Movie, Cinema, Showtime, SeatLayout } from '@/lib/types'

// Showtimes are generated once per session from "today".
let showtimesCache: Showtime[] | null = null
function getAllShowtimes(): Showtime[] {
  if (!showtimesCache) showtimesCache = buildShowtimes(new Date())
  return showtimesCache
}

export function useMovies(): { movies: Movie[]; loading: boolean; error: unknown } {
  // Bind the seed through useData so it is discoverable by the platform panel.
  const { data, loading, error } = useData<Movie[]>('movies', 'seed', MOVIES)
  return { movies: data ?? [], loading, error }
}

export function useMovie(movieId: string | undefined): {
  movie: Movie | undefined
  loading: boolean
} {
  const { movies, loading } = useMovies()
  const movie = useMemo(
    () => movies.find((m) => m.id === movieId),
    [movies, movieId],
  )
  return { movie, loading }
}

export function useCinemas(): Cinema[] {
  const { data } = useData<Cinema[]>('cinemas', 'seed', CINEMAS)
  return data ?? []
}

// Showtimes for a movie on a given date, grouped by cinema, filtered by city.
export function useShowtimesForMovie(
  movieId: string | undefined,
  date: string,
  city: string,
): { cinema: Cinema; showtimes: Showtime[] }[] {
  return useMemo(() => {
    if (!movieId) return []
    const all = getAllShowtimes().filter(
      (s) => s.movieId === movieId && s.date === date,
    )
    return CINEMAS.filter((c) => c.city === city)
      .map((cinema) => ({
        cinema,
        showtimes: all
          .filter((s) => s.cinemaId === cinema.id)
          .sort((a, b) => a.startTime.localeCompare(b.startTime)),
      }))
      .filter((group) => group.showtimes.length > 0)
  }, [movieId, date, city])
}

export function useShowtime(showtimeId: string | undefined): Showtime | undefined {
  return useMemo(
    () => getAllShowtimes().find((s) => s.id === showtimeId),
    [showtimeId],
  )
}

// The full set of occupied seats for a showtime = seed occupancy + live bookings.
export function useOccupiedSeats(showtime: Showtime | undefined): Set<string> {
  const overrides = useStore((s) =>
    showtime ? s.occupancy[showtime.id] : undefined,
  )
  return useMemo(() => {
    if (!showtime) return new Set<string>()
    return new Set([...(showtime.occupiedSeats ?? []), ...(overrides ?? [])])
  }, [showtime, overrides])
}

export function useLayout(layoutId: string | undefined): SeatLayout | undefined {
  return useMemo(() => (layoutId ? getLayout(layoutId) : undefined), [layoutId])
}

export { getCinema, getHall, PROMO_CODES }

