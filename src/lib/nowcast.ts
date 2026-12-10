/* "Rain within the hour": summary of the precipitation forecast per quarter-hour. */
import type { NowcastPoint } from '../api/forecast'
import { formatTime } from './format'

/** Below 0.1 mm in 15 minutes, it is not considered to be raining. */
export const RAIN_THRESHOLD_MM = 0.1
const SLOT_MINUTES = 15
const MINUTES_PER_HOUR = 60
const MINUTES_PER_DAY = 24 * MINUTES_PER_HOUR

export type NowcastSummary =
  { kind: 'dry'; until: string } | { kind: 'starting'; at: string } | { kind: 'raining'; endsAt: string | null } // null: not within the forecast window

/**
 * Gives the start time of a quarter-hour slot (Open-Meteo timestamps mark the end of the slot).
 * @param time End of the slot, for example "2026-12-10T12:15".
 * @returns Start of the slot, for example "12:00".
 */
export function slotStart(time: string): string {
  const [hours, minutes] = formatTime(time).split(':').map(Number)
  const total = (hours * MINUTES_PER_HOUR + minutes - SLOT_MINUTES + MINUTES_PER_DAY) % MINUTES_PER_DAY
  return `${String(Math.floor(total / MINUTES_PER_HOUR)).padStart(2, '0')}:${String(total % MINUTES_PER_HOUR).padStart(2, '0')}`
}

/**
 * Summarises the coming rain.
 * @param points Precipitation per quarter-hour, starting now.
 * @returns Dry until, rain starting at, or rain ending at; null without data.
 */
export function summarizeNowcast(points: NowcastPoint[]): NowcastSummary | null {
  if (points.length === 0) return null
  /**
   * Tells whether it rains during a quarter-hour.
   * @param point Quarter-hour precipitation.
   * @returns True from 0.1 mm.
   */
  const isRain = (point: NowcastPoint) => point.precipitationMm >= RAIN_THRESHOLD_MM

  if (isRain(points[0])) {
    const end = points.find((point) => !isRain(point))
    return { kind: 'raining', endsAt: end ? slotStart(end.time) : null }
  }
  const start = points.find(isRain)
  if (start) return { kind: 'starting', at: slotStart(start.time) }
  return { kind: 'dry', until: formatTime(points[points.length - 1].time) }
}
