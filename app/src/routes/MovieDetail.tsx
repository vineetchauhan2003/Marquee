import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Bell, CalendarClock, Clapperboard, Star } from 'lucide-react'
import { format, parseISO } from 'date-fns'
import { toast } from 'sonner'
import { useMovie } from '@/data'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Separator } from '@/components/ui/separator'
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { ShowtimePicker } from '@/components/showtime-picker'
import { formatRuntime } from '@/lib/format'

export default function MovieDetail() {
  const { movieId } = useParams()
  const { movie, loading } = useMovie(movieId)

  if (loading) return <DetailSkeleton />

  if (!movie) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3 text-center">
        <Clapperboard className="size-12 text-muted-foreground" />
        <h1 className="font-heading text-3xl font-bold uppercase">
          We couldn’t find that film
        </h1>
        <p className="text-muted-foreground">It may have left our listings.</p>
        <Button asChild>
          <Link to="/">Back to browse</Link>
        </Button>
      </div>
    )
  }

  const isComingSoon = movie.status === 'coming-soon'

  return (
    <div className="flex flex-col gap-8">
      <Button asChild variant="ghost" size="sm" className="w-fit -ml-2">
        <Link to="/">
          <ArrowLeft className="size-4" /> Back
        </Link>
      </Button>

      <section className="relative overflow-hidden rounded-md border border-border">
        <div className="relative aspect-[16/10] sm:aspect-[21/9]">
          <img
            src={movie.backdropUrl}
            alt=""
            className="size-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-background/10" />
        </div>
        <div className="relative -mt-24 flex flex-col gap-5 p-5 sm:-mt-32 sm:flex-row sm:p-8">
          <img
            src={movie.posterUrl}
            alt={`${movie.title} poster`}
            className="aspect-[2/3] w-32 shrink-0 rounded-md border border-border object-cover shadow-lg sm:w-44"
          />
          <div className="flex flex-col gap-3">
            <h1 className="font-heading text-4xl font-extrabold uppercase leading-none tracking-tight text-balance sm:text-6xl">
              {movie.title}
            </h1>
            <div className="flex flex-wrap items-center gap-2 text-sm">
              {!isComingSoon && (
                <span className="flex items-center gap-1 font-semibold">
                  <Star className="size-4 fill-primary text-primary" />
                  {movie.rating.toFixed(1)}
                </span>
              )}
              <Badge variant="secondary">{movie.certification}</Badge>
              <span className="text-muted-foreground">
                {formatRuntime(movie.runtimeMinutes)}
              </span>
              <span className="text-muted-foreground">
                {movie.languages.join(', ')}
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {movie.genres.map((g) => (
                <Badge key={g} variant="outline">
                  {g}
                </Badge>
              ))}
              {movie.formats.map((f) => (
                <Badge key={f} className="bg-accent/15 text-accent-foreground">
                  {f}
                </Badge>
              ))}
            </div>
            <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground text-pretty">
              {movie.synopsis}
            </p>
          </div>
        </div>
      </section>

      {movie.cast.length > 0 && (
        <section className="flex flex-col gap-3">
          <h2 className="font-heading text-xl font-bold uppercase tracking-tight">
            Cast
          </h2>
          <ScrollArea className="w-full whitespace-nowrap">
            <div className="flex gap-4 pb-3">
              {movie.cast.map((member) => (
                <div
                  key={member.name}
                  className="flex w-24 flex-col items-center gap-2 text-center"
                >
                  <Avatar className="size-16">
                    <AvatarImage src={member.photoUrl} alt={member.name} />
                    <AvatarFallback>{member.name.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="text-xs font-semibold leading-tight">
                      {member.name}
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      {member.role}
                    </p>
                  </div>
                </div>
              ))}
            </div>
            <ScrollBar orientation="horizontal" />
          </ScrollArea>
        </section>
      )}

      <Separator />

      {isComingSoon ? (
        <section className="flex flex-col items-center gap-4 rounded-md border border-dashed border-border py-12 text-center">
          <CalendarClock className="size-10 text-primary" />
          <div>
            <p className="font-heading text-2xl font-bold uppercase">
              Releasing {format(parseISO(movie.releaseDate), 'd MMMM yyyy')}
            </p>
            <p className="text-muted-foreground">
              Bookings open closer to release.
            </p>
          </div>
          <Button
            variant="outline"
            onClick={() => toast.success(`We’ll notify you about ${movie.title}`)}
          >
            <Bell className="size-4" /> Notify me
          </Button>
        </section>
      ) : (
        <ShowtimePicker movieId={movie.id} />
      )}
    </div>
  )
}

function DetailSkeleton() {
  return (
    <div className="flex flex-col gap-8">
      <Skeleton className="aspect-[21/9] w-full rounded-md" />
      <div className="flex gap-5">
        <Skeleton className="aspect-[2/3] w-40 rounded-md" />
        <div className="flex flex-1 flex-col gap-3">
          <Skeleton className="h-10 w-2/3" />
          <Skeleton className="h-5 w-1/2" />
          <Skeleton className="h-20 w-full" />
        </div>
      </div>
    </div>
  )
}
