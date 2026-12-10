/* Links that open a route in a navigation app, built from each service's public URL format (no API key). */
import type { Point } from '../types'
import type { TravelMode } from './travel'

const COORDINATE_DECIMALS = 6

/**
 * Formats a point as "latitude,longitude".
 * @param point GPS point.
 * @returns The coordinates with six decimals (about 10 cm).
 */
function coordinates(point: Point): string {
  return `${point.latitude.toFixed(COORDINATE_DECIMALS)},${point.longitude.toFixed(COORDINATE_DECIMALS)}`
}

/**
 * Builds a Google Maps directions link (https://developers.google.com/maps/documentation/urls).
 * @param from Start point.
 * @param to End point.
 * @param mode Travel mode.
 * @returns The URL.
 */
export function googleMapsUrl(from: Point, to: Point, mode: TravelMode): string {
  const travelmode = mode === 'walk' ? 'walking' : mode === 'car' ? 'driving' : 'bicycling'
  const params = new URLSearchParams({ api: '1', origin: coordinates(from), destination: coordinates(to), travelmode })
  return `https://www.google.com/maps/dir/?${params}`
}

/**
 * Builds a link to the openstreetmap.org route planner (same routing servers as this app).
 * @param from Start point.
 * @param to End point.
 * @param mode Travel mode.
 * @returns The URL.
 */
export function openStreetMapUrl(from: Point, to: Point, mode: TravelMode): string {
  const engine = mode === 'walk' ? 'fossgis_osrm_foot' : mode === 'car' ? 'fossgis_osrm_car' : 'fossgis_osrm_bike'
  const params = new URLSearchParams({ engine, route: `${coordinates(from)};${coordinates(to)}` })
  return `https://www.openstreetmap.org/directions?${params}`
}

/**
 * Builds a Waze link (driving only, from the phone's current position).
 * @param to Destination.
 * @returns The URL.
 */
export function wazeUrl(to: Point): string {
  const params = new URLSearchParams({ ll: coordinates(to), navigate: 'yes' })
  return `https://waze.com/ul?${params}`
}
