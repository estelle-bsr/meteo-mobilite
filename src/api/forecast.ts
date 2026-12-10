import type { Point } from '../types'
import { fetchJson } from './http'

// https://open-meteo.com/en/docs — all values are metric (°C, km/h); conversion happens at display.
const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast'
const FORECAST_HOURS = 24
const FORECAST_DAYS = 7
/** Two hours of quarter-hours, plus the quarter-hour that has just ended (dropped below). */
const NOWCAST_SLOTS = 9
const NOWCAST_KEPT_SLOTS = 8

type CurrentWeather = {
  time: string // local time of the city, for example "2026-12-09T15:30"
  temperature: number
  apparentTemperature: number
  humidity: number
  windSpeed: number
  weatherCode: number
  isDay: boolean
}

export type NowcastPoint = { time: string; precipitationMm: number } // `time` is the end of the quarter-hour

export type HourlyPoint = {
  time: string
  temperature: number
  apparentTemperature: number
  precipitationProbability: number
  weatherCode: number
  windSpeed: number
}

export type DailyForecast = {
  date: string
  weatherCode: number
  temperatureMax: number
  temperatureMin: number
  precipitationProbability: number
  uvIndexMax: number
  sunrise: string
  sunset: string
}

export type Forecast = {
  timezone: string
  current: CurrentWeather
  nowcast: NowcastPoint[]
  hourly: HourlyPoint[]
  daily: DailyForecast[]
}

export type CurrentSnapshot = { temperature: number; weatherCode: number; isDay: boolean }

type ForecastResponse = {
  timezone: string
  current: {
    time: string
    temperature_2m: number
    apparent_temperature: number
    relative_humidity_2m: number
    wind_speed_10m: number
    weather_code: number
    is_day: 0 | 1
  }
  minutely_15: { time: string[]; precipitation: (number | null)[] }
  hourly: {
    time: string[]
    temperature_2m: number[]
    apparent_temperature: number[]
    precipitation_probability: (number | null)[]
    weather_code: number[]
    wind_speed_10m: number[]
  }
  daily: {
    time: string[]
    weather_code: number[]
    temperature_2m_max: number[]
    temperature_2m_min: number[]
    precipitation_probability_max: (number | null)[]
    uv_index_max: (number | null)[]
    sunrise: string[]
    sunset: string[]
  }
}

/**
 * Converts the API "current" block.
 * @param current Raw block.
 * @returns Current conditions.
 */
function toCurrent(current: ForecastResponse['current']): CurrentWeather {
  return {
    time: current.time,
    temperature: current.temperature_2m,
    apparentTemperature: current.apparent_temperature,
    humidity: current.relative_humidity_2m,
    windSpeed: current.wind_speed_10m,
    weatherCode: current.weather_code,
    isDay: current.is_day === 1,
  }
}

/**
 * Converts the parallel arrays of the "hourly" block into one object per hour.
 * @param hourly Raw block.
 * @returns Hourly forecast.
 */
function toHourly(hourly: ForecastResponse['hourly']): HourlyPoint[] {
  return hourly.time.map((time, i) => ({
    time,
    temperature: hourly.temperature_2m[i],
    apparentTemperature: hourly.apparent_temperature[i],
    precipitationProbability: hourly.precipitation_probability[i] ?? 0,
    weatherCode: hourly.weather_code[i],
    windSpeed: hourly.wind_speed_10m[i],
  }))
}

/**
 * Converts the parallel arrays of the "daily" block into one object per day.
 * @param daily Raw block.
 * @returns Daily forecast.
 */
function toDaily(daily: ForecastResponse['daily']): DailyForecast[] {
  return daily.time.map((date, i) => ({
    date,
    weatherCode: daily.weather_code[i],
    temperatureMax: daily.temperature_2m_max[i],
    temperatureMin: daily.temperature_2m_min[i],
    precipitationProbability: daily.precipitation_probability_max[i] ?? 0,
    uvIndexMax: daily.uv_index_max[i] ?? 0,
    sunrise: daily.sunrise[i],
    sunset: daily.sunset[i],
  }))
}

/**
 * Converts the quarter-hour precipitation, keeping only the coming slots.
 * @param minutely Raw block.
 * @param currentTime Start of the current quarter-hour.
 * @returns Precipitation for the next two hours.
 */
function toNowcast(minutely: ForecastResponse['minutely_15'], currentTime: string): NowcastPoint[] {
  return minutely.time
    .map((time, i) => ({ time, precipitationMm: minutely.precipitation[i] ?? 0 }))
    .filter((point) => point.time > currentTime)
    .slice(0, NOWCAST_KEPT_SLOTS)
}

/**
 * Fetches the full forecast of a place.
 * @param point Location.
 * @param signal Cancellation signal.
 * @returns Current conditions, next two hours, next 24 hours and next 7 days, in local time.
 */
export async function fetchForecast(point: Point, signal?: AbortSignal): Promise<Forecast> {
  const params = new URLSearchParams({
    latitude: String(point.latitude),
    longitude: String(point.longitude),
    current: 'temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code,is_day',
    minutely_15: 'precipitation',
    forecast_minutely_15: String(NOWCAST_SLOTS),
    hourly: 'temperature_2m,apparent_temperature,precipitation_probability,weather_code,wind_speed_10m',
    daily:
      'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,uv_index_max,sunrise,sunset',
    forecast_hours: String(FORECAST_HOURS),
    forecast_days: String(FORECAST_DAYS),
    timezone: 'auto',
  })
  const data = await fetchJson<ForecastResponse>(`${FORECAST_URL}?${params}`, signal)
  return {
    timezone: data.timezone,
    current: toCurrent(data.current),
    nowcast: toNowcast(data.minutely_15, data.current.time),
    hourly: toHourly(data.hourly),
    daily: toDaily(data.daily),
  }
}

/**
 * Fetches the current weather of several places in one request (comma-separated coordinates).
 * @param points Locations.
 * @param signal Cancellation signal.
 * @returns One snapshot per location, in the same order.
 */
export async function fetchCurrentForMany(points: Point[], signal?: AbortSignal): Promise<CurrentSnapshot[]> {
  const params = new URLSearchParams({
    latitude: points.map((point) => point.latitude).join(','),
    longitude: points.map((point) => point.longitude).join(','),
    current: 'temperature_2m,weather_code,is_day',
    timezone: 'auto',
  })
  type Item = { current: { temperature_2m: number; weather_code: number; is_day: 0 | 1 } }
  const data = await fetchJson<Item | Item[]>(`${FORECAST_URL}?${params}`, signal)
  const items = Array.isArray(data) ? data : [data] // a single place returns an object, not an array
  return items.map(({ current }) => ({
    temperature: current.temperature_2m,
    weatherCode: current.weather_code,
    isDay: current.is_day === 1,
  }))
}
