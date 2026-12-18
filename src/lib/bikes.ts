import type { BikeNetwork, BikeStation } from '../api/citybikes'
import { distanceKm } from './geo'

type Coordinates = { latitude: number; longitude: number }

/** A network counts as "in the city" when its centre is within this distance. */
const MAX_NETWORK_DISTANCE_KM = 25
/** Maximum walking distance between the start (or end) of the trip and a station. */
const MAX_STATION_DISTANCE_KM = 1
/** Walking speed used to estimate the time to reach a station. */
const WALK_SPEED_KMH = 4.5
/** Streets are not straight lines: straight-line distances are increased by this factor. */
const DETOUR_FACTOR = 1.3
/** Time needed to undock and dock a bike. */
const DOCKING_MIN = 2
const MINUTES_PER_HOUR = 60

type StationWithDistance = BikeStation & { distanceKm: number }

export type BikeshareLeg = {
  pickup: StationWithDistance
  dropoff: StationWithDistance
  walkMin: number
  dockingMin: number
}

export type BikeshareResult = { ok: true; leg: BikeshareLeg } | { ok: false; reason: string }

/**
 * Finds the bike-share network closest to a point.
 * @param networks All known networks.
 * @param point Location to serve.
 * @returns The nearest network, or null if none is close enough.
 */
export function findNearestNetwork(networks: BikeNetwork[], point: Coordinates): BikeNetwork | null {
  let nearest: BikeNetwork | null = null
  let nearestDistance = Infinity
  for (const network of networks) {
    const distance = distanceKm(point, network)
    if (distance < nearestDistance) {
      nearest = network
      nearestDistance = distance
    }
  }
  return nearestDistance <= MAX_NETWORK_DISTANCE_KM ? nearest : null
}

/**
 * Finds the closest station matching a condition.
 * @param stations Stations of the network.
 * @param point Reference location.
 * @param accept Condition a station must meet (for example, having a free bike).
 * @returns The closest matching station with its distance, or undefined.
 */
function nearestStation(stations: BikeStation[], point: Coordinates, accept: (station: BikeStation) => boolean) {
  return stations
    .filter(accept)
    .map((station) => ({ ...station, distanceKm: distanceKm(point, station) }))
    .sort((first, second) => first.distanceKm - second.distanceKm)[0]
}

/**
 * Plans a bike-share trip: a station with a bike near the start, a free dock near the end.
 * @param stations Stations of the network, with live availability.
 * @param from Start of the trip.
 * @param to End of the trip.
 * @returns The stations and walking time, or the reason why the trip is impossible.
 */
export function planBikeshare(stations: BikeStation[], from: Coordinates, to: Coordinates): BikeshareResult {
  const pickup = nearestStation(stations, from, (station) => station.freeBikes > 0)
  if (!pickup || pickup.distanceKm > MAX_STATION_DISTANCE_KM) {
    return { ok: false, reason: 'Aucun vélo disponible à moins de 1 km du départ' }
  }

  const dropoff = nearestStation(stations, to, (station) => station.emptySlots > 0)
  if (!dropoff || dropoff.distanceKm > MAX_STATION_DISTANCE_KM) {
    return { ok: false, reason: "Aucune place libre à moins de 1 km de l'arrivée" }
  }

  const walkKm = (pickup.distanceKm + dropoff.distanceKm) * DETOUR_FACTOR
  return {
    ok: true,
    leg: { pickup, dropoff, walkMin: (walkKm / WALK_SPEED_KMH) * MINUTES_PER_HOUR, dockingMin: DOCKING_MIN },
  }
}
