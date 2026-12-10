/* Routes and markers of the trip map, built from the trip result. */
import type { MapMarker, MapPath } from '../components/RouteMap'
import type { TripResult } from '../hooks/useTrip'
import type { TravelMode } from '../lib/travel'
import type { Trip } from '../types'

/** Colour token of each travel mode (see tokens.css). */
const MODE_COLOR_TOKEN: Record<TravelMode, string> = {
  walk: '--color-mode-walk',
  bike: '--color-mode-bike',
  bikeshare: '--color-mode-bikeshare',
  car: '--color-mode-car',
}

const DRAWN_MODES = ['walk', 'bike', 'car'] as const

/**
 * Builds the map layers. The bike-share option follows the cycling route, with its two stations.
 * @param trip Trip ends.
 * @param result Trip result (routes and bike-share stations).
 * @param shown Mode highlighted on the map.
 * @returns Routes and markers.
 */
export function tripMapLayers(
  trip: Trip,
  result: Pick<TripResult, 'routes' | 'bikeshareLeg'>,
  shown: TravelMode | undefined,
) {
  const markers: MapMarker[] = [
    { id: 'from', point: trip.from, colorToken: '--color-marker-start', label: `Départ : ${trip.from.name}` },
    { id: 'to', point: trip.to, colorToken: '--color-marker-end', label: `Arrivée : ${trip.to.name}` },
  ]
  const highlighted = shown === 'bikeshare' ? 'bike' : shown
  const paths: MapPath[] = DRAWN_MODES.flatMap((mode) => {
    const points = result.routes?.[mode]?.path
    const colorToken = MODE_COLOR_TOKEN[shown === 'bikeshare' ? 'bikeshare' : mode]
    return points ? [{ id: mode, points, colorToken, highlighted: mode === highlighted }] : []
  })
  if (shown === 'bikeshare' && result.bikeshareLeg) {
    for (const station of [result.bikeshareLeg.pickup, result.bikeshareLeg.dropoff]) {
      markers.push({
        id: station.id,
        point: station,
        colorToken: MODE_COLOR_TOKEN.bikeshare,
        label: `Station : ${station.name}`,
        small: true,
      })
    }
  }
  return { paths, markers }
}
