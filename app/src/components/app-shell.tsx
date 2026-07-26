import { useEffect } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { Film, Menu, MapPin, Moon, Sun, Ticket } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import { useStore, CITIES, type City } from '@/lib/store'

const NAV_ITEMS = [
  { to: '/', label: 'Now Showing', end: true },
  { to: '/bookings', label: 'My Bookings', end: false },
  { to: '/automation', label: 'Automation Data', end: false },
] as const

function useThemeEffect() {
  const theme = useStore((s) => s.theme)
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
  }, [theme])
}

function CitySelect() {
  const city = useStore((s) => s.city)
  const setCity = useStore((s) => s.setCity)
  return (
    <Select value={city} onValueChange={(v) => setCity(v as City)}>
      <SelectTrigger className="w-[150px] gap-2" aria-label="Select city">
        <MapPin className="size-4 text-primary" />
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {CITIES.map((c) => (
          <SelectItem key={c} value={c}>
            {c}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

function ThemeToggle() {
  const theme = useStore((s) => s.theme)
  const toggleTheme = useStore((s) => s.toggleTheme)
  const isDark = theme === 'dark'
  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={toggleTheme}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
    >
      {isDark ? <Sun className="size-5" /> : <Moon className="size-5" />}
    </Button>
  )
}

function Wordmark() {
  return (
    <Link to="/" className="flex items-center gap-2">
      <span className="grid size-8 place-items-center rounded-md bg-primary text-primary-foreground">
        <Film className="size-5" />
      </span>
      <span className="font-heading text-2xl font-extrabold uppercase leading-none tracking-tight text-foreground">
        Marquee
      </span>
    </Link>
  )
}

function DesktopNav() {
  return (
    <nav className="hidden items-center gap-1 md:flex">
      {NAV_ITEMS.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.end}
          className={({ isActive }) =>
            cn(
              'rounded-md px-3 py-2 text-sm font-medium transition-colors hover:bg-accent/10 hover:text-foreground',
              isActive ? 'text-foreground' : 'text-muted-foreground',
            )
          }
        >
          {item.label}
        </NavLink>
      ))}
    </nav>
  )
}

function MobileNav() {
  const location = useLocation()
  return (
    <Sheet key={location.pathname}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="md:hidden" aria-label="Open menu">
          <Menu className="size-5" />
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-72">
        <SheetHeader>
          <SheetTitle className="text-left">
            <Wordmark />
          </SheetTitle>
        </SheetHeader>
        <nav className="mt-6 flex flex-col gap-1 px-4">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 rounded-md px-3 py-3 text-base font-medium transition-colors',
                  isActive
                    ? 'bg-primary/15 text-foreground'
                    : 'text-muted-foreground hover:bg-accent/10',
                )
              }
            >
              {item.to === '/' ? (
                <Film className="size-5" />
              ) : (
                <Ticket className="size-5" />
              )}
              {item.label}
            </NavLink>
          ))}
          <div className="mt-4 px-3">
            <CitySelect />
          </div>
        </nav>
      </SheetContent>
    </Sheet>
  )
}

export function AppShell({ children }: { children: React.ReactNode }) {
  useThemeEffect()
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-40 border-b border-border bg-background/85 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6">
          <MobileNav />
          <Wordmark />
          <div className="ml-2 hidden md:block">
            <DesktopNav />
          </div>
          <div className="ml-auto flex items-center gap-2">
            <div className="hidden sm:block">
              <CitySelect />
            </div>
            <ThemeToggle />
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-4 pb-24 pt-6 sm:px-6">{children}</main>
    </div>
  )
}
