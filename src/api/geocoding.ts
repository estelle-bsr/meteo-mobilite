import type { City } from '../types'
import { fetchJson } from './http'

// https://open-meteo.com/en/docs/geocoding-api
const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search'
const RESULT_COUNT = 6

type GeocodingResponse = {
  results?: Array<{
    id: number
    name: string
    latitude: number
    longitude: number
    country?: string
    country_code?: string
    admin1?: string
  }>
}

/**
 * Searches cities by name.
 * @param query Text typed by the viewer (2 characters or more).
 * @param signal Cancellation signal.
 * @returns Matching cities; an empty list when nothing matches (the API then omits `results`).
 */
export async function searchCities(query: string, signal?: AbortSignal): Promise<City[]> {
  const params = new URLSearchParams({ name: query, count: String(RESULT_COUNT), language: 'fr', format: 'json' })
  const data = await fetchJson<GeocodingResponse>(`${GEOCODING_URL}?${params}`, signal)
  return (data.results ?? []).map((result) => ({
    id: result.id,
    name: result.name,
    country: result.country ?? '',
    countryCode: result.country_code ?? '',
    region: result.admin1,
    latitude: result.latitude,
    longitude: result.longitude,
  }))
}
