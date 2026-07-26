import { format, parseISO, isBefore, startOfDay } from 'date-fns'

export function formatRuntime(minutes: number): string {
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return `${h}h ${m}m`
}

export function formatShowDate(dateStr: string): string {
  return format(parseISO(dateStr), 'EEE, d MMM')
}

export function formatDayShort(dateStr: string): string {
  return format(parseISO(dateStr), 'EEE')
}

export function formatDayNum(dateStr: string): string {
  return format(parseISO(dateStr), 'd')
}

export function to12Hour(time: string): string {
  const [h, m] = time.split(':').map(Number)
  const suffix = h >= 12 ? 'PM' : 'AM'
  const hour12 = h % 12 === 0 ? 12 : h % 12
  return `${hour12}:${m.toString().padStart(2, '0')} ${suffix}`
}

export function isPastShow(dateStr: string): boolean {
  return isBefore(parseISO(dateStr), startOfDay(new Date()))
}
