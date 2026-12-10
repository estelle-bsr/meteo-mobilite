/*
 * Every remote data source goes through TanStack Query, which handles caching, loading and
 * error states, retries, cancellation and periodic refresh. Query options are shared so that
 * two components asking for the same data share the same request and cache entry.
 */
import { keepPreviousData, queryOptions, useQuery } from '@tanstack/react-query'
import { searchAddresses } from '../api/addresses'
import { fetchKioskConfig, fetchPublicHolidays, fetchSchoolHolidays } from '../api/agenda'
import { fetchAirQuality } from '../api/airQuality'
import { fetchGrid } from '../api/energy'
import { fetchCurrentForMany, fetchForecast } from '../api/forecast'
import { searchCities } from '../api/geocoding'
import { fetchCurrencies, fetchCryptos } from '../api/markets'
import { fetchHeadlines, type NewsCategory } from '../api/news'
import { FRANCE_REGIONS } from '../data/franceRegions'
import { DEFAULT_CONFIG, type KioskConfig, type SchoolZone } from '../lib/kioskConfig'
import { DAY_MS, HOUR_MS, MINUTE_MS } from '../lib/time'
import type { Point } from '../types'

/** How often each source is refreshed while the kiosk is on. */
export const REFRESH_MS = {
  weather: 15 * MINUTE_MS,
  airQuality: 30 * MINUTE_MS,
  bikes: 2 * MINUTE_MS,
  news: 10 * MINUTE_MS,
  grid: 15 * MINUTE_MS,
  currencies: HOUR_MS,
  cryptos: 5 * MINUTE_MS,
  config: 10 * MINUTE_MS,
} as const

const CACHE_KEY_DECIMALS = 3 // about 100 m: nearby points share the same cache entry
export const MIN_CITY_QUERY = 2
export const MIN_ADDRESS_QUERY = 3 // the address API requires 3 characters

/**
 * Builds a cache key part from coordinates.
 * @param point GPS point.
 * @returns Rounded latitude and longitude.
 */
export const pointKey = (point: Point) => [
  point.latitude.toFixed(CACHE_KEY_DECIMALS),
  point.longitude.toFixed(CACHE_KEY_DECIMALS),
]

/**
 * Query options for the forecast of a place.
 * @param point Location.
 * @returns Options usable by useQuery or useQueries.
 */
export const forecastQuery = (point: Point) =>
  queryOptions({
    queryKey: ['forecast', ...pointKey(point)],
    queryFn: ({ signal }) => fetchForecast(point, signal),
    refetchInterval: REFRESH_MS.weather,
  })

/**
 * Query options for the air quality of a place.
 * @param point Location.
 * @returns Options usable by useQuery or useQueries.
 */
export const airQualityQuery = (point: Point) =>
  queryOptions({
    queryKey: ['air-quality', ...pointKey(point)],
    queryFn: ({ signal }) => fetchAirQuality(point, signal),
    refetchInterval: REFRESH_MS.airQuality,
  })

/**
 * Forecast of a place.
 * @param point Location.
 * @returns The query result.
 */
export const useForecast = (point: Point) => useQuery(forecastQuery(point))

/**
 * Air quality and pollen of a place.
 * @param point Location.
 * @returns The query result.
 */
export const useAirQuality = (point: Point) => useQuery(airQualityQuery(point))

/**
 * City search, keeping previous results while typing.
 * @param query Debounced text (no request under 2 characters).
 * @returns The query result.
 */
export function useCitySearch(query: string) {
  return useQuery({
    queryKey: ['city-search', query],
    queryFn: ({ signal }) => searchCities(query, signal),
    enabled: query.length >= MIN_CITY_QUERY,
    placeholderData: keepPreviousData,
    staleTime: HOUR_MS,
  })
}

/**
 * French address search, nearby results first.
 * @param query Debounced text (no request under 3 characters).
 * @param near Point used to rank results.
 * @returns The query result.
 */
export function useAddressSearch(query: string, near: Point) {
  return useQuery({
    queryKey: ['address-search', query, ...pointKey(near)],
    queryFn: ({ signal }) => searchAddresses(query, near, signal),
    enabled: query.length >= MIN_ADDRESS_QUERY,
    placeholderData: keepPreviousData,
    staleTime: HOUR_MS,
  })
}

/**
 * Current weather of the 13 regional capitals, in one request (France map).
 * @returns The query result, in the order of FRANCE_REGIONS.
 */
export function useRegionsWeather() {
  return useQuery({
    queryKey: ['regions-current'],
    queryFn: ({ signal }) =>
      fetchCurrentForMany(
        FRANCE_REGIONS.map((region) => region.capital),
        signal,
      ),
    refetchInterval: REFRESH_MS.weather,
  })
}

/**
 * Latest franceinfo headlines of a category.
 * @param category Feed identifier.
 * @returns The query result.
 */
export function useHeadlines(category: NewsCategory) {
  return useQuery({
    queryKey: ['news', category],
    queryFn: ({ signal }) => fetchHeadlines(category, signal),
    refetchInterval: REFRESH_MS.news,
  })
}

/**
 * Euro reference rates over the last month.
 * @returns The query result.
 */
export function useCurrencies() {
  return useQuery({
    queryKey: ['currencies'],
    queryFn: ({ signal }) => fetchCurrencies(signal),
    staleTime: HOUR_MS,
    refetchInterval: REFRESH_MS.currencies,
  })
}

/**
 * Main cryptocurrencies in euros.
 * @returns The query result.
 */
export function useCryptos() {
  return useQuery({
    queryKey: ['cryptos'],
    queryFn: ({ signal }) => fetchCryptos(signal),
    refetchInterval: REFRESH_MS.cryptos,
  })
}

/**
 * French power grid readings of the last 24 hours.
 * @returns The query result.
 */
export function useGrid() {
  return useQuery({ queryKey: ['grid'], queryFn: ({ signal }) => fetchGrid(signal), refetchInterval: REFRESH_MS.grid })
}

/**
 * Company configuration, reread periodically so that edits appear without a restart.
 * @returns The configuration, or the defaults while loading or on error.
 */
export function useKioskConfig(): KioskConfig {
  const query = useQuery({
    queryKey: ['kiosk-config'],
    queryFn: ({ signal }) => fetchKioskConfig(signal),
    refetchInterval: REFRESH_MS.config,
  })
  return query.data ?? DEFAULT_CONFIG
}

/**
 * Public holidays of mainland France.
 * @returns The query result.
 */
export function usePublicHolidays() {
  return useQuery({
    queryKey: ['public-holidays'],
    queryFn: ({ signal }) => fetchPublicHolidays(signal),
    staleTime: DAY_MS,
  })
}

/**
 * School holidays of a zone.
 * @param zone School zone, or null to disable the request.
 * @returns The query result.
 */
export function useSchoolHolidays(zone: SchoolZone | null) {
  return useQuery({
    queryKey: ['school-holidays', zone],
    queryFn: ({ signal }) => fetchSchoolHolidays(zone!, signal),
    enabled: zone !== null,
    staleTime: DAY_MS,
  })
}
