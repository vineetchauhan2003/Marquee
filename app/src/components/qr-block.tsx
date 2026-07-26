import { useMemo } from 'react'
import { cn } from '@/lib/utils'

const GRID = 21

// Deterministic pseudo-QR pattern generated from the booking reference. Decorative,
// not a scannable code — a stable visual token for the ticket.
function hashAt(seed: string, x: number, y: number): boolean {
  let h = 2166136261
  const key = `${seed}:${x}:${y}`
  for (let i = 0; i < key.length; i++) {
    h ^= key.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return ((h >>> 0) % 100) < 48
}

function isFinderZone(x: number, y: number): boolean {
  const inCorner = (cx: number, cy: number) =>
    x >= cx && x < cx + 7 && y >= cy && y < cy + 7
  return inCorner(0, 0) || inCorner(GRID - 7, 0) || inCorner(0, GRID - 7)
}

function Finder({ style }: { style: React.CSSProperties }) {
  return (
    <div
      className="absolute grid place-items-center rounded-[3px] border-[3px] border-foreground"
      style={style}
    >
      <div className="size-1/2 rounded-[1px] bg-foreground" />
    </div>
  )
}

export function QrBlock({
  value,
  className,
}: {
  value: string
  className?: string
}) {
  const cells = useMemo(() => {
    const list: { x: number; y: number }[] = []
    for (let y = 0; y < GRID; y++) {
      for (let x = 0; x < GRID; x++) {
        if (isFinderZone(x, y)) continue
        if (hashAt(value, x, y)) list.push({ x, y })
      }
    }
    return list
  }, [value])

  const unit = 100 / GRID

  return (
    <div
      className={cn(
        'relative aspect-square w-40 rounded-md bg-background p-2',
        className,
      )}
      role="img"
      aria-label={`Ticket code ${value}`}
    >
      <div className="relative size-full">
        {cells.map((c) => (
          <span
            key={`${c.x}-${c.y}`}
            className="absolute rounded-[1px] bg-foreground"
            style={{
              left: `${c.x * unit}%`,
              top: `${c.y * unit}%`,
              width: `${unit}%`,
              height: `${unit}%`,
            }}
          />
        ))}
        <Finder
          style={{ left: 0, top: 0, width: `${unit * 7}%`, height: `${unit * 7}%` }}
        />
        <Finder
          style={{
            right: 0,
            top: 0,
            width: `${unit * 7}%`,
            height: `${unit * 7}%`,
          }}
        />
        <Finder
          style={{
            left: 0,
            bottom: 0,
            width: `${unit * 7}%`,
            height: `${unit * 7}%`,
          }}
        />
      </div>
    </div>
  )
}
