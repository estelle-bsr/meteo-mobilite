import type { Point } from '../types'
import { fetchJson } from './http'

// API Adresse (Base Adresse Nationale), France only: https://adresse.data.gouv.fr/outils/api-doc/adresse
const ADDRESS_URL = 'https://api-adresse.data.gouv.fr/search/'
const RESULT_COUNT = 5

/** A precise place (address, street or town) used as a trip end. */
export type Place = {
  id: string
  label: string
  name: string
  context: string
  latitude: number
  longitude: number
}

type AddressResponse = {
  features: Array<{
    geometry: { coordinates: [number, number] }
    properties: { id: string; label: string; name: string; postcode?: string; city?: string }
  }>
}

/**
 * Searches French addresses, nearby results first.
 * @param query Text typed by the viewer (3 characters or more).
 * @param near Point used to rank nearby results first (the displayed city).
 * @param signal Cancellation signal.
 * @returns Matching places.
 */
export async function searchAddresses(query: string, near: Point, signal?: AbortSignal): Promise<Place[]> {
  const params = new URLSearchParams({
    q: query,
    limit: String(RESULT_COUNT),
    autocomplete: '1',
    lat: String(near.latitude),
    lon: String(near.longitude),
  })
  const data = await fetchJson<AddressResponse>(`${ADDRESS_URL}?${params}`, signal)
  return data.features.map(({ geometry, properties }) => ({
    id: properties.id,
    label: properties.label,
    name: properties.name,
    context: [properties.postcode, properties.city].filter(Boolean).join(' '),
    latitude: geometry.coordinates[1],
    longitude: geometry.coordinates[0],
  }))
}
