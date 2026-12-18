/* "Records" of the compared cities: the warmest, the driest today, the best air. */
import type { AirQuality } from '../api/airQuality'
import type { Forecast } from '../api/forecast'
import type { City } from '../types'

export type CompareRow = { city: City; forecast?: Forecast; air?: AirQuality }

/** Below this number of cities with data, a "record" is meaningless. */
const MIN_CANDIDATES = 2

/**
 * Finds the city with the highest score.
 * @param rows Compared cities with their data.
 * @param score Score of a city (higher is better), or null/undefined without data.
 * @returns The best city name, or null with too few data.
 */
function best(rows: CompareRow[], score: (row: CompareRow) => number | null | undefined): string | null {
  const candidates = rows.flatMap((row) => {
    const value = score(row)
    return value === null || value === undefined ? [] : [{ row, value }]
  })
  if (candidates.length < MIN_CANDIDATES) return null
  return candidates.reduce((first, second) => (second.value > first.value ? second : first)).row.city.name
}

/**
 * Computes the three records.
 * @param rows Compared cities with their data.
 * @returns Names of the warmest, driest and cleanest-air cities (null when unknown).
 */
export function computeHighlights(rows: CompareRow[]) {
  return {
    warmest: best(rows, (row) => row.forecast?.current.temperature),
    driest: best(rows, (row) => (row.forecast ? -row.forecast.daily[0].precipitationProbability : null)),
    cleanest: best(rows, (row) => (row.air?.europeanAqi == null ? null : -row.air.europeanAqi)),
  }
}
