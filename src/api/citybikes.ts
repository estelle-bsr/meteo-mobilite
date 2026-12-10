import { fetchJson } from './http'

// Bike-share networks worldwide: https://api.citybik.es/v2/
const CITYBIKES_URL = 'https://api.citybik.es/v2/networks'

export type BikeNetwork = { id: string; name: string; city: string; latitude: number; longitude: number }
export type BikeStation = {
  id: string
  name: string
  latitude: number
  longitude: number
  freeBikes: number
  emptySlots: number
}

type NetworksResponse = {
  networks: Array<{ id: string; name: string; location: { city: string; latitude: number; longitude: number } }>
}
type StationsResponse = {
  network: {
    stations: Array<{
      id: string
      name: string
      latitude: number
      longitude: number
      free_bikes: number | null
      empty_slots: number | null
    }>
  }
}

/**
 * Lists every bike-share network (about 800; the list rarely changes).
 * @param signal Cancellation signal.
 * @returns Networks with their location.
 */
export async function fetchBikeNetworks(signal?: AbortSignal): Promise<BikeNetwork[]> {
  const data = await fetchJson<NetworksResponse>(`${CITYBIKES_URL}?fields=id,name,location`, signal)
  return data.networks.map((network) => ({
    id: network.id,
    name: network.name,
    city: network.location.city,
    latitude: network.location.latitude,
    longitude: network.location.longitude,
  }))
}

/**
 * Lists the stations of a network with live availability.
 * @param networkId Network identifier.
 * @param signal Cancellation signal.
 * @returns Stations with free bikes and empty docks.
 */
export async function fetchBikeStations(networkId: string, signal?: AbortSignal): Promise<BikeStation[]> {
  const data = await fetchJson<StationsResponse>(
    `${CITYBIKES_URL}/${encodeURIComponent(networkId)}?fields=stations`,
    signal,
  )
  return data.network.stations.map((station) => ({
    id: station.id,
    name: station.name,
    latitude: station.latitude,
    longitude: station.longitude,
    freeBikes: station.free_bikes ?? 0,
    emptySlots: station.empty_slots ?? 0,
  }))
}
