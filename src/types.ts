import type { Place } from './api/addresses'

/** GPS coordinates. */
export type Point = { latitude: number; longitude: number }

/** A city, as returned by the Open-Meteo geocoding search (id = GeoNames id). */
export type City = Point & {
  id: number
  name: string
  country: string
  countryCode: string
  region?: string
}

/** A trip from A to B. */
export type Trip = { from: Place; to: Place }
