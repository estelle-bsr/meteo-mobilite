/* Local time of the company offices and offset from the kiosk. */
import { MINUTE_MS } from './time'

const MINUTES_PER_HOUR = 60
const OFFICE_OPENING_HOUR = 8
const OFFICE_CLOSING_HOUR = 19

/**
 * Computes the UTC offset of a time zone at a given instant.
 * @param date Instant (offsets change with daylight saving time).
 * @param timeZone IANA time zone.
 * @returns Offset in minutes, for example 60 for Paris in winter.
 */
export function utcOffsetMinutes(date: Date, timeZone: string): number {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-US', {
      timeZone,
      hourCycle: 'h23',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    })
      .formatToParts(date)
      .map((part) => [part.type, Number(part.value)]),
  )
  const localAsUtc = Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute)
  const wholeMinute = Math.floor(date.getTime() / MINUTE_MS) * MINUTE_MS
  return Math.round((localAsUtc - wholeMinute) / MINUTE_MS)
}

/**
 * Formats a time difference.
 * @param minutes Difference in minutes.
 * @returns "+6 h", "−5 h", "+4 h 30" or "même heure".
 */
export function formatOffset(minutes: number): string {
  if (minutes === 0) return 'même heure'
  const abs = Math.abs(minutes)
  const rest = abs % MINUTES_PER_HOUR
  return `${minutes > 0 ? '+' : '−'}${Math.floor(abs / MINUTES_PER_HOUR)} h${rest ? ` ${String(rest).padStart(2, '0')}` : ''}`
}

/**
 * Tells whether an office is within approximate working hours (8 am – 7 pm local time).
 * @param date Instant.
 * @param timeZone Office time zone.
 * @returns True during working hours.
 */
export function isOfficeHours(date: Date, timeZone: string): boolean {
  const hour = Number(new Intl.DateTimeFormat('en-US', { timeZone, hour: 'numeric', hourCycle: 'h23' }).format(date))
  return hour >= OFFICE_OPENING_HOUR && hour < OFFICE_CLOSING_HOUR
}
