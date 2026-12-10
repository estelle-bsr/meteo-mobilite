import type { Point } from '../types'
import { ApiError, fetchJson } from './http'

// OSRM routing on the public FOSSGIS servers (free, no key): https://routing.openstreetmap.de/about.html
const ROUTING_URL = 'https://routing.openstreetmap.de'
const METRES_PER_KM = 1000
const SECONDS_PER_MINUTE = 60
const HTTP_BAD_REQUEST = 400

export type RoutingProfile = 'foot' | 'bike' | 'car'

export type Route = {
  distanceKm: number
  durationMin: number
  path: Array<[number, number]> // [latitude, longitude], as expected by Leaflet
}

type OsrmResponse = {
  code: string
  routes?: Array<{ distance: number; duration: number; geometry: { coordinates: Array<[number, number]> } }>
}

/**
 * Computes a route.
 * @param profile Walking, cycling or driving.
 * @param from Start point.
 * @param to End point.
 * @param signal Cancellation signal.
 * @returns The route, or null if no path exists for this mode (OSRM answers 400 "NoRoute").
 */
export async function fetchRoute(
  profile: RoutingProfile,
  from: Point,
  to: Point,
  signal?: AbortSignal,
): Promise<Route | null> {
  const coordinates = `${from.longitude},${from.latitude};${to.longitude},${to.latitude}`
  const url = `${ROUTING_URL}/routed-${profile}/route/v1/driving/${coordinates}?overview=full&geometries=geojson`
  let data: OsrmResponse
  try {
    data = await fetchJson<OsrmResponse>(url, signal)
  } catch (error) {
    if (error instanceof ApiError && error.status === HTTP_BAD_REQUEST) return null
    throw error
  }
  const route = data.routes?.[0]
  if (data.code !== 'Ok' || !route) return null
  return {
    distanceKm: route.distance / METRES_PER_KM,
    durationMin: route.duration / SECONDS_PER_MINUTE,
    path: route.geometry.coordinates.map(([longitude, latitude]) => [latitude, longitude]),
  }
}
