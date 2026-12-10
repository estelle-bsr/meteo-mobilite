/*
 * Display formatting. Open-Meteo times are already in the city's local time and carry no
 * offset ("2026-12-09T15:00"), so they are read as text rather than parsed with `new Date()`,
 * which would apply the browser's time zone.
 */

const ISO_TIME_START = 11
const ISO_TIME_END = 16
const ISO_HOUR_END = 13
const MINUTES_PER_HOUR = 60
const HOURS_PER_DAY = 24
const REGIONAL_INDICATOR_A = 0x1f1e6
const CHAR_CODE_A = 65

const weekdayFormatter = new Intl.DateTimeFormat('fr-FR', { weekday: 'short', day: 'numeric' })
const relativeFormatter = new Intl.RelativeTimeFormat('fr-FR', { numeric: 'auto' })

/**
 * Extracts the time from a local ISO date-time.
 * @param isoDateTime For example "2026-12-09T15:30".
 * @returns "15:30".
 */
export function formatTime(isoDateTime: string): string {
  return isoDateTime.slice(ISO_TIME_START, ISO_TIME_END)
}

/**
 * Formats the hour of a local ISO date-time.
 * @param isoDateTime For example "2026-12-09T08:00".
 * @returns "8 h".
 */
export function formatHour(isoDateTime: string): string {
  return `${Number(isoDateTime.slice(ISO_TIME_START, ISO_HOUR_END))} h`
}

/**
 * Labels a forecast day relative to today.
 * @param isoDate For example "2026-12-11".
 * @param index Position in the forecast list (0 = today).
 * @returns "Aujourd'hui", "Demain" or a short weekday such as "ven. 11".
 */
export function formatDayLabel(isoDate: string, index: number): string {
  if (index === 0) return "Aujourd'hui"
  if (index === 1) return 'Demain'
  return weekdayFormatter.format(new Date(`${isoDate}T12:00:00Z`))
}

/**
 * Builds a flag emoji from an ISO country code.
 * @param countryCode Two-letter code such as "FR".
 * @returns The flag emoji, or an empty string for an invalid code.
 */
export function countryFlag(countryCode: string): string {
  if (!/^[A-Za-z]{2}$/.test(countryCode)) return ''
  const letters = countryCode.toUpperCase().split('')
  return String.fromCodePoint(...letters.map((letter) => REGIONAL_INDICATOR_A + letter.charCodeAt(0) - CHAR_CODE_A))
}

/**
 * Returns the largest value of a list, or 0 for an empty list.
 * @param values Numbers to compare.
 * @returns The maximum, never below 0.
 */
export function maxOf(values: number[]): number {
  return Math.max(0, ...values)
}

/**
 * Formats the current time in a given time zone.
 * @param date Instant to format.
 * @param timeZone IANA time zone; the browser's zone when omitted.
 * @returns For example "16:42".
 */
export function formatClock(date: Date, timeZone?: string): string {
  return new Intl.DateTimeFormat('fr-FR', { hour: '2-digit', minute: '2-digit', timeZone }).format(date)
}

/**
 * Formats a long date in a given time zone.
 * @param date Instant to format.
 * @param timeZone IANA time zone; the browser's zone when omitted.
 * @returns For example "mercredi 9 décembre".
 */
export function formatLongDate(date: Date, timeZone?: string): string {
  return new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', timeZone }).format(date)
}

/**
 * Formats a travel duration.
 * @param minutes Duration in minutes.
 * @returns "8 min" or "1 h 05".
 */
export function formatDuration(minutes: number): string {
  const total = Math.max(1, Math.round(minutes))
  if (total < MINUTES_PER_HOUR) return `${total} min`
  return `${Math.floor(total / MINUTES_PER_HOUR)} h ${String(total % MINUTES_PER_HOUR).padStart(2, '0')}`
}

/**
 * Describes how long ago a date was.
 * @param date Past instant.
 * @param now Reference instant.
 * @returns "il y a 12 minutes", "il y a 3 heures", "hier"…
 */
export function formatRelative(date: Date, now: Date): string {
  const minutes = Math.round((date.getTime() - now.getTime()) / 60_000)
  if (Math.abs(minutes) < MINUTES_PER_HOUR) return relativeFormatter.format(minutes, 'minute')
  const hours = Math.round(minutes / MINUTES_PER_HOUR)
  if (Math.abs(hours) < HOURS_PER_DAY) return relativeFormatter.format(hours, 'hour')
  return relativeFormatter.format(Math.round(hours / HOURS_PER_DAY), 'day')
}

/**
 * Formats a percentage change with its sign.
 * @param percent Change in percent.
 * @returns "+1,25 %" or "−0,40 %".
 */
export function formatChange(percent: number): string {
  const value = Math.abs(percent).toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  return `${percent >= 0 ? '+' : '−'}${value} %`
}

/**
 * Describes the age of a piece of data.
 * @param ageMs Age in milliseconds.
 * @returns "à l'instant", "il y a 5 min", "il y a 2 h" or "il y a 1 j".
 */
export function formatAge(ageMs: number): string {
  const minutes = Math.floor(ageMs / 60_000)
  if (minutes < 1) return "à l'instant"
  if (minutes < MINUTES_PER_HOUR) return `il y a ${minutes} min`
  const hours = Math.floor(minutes / MINUTES_PER_HOUR)
  if (hours < HOURS_PER_DAY) return `il y a ${hours} h`
  return `il y a ${Math.floor(hours / HOURS_PER_DAY)} j`
}
