import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Star, Ticket } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import { formatRuntime } from '@/lib/format'
import type { Movie } from '@/lib/types'

const ROTATE_MS = 6000

export function HeroCarousel({ movies }: { movies: Movie[] }) {
  const [active, setActive] = useState(0)
  const count = movies.length

  useEffect(() => {
    if (count <= 1) return
    const id = window.setInterval(
      () => setActive((i) => (i + 1) % count),
      ROTATE_MS,
    )
    return () => window.clearInterval(id)
  }, [count])

  if (count === 0) return null
  const movie = movies[active]

  return (
    <section
      aria-label="Featured films"
      className="relative overflow-hidden rounded-md border border-border"
    >
      <div className="relative aspect-[16/10] sm:aspect-[21/9]">
        {movies.map((m, i) => (
          <img
            key={m.id}
            src={m.backdropUrl}
            alt=""
            aria-hidden={i !== active}
            className={cn(
              'absolute inset-0 size-full object-cover transition-opacity duration-700 ease-out',
              i === active ? 'opacity-100' : 'opacity-0',
            )}
          />
        ))}
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/70 to-background/10" />
        <div className="absolute inset-0 bg-gradient-to-r from-background/90 to-transparent" />

        <div className="absolute inset-0 flex flex-col justify-end gap-3 p-5 sm:max-w-xl sm:p-8">
          <div className="flex flex-wrap items-center gap-2">
            <Badge className="bg-primary text-primary-foreground">Featured</Badge>
            <span className="flex items-center gap-1 text-sm font-semibold">
              <Star className="size-4 fill-primary text-primary" />
              {movie.rating.toFixed(1)}
            </span>
            <span className="text-sm text-muted-foreground">
              {movie.certification} · {formatRuntime(movie.runtimeMinutes)}
            </span>
          </div>
          <h2 className="font-heading text-4xl font-extrabold uppercase leading-none tracking-tight text-balance sm:text-6xl">
            {movie.title}
          </h2>
          <p className="line-clamp-2 max-w-lg text-sm text-muted-foreground sm:text-base">
            {movie.synopsis}
          </p>
          <div className="flex items-center gap-3 pt-1">
            <Button asChild size="lg">
              <Link to={`/movies/${movie.id}`}>
                <Ticket className="size-4" /> Book tickets
              </Link>
            </Button>
            <div className="flex gap-1.5" role="tablist" aria-label="Featured slides">
              {movies.map((m, i) => (
                <button
                  key={m.id}
                  type="button"
                  role="tab"
                  aria-selected={i === active}
                  aria-label={`Show ${m.title}`}
                  onClick={() => setActive(i)}
                  className={cn(
                    'h-1.5 rounded-full transition-all',
                    i === active
                      ? 'w-8 bg-primary'
                      : 'w-3 bg-foreground/30 hover:bg-foreground/50',
                  )}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
