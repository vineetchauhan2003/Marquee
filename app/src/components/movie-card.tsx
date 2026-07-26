import { Link } from 'react-router-dom'
import { Star } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import type { Movie } from '@/lib/types'

export function MovieCard({ movie }: { movie: Movie }) {
  const isComingSoon = movie.status === 'coming-soon'
  return (
    <Link
      to={`/movies/${movie.id}`}
      className="group flex flex-col gap-3 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
    >
      <div className="relative aspect-[2/3] overflow-hidden rounded-md bg-muted">
        <img
          src={movie.posterUrl}
          alt={`${movie.title} poster`}
          loading="lazy"
          className="size-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
        />
        <div className="absolute inset-x-0 top-0 flex items-start justify-between p-2">
          <Badge variant="secondary" className="bg-background/80 backdrop-blur">
            {movie.certification}
          </Badge>
          {!isComingSoon && (
            <span className="flex items-center gap-1 rounded-full bg-background/80 px-2 py-0.5 text-xs font-semibold backdrop-blur">
              <Star className="size-3 fill-primary text-primary" />
              {movie.rating.toFixed(1)}
            </span>
          )}
        </div>
        {isComingSoon && (
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-background/90 to-transparent p-2 pt-6">
            <span className="text-xs font-semibold uppercase tracking-wide text-primary">
              Coming soon
            </span>
          </div>
        )}
      </div>
      <div className="flex flex-col gap-1">
        <h3
          className={cn(
            'font-heading text-lg font-bold uppercase leading-tight tracking-tight transition-colors group-hover:text-primary',
          )}
        >
          {movie.title}
        </h3>
        <p className="line-clamp-1 text-sm text-muted-foreground">
          {movie.genres.join(' · ')}
        </p>
        <div className="flex flex-wrap gap-1 pt-0.5">
          {movie.formats.map((f) => (
            <Badge key={f} variant="outline" className="text-[10px]">
              {f}
            </Badge>
          ))}
        </div>
      </div>
    </Link>
  )
}
