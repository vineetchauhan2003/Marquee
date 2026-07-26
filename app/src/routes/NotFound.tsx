import { Link } from 'react-router-dom'
import { Clapperboard } from 'lucide-react'
import { Button } from '@/components/ui/button'

export default function NotFound() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 text-center">
      <Clapperboard className="size-12 text-muted-foreground" />
      <h1 className="font-heading text-4xl font-bold uppercase tracking-tight">
        Page not found
      </h1>
      <p className="max-w-sm text-muted-foreground">
        The reel ran out. Let’s get you back to the movies.
      </p>
      <Button asChild>
        <Link to="/">Browse movies</Link>
      </Button>
    </div>
  )
}
