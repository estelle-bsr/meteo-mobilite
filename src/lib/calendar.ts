/* Public holidays and school holidays: date calculations in Paris time. */
import { DAY_MS } from './time'

const TUESDAY = 2
const THURSDAY = 4

export type Holiday = { date: string; name: string; daysUntil: number; bridge: boolean }
export type SchoolHoliday = { name: string; start: string; end: string; current: boolean; daysUntil: number }
export type SchoolHolidayRecord = { description: string; start_date: string; end_date: string; population?: string }

const longDayFormatter = new Intl.DateTimeFormat('fr-FR', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  timeZone: 'UTC',
})

/**
 * Gives the calendar date in Paris.
 * @param date Instant.
 * @returns For example "2026-12-10".
 */
export function parisDate(date: Date): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Paris',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date)
}

/**
 * Counts the days between two calendar dates.
 * @param startDate First date, "YYYY-MM-DD".
 * @param endDate Second date, "YYYY-MM-DD".
 * @returns Number of days from startDate to endDate (negative if endDate is earlier).
 */
export function daysBetween(startDate: string, endDate: string): number {
  return Math.round((Date.parse(`${endDate}T00:00:00Z`) - Date.parse(`${startDate}T00:00:00Z`)) / DAY_MS)
}

/**
 * Describes a number of days ahead.
 * @param days Days from today.
 * @returns "aujourd'hui", "demain" or "dans 12 jours".
 */
export function formatDaysUntil(days: number): string {
  if (days === 0) return "aujourd'hui"
  if (days === 1) return 'demain'
  return `dans ${days} jours`
}

/**
 * Formats a calendar date in full.
 * @param isoDate "YYYY-MM-DD".
 * @returns For example "vendredi 25 décembre".
 */
export function formatLongDay(isoDate: string): string {
  return longDayFormatter.format(new Date(`${isoDate}T12:00:00Z`))
}

/**
 * Lists the next public holidays.
 * @param all Holiday names by date ("YYYY-MM-DD"), as returned by calendrier.api.gouv.fr.
 * @param today Today's date in Paris.
 * @param count How many holidays to return.
 * @returns Next holidays; `bridge` flags a Tuesday or Thursday (a long weekend is possible).
 */
export function upcomingHolidays(all: Record<string, string>, today: string, count: number): Holiday[] {
  return Object.entries(all)
    .filter(([date]) => date >= today)
    .sort(([first], [second]) => first.localeCompare(second))
    .slice(0, count)
    .map(([date, name]) => {
      const weekday = new Date(`${date}T12:00:00Z`).getUTCDay()
      return { date, name, daysUntil: daysBetween(today, date), bridge: weekday === TUESDAY || weekday === THURSDAY }
    })
}

/**
 * Builds the school holiday periods from the Ministry of Education records.
 * The API returns one line per academy (deduplicated here); dates are UTC at 23:00 the day before.
 * @param records Raw records of one zone.
 * @param today Today's date in Paris.
 * @param count How many periods to return.
 * @returns Current and next periods; `end` is the day classes resume.
 */
export function schoolHolidays(records: SchoolHolidayRecord[], today: string, count: number): SchoolHoliday[] {
  const periods = new Map<string, SchoolHoliday>()
  for (const record of records) {
    const start = parisDate(new Date(record.start_date))
    const end = parisDate(new Date(record.end_date))
    const key = `${record.description}|${start}`
    if (record.population === 'Enseignants' || end <= today || periods.has(key)) continue
    periods.set(key, {
      name: record.description,
      start,
      end,
      current: start <= today,
      daysUntil: Math.max(0, daysBetween(today, start)),
    })
  }
  return [...periods.values()].sort((first, second) => first.start.localeCompare(second.start)).slice(0, count)
}
