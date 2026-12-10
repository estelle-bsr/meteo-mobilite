import type { Point } from '../types'
import { fetchJson } from './http'

// https://open-meteo.com/en/docs/air-quality-api
const AIR_QUALITY_URL = 'https://air-quality-api.open-meteo.com/v1/air-quality'
const POLLEN_FORECAST_HOURS = 24

const POLLEN_SPECIES = ['alder', 'birch', 'grass', 'mugwort', 'olive', 'ragweed'] as const
export type PollenSpecies = (typeof POLLEN_SPECIES)[number]

/** Concentrations in µg/m³; null when unavailable for the place. */
export type AirQuality = {
  europeanAqi: number | null
  pm2_5: number | null
  pm10: number | null
  nitrogenDioxide: number | null
  ozone: number | null
  pollenPeak: Record<PollenSpecies, number> | null // 24 h peak in grains/m³; null outside Europe
}

type AirQualityResponse = {
  current: {
    european_aqi: number | null
    pm2_5: number | null
    pm10: number | null
    nitrogen_dioxide: number | null
    ozone: number | null
  }
  hourly: Record<`${PollenSpecies}_pollen`, Array<number | null>>
}

/**
 * Computes the 24 h pollen peak of each species.
 * @param hourly Raw hourly pollen arrays.
 * @returns Peaks per species, or null when the place is not covered (all values null).
 */
function pollenPeaks(hourly: AirQualityResponse['hourly']): Record<PollenSpecies, number> | null {
  /**
   * Hourly values of one species.
   * @param species Pollen species.
   * @returns Hourly concentrations (possibly null).
   */
  const series = (species: PollenSpecies) => hourly[`${species}_pollen`] ?? []
  if (!POLLEN_SPECIES.some((species) => series(species).some((value) => value !== null))) return null
  const entries = POLLEN_SPECIES.map((species) => [species, Math.max(0, ...series(species).map((value) => value ?? 0))])
  return Object.fromEntries(entries) as Record<PollenSpecies, number>
}

/**
 * Fetches air quality and pollen of a place.
 * @param point Location.
 * @param signal Cancellation signal.
 * @returns Current pollutants and 24 h pollen peaks.
 */
export async function fetchAirQuality(point: Point, signal?: AbortSignal): Promise<AirQuality> {
  const params = new URLSearchParams({
    latitude: String(point.latitude),
    longitude: String(point.longitude),
    current: 'european_aqi,pm2_5,pm10,nitrogen_dioxide,ozone',
    hourly: POLLEN_SPECIES.map((species) => `${species}_pollen`).join(','),
    forecast_hours: String(POLLEN_FORECAST_HOURS),
    timezone: 'auto',
  })
  const { current, hourly } = await fetchJson<AirQualityResponse>(`${AIR_QUALITY_URL}?${params}`, signal)
  return {
    europeanAqi: current.european_aqi,
    pm2_5: current.pm2_5,
    pm10: current.pm10,
    nitrogenDioxide: current.nitrogen_dioxide,
    ozone: current.ozone,
    pollenPeak: pollenPeaks(hourly),
  }
}
