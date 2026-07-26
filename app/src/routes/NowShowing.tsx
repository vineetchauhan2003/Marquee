import { useMemo, useState } from 'react'
import { Search, SlidersHorizontal, X } from 'lucide-react'
import { useMovies } from '@/data'
import { HeroCarousel } from '@/components/hero-carousel'
import { MovieCard } from '@/components/movie-card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { MOVIE_FORMATS, type Movie, type MovieFormat } from '@/lib/types'

const ANY = 'any'
const SORTS = {
  popularity: 'Popularity',
  rating: 'Rating',
  release: 'Release date',
} as const
type SortKey = keyof typeof SORTS

function uniqueSorted(values: string[]): string[] {
  return Array.from(new Set(values)).sort((a, b) => a.localeCompare(b))
}

function matchesQuery(movie: Movie, query: string): boolean {
  if (!query) return true
  const q = query.toLowerCase()
  return (
    movie.title.toLowerCase().includes(q) ||
    movie.cast.some((c) => c.name.toLowerCase().includes(q))
  )
}

export default function NowShowing() {
  const { movies, loading, error } = useMovies()
  const [query, setQuery] = useState('')
  const [genre, setGenre] = useState<string>(ANY)
  const [language, setLanguage] = useState<string>(ANY)
  const [format, setFormat] = useState<string>(ANY)
  const [sort, setSort] = useState<SortKey>('popularity')

  const nowShowing = useMemo(
    () => movies.filter((m) => m.status === 'now-showing'),
    [movies],
  )
  const comingSoon = useMemo(
    () => movies.filter((m) => m.status === 'coming-soon'),
    [movies],
  )
  const featured = useMemo(
    () => [...nowShowing].sort((a, b) => b.rating - a.rating).slice(0, 4),
    [nowShowing],
  )

  const genres = useMemo(
    () => uniqueSorted(nowShowing.flatMap((m) => m.genres)),
    [nowShowing],
  )
  const languages = useMemo(
    () => uniqueSorted(nowShowing.flatMap((m) => m.languages)),
    [nowShowing],
  )

  const filtered = useMemo(() => {
    const result = nowShowing.filter(
      (m) =>
        matchesQuery(m, query) &&
        (genre === ANY || m.genres.includes(genre)) &&
        (language === ANY || m.languages.includes(language)) &&
        (format === ANY || m.formats.includes(format as MovieFormat)),
    )
    const sorted = [...result]
    if (sort === 'rating') sorted.sort((a, b) => b.rating - a.rating)
    else if (sort === 'release')
      sorted.sort((a, b) => b.releaseDate.localeCompare(a.releaseDate))
    return sorted
  }, [nowShowing, query, genre, language, format, sort])

  const hasFilters =
    query !== '' || genre !== ANY || language !== ANY || format !== ANY

  function clearFilters() {
    setQuery('')
    setGenre(ANY)
    setLanguage(ANY)
    setFormat(ANY)
  }

  if (error) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3 text-center">
        <p className="text-lg font-semibold">Something went wrong</p>
        <p className="text-muted-foreground">We couldn’t load the movies.</p>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-8">
      {loading ? (
        <Skeleton className="aspect-[21/9] w-full rounded-md" />
      ) : (
        <HeroCarousel movies={featured} />
      )}

      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-3">
          <h1 className="font-heading text-3xl font-extrabold uppercase tracking-tight">
            Now Showing
          </h1>
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search films or cast…"
                aria-label="Search films or cast"
                className="pl-9"
              />
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <SlidersHorizontal className="size-4 shrink-0 text-muted-foreground" />
              <FilterSelect
                value={genre}
                onChange={setGenre}
                placeholder="Genre"
                options={genres}
              />
              <FilterSelect
                value={language}
                onChange={setLanguage}
                placeholder="Language"
                options={languages}
              />
              <FilterSelect
                value={format}
                onChange={setFormat}
                placeholder="Format"
                options={[...MOVIE_FORMATS]}
              />
              <Select value={sort} onValueChange={(v) => setSort(v as SortKey)}>
                <SelectTrigger className="w-[150px]" aria-label="Sort by">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(SORTS).map(([key, label]) => (
                    <SelectItem key={key} value={key}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {hasFilters && (
                <Button variant="ghost" size="sm" onClick={clearFilters}>
                  <X className="size-4" /> Clear
                </Button>
              )}
            </div>
          </div>
        </div>

        {loading ? (
          <MovieGridSkeleton />
        ) : filtered.length === 0 ? (
          <EmptyResults onClear={clearFilters} />
        ) : (
          <div className="grid grid-cols-[repeat(auto-fill,minmax(160px,1fr))] gap-5 sm:grid-cols-[repeat(auto-fill,minmax(180px,1fr))]">
            {filtered.map((movie) => (
              <MovieCard key={movie.id} movie={movie} />
            ))}
          </div>
        )}
      </div>

      {!loading && comingSoon.length > 0 && (
        <div className="flex flex-col gap-4">
          <h2 className="font-heading text-2xl font-extrabold uppercase tracking-tight">
            Coming Soon
          </h2>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(160px,1fr))] gap-5 sm:grid-cols-[repeat(auto-fill,minmax(180px,1fr))]">
            {comingSoon.map((movie) => (
              <MovieCard key={movie.id} movie={movie} />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function FilterSelect({
  value,
  onChange,
  placeholder,
  options,
}: {
  value: string
  onChange: (v: string) => void
  placeholder: string
  options: string[]
}) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger className="w-[130px]" aria-label={placeholder}>
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={ANY}>All {placeholder.toLowerCase()}s</SelectItem>
        {options.map((opt) => (
          <SelectItem key={opt} value={opt}>
            {opt}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

function MovieGridSkeleton() {
  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(160px,1fr))] gap-5 sm:grid-cols-[repeat(auto-fill,minmax(180px,1fr))]">
      {Array.from({ length: 10 }).map((_, i) => (
        <div key={i} className="flex flex-col gap-3">
          <Skeleton className="aspect-[2/3] w-full rounded-md" />
          <Skeleton className="h-5 w-3/4" />
          <Skeleton className="h-4 w-1/2" />
        </div>
      ))}
    </div>
  )
}

function EmptyResults({ onClear }: { onClear: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-md border border-dashed border-border py-16 text-center">
      <Search className="size-10 text-muted-foreground" />
      <p className="text-lg font-semibold">No films match</p>
      <p className="max-w-sm text-muted-foreground">
        Try a different search or loosen your filters to see more shows.
      </p>
      <Button variant="outline" onClick={onClear}>
        Clear filters
      </Button>
    </div>
  )
}
