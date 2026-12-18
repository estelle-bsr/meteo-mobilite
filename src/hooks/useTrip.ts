/*
 * Everything needed to compare travel modes for a trip: three routes (walking, cycling,
 * driving), weather and air quality at departure, and the bike-share stations.
 */
import { useQueries, useQuery, type UseQueryResult } from '@tanstack/react-query'
import type { AirQuality } from '../api/airQuality'
import { fetchBikeNetworks, fetchBikeStations, type BikeNetwork, type BikeStation } from '../api/citybikes'
import type { Forecast } from '../api/forecast'
import { fetchRoute, type Route, type RoutingProfile } from '../api/routing'
import { findNearestNetwork, planBikeshare, type BikeshareLeg } from '../lib/bikes'
import { maxOf } from '../lib/format'
import { HOUR_MS, MINUTE_MS } from '../lib/time'
import {
  buildOptions,
  rateOptions,
  type BikeshareSummary,
  type Priority,
  type RatedOption,
  type TravelOption,
  type TripConditions,
} from '../lib/travel'
import type { Point, Trip } from '../types'
import { airQualityQuery, forecastQuery, pointKey, REFRESH_MS } from './queries'

const PROFILES: RoutingProfile[] = ['foot', 'bike', 'car']
const ROUTE_STALE_MS = 30 * MINUTE_MS
const STATIONS_STALE_MS = MINUTE_MS
const CONDITIONS_HOURS = 2 // rain risk considered over the next two hours

type Freshness = { updatedAt: number; failed: boolean; fetching: boolean }

export type TripResult = {
  isPending: boolean
  error: unknown
  retry: () => void
  freshness: Freshness
  ranked: RatedOption[]
  options: TravelOption[]
  routes: { walk: Route | null; bike: Route | null; car: Route | null } | null
  bikeshareLeg: BikeshareLeg | null
}

/**
 * Fetches the walking, cycling and driving routes in parallel.
 * @param trip Trip ends.
 * @returns One query per profile, in the order of PROFILES.
 */
function useRoutes(trip: Trip) {
  return useQueries({
    queries: PROFILES.map((profile) => ({
      queryKey: ['route', profile, ...pointKey(trip.from), ...pointKey(trip.to)],
      queryFn: ({ signal }: { signal: AbortSignal }) => fetchRoute(profile, trip.from, trip.to, signal),
      staleTime: ROUTE_STALE_MS,
    })),
  })
}

/**
 * Finds the bike-share network near a point and loads its stations.
 * @param point Start of the trip.
 * @returns Networks query, nearest network and stations query (dependent request).
 */
function useBikeAvailability(point: Point) {
  const networks = useQuery({
    queryKey: ['bike-networks'],
    queryFn: ({ signal }) => fetchBikeNetworks(signal),
    staleTime: HOUR_MS,
  })
  const network = networks.data ? findNearestNetwork(networks.data, point) : null
  const stations = useQuery({
    queryKey: ['bike-stations', network?.id],
    queryFn: ({ signal }) => fetchBikeStations(network!.id, signal),
    enabled: network !== null,
    staleTime: STATIONS_STALE_MS,
    refetchInterval: REFRESH_MS.bikes,
  })
  return { networks, network, stations }
}

/**
 * Describes the bike-share possibility for the comparison.
 * @param stations Live stations, if loaded.
 * @param network Nearest network, if any.
 * @param failed Whether bike data could not be loaded.
 * @param trip Trip ends.
 * @returns The plan summary and the stations to show on the map.
 */
function bikeshareFor(stations: BikeStation[] | undefined, network: BikeNetwork | null, failed: boolean, trip: Trip) {
  const plan = network && stations ? planBikeshare(stations, trip.from, trip.to) : null
  if (plan?.ok) {
    const { pickup, dropoff, walkMin, dockingMin } = plan.leg
    const summary: BikeshareSummary = {
      ok: true,
      walkMin,
      dockingMin,
      pickupName: pickup.name,
      pickupBikes: pickup.freeBikes,
      dropoffName: dropoff.name,
      dropoffSlots: dropoff.emptySlots,
    }
    return { summary, leg: plan.leg }
  }
  const reason = plan
    ? plan.reason
    : failed
      ? 'Disponibilité des vélos inconnue'
      : 'Pas de réseau de vélos en libre-service ici'
  return { summary: { ok: false, reason } as BikeshareSummary, leg: null }
}

/**
 * Extracts the conditions at departure used to rate the modes.
 * @param forecast Forecast at the start point.
 * @param air Air quality at the start point, if available.
 * @returns Trip conditions.
 */
function conditionsFrom(forecast: Forecast, air: AirQuality | undefined): TripConditions {
  return {
    apparentTemperature: forecast.current.apparentTemperature,
    windSpeed: forecast.current.windSpeed,
    weatherCode: forecast.current.weatherCode,
    precipitationProbability: maxOf(
      forecast.hourly.slice(0, CONDITIONS_HOURS).map((hour) => hour.precipitationProbability),
    ),
    europeanAqi: air?.europeanAqi ?? null,
  }
}

/**
 * Computes how fresh the displayed result is (the oldest data used).
 * @param queries Queries whose data is used.
 * @returns Oldest update time, and whether a refresh failed or is running.
 */
function freshnessOf(queries: UseQueryResult<unknown>[]): Freshness {
  const used = queries.filter((query) => query.data !== undefined)
  return {
    updatedAt: used.length ? Math.min(...used.map((query) => query.dataUpdatedAt)) : 0,
    failed: used.some((query) => query.isError),
    fetching: used.some((query) => query.isFetching),
  }
}

/**
 * Loads and compares every travel mode for a trip.
 * @param trip Trip ends.
 * @param priority Weighting of the criteria.
 * @returns Loading state, ranked options, routes for the map and bike-share stations.
 */
export function useTrip(trip: Trip, priority: Priority): TripResult {
  const [walk, bike, car] = useRoutes(trip)
  const forecast = useQuery(forecastQuery(trip.from))
  const air = useQuery(airQualityQuery(trip.from))
  const { networks, network, stations } = useBikeAvailability(trip.from)
  const routes = [walk, bike, car]

  const isPending =
    routes.some((route) => route.isPending) ||
    forecast.isPending ||
    air.isPending ||
    networks.isPending ||
    (network !== null && stations.isPending)
  const error =
    (!forecast.data && forecast.error) || (routes.every((route) => route.isError && !route.data) ? walk.error : null)
  /**
   * Runs the failed requests again.
   */
  function retry() {
    for (const query of [...routes, forecast]) if (query.isError) void query.refetch()
  }
  const freshness = freshnessOf([...routes, forecast, ...(network ? [stations] : [])])
  if (isPending || error || !forecast.data) {
    return { isPending, error, retry, freshness, ranked: [], options: [], routes: null, bikeshareLeg: null }
  }

  const bikeshare = bikeshareFor(stations.data, network, networks.isError || stations.isError, trip)
  const data = { walk: walk.data ?? null, bike: bike.data ?? null, car: car.data ?? null }
  const options = buildOptions({ ...data, bikeshare: bikeshare.summary })
  const ranked = rateOptions(options, conditionsFrom(forecast.data, air.data), priority)
  return { isPending: false, error: null, retry, freshness, ranked, options, routes: data, bikeshareLeg: bikeshare.leg }
}
