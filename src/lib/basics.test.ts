import { describe, expect, it } from 'vitest'
import { getAqiLevel } from './aqi'
import { findNearestNetwork } from './bikes'
import { countryFlag, formatAge, formatDayLabel, formatDuration, formatHour } from './format'
import { distanceKm } from './geo'
import { temperatureRatio } from './temperature'
import { formatDistance, formatTemperature, formatWindSpeed } from './units'
import { getWeatherInfo } from './weatherCodes'

const PARIS = { latitude: 48.8566, longitude: 2.3522 }
const LYON = { latitude: 45.764, longitude: 4.8357 }

describe('units', () => {
  it('formats temperatures in °C and °F', () => {
    expect(formatTemperature(12.4, 'metric')).toBe('12°')
    expect(formatTemperature(0, 'imperial')).toBe('32°')
  })

  it('formats wind speed in km/h and mph', () => {
    expect(formatWindSpeed(12.7, 'metric')).toBe('13 km/h')
    expect(formatWindSpeed(16.09, 'imperial')).toBe('10 mph')
  })

  it('formats distances in m or km', () => {
    expect(formatDistance(0.25)).toBe('250 m')
    expect(formatDistance(1.26)).toBe('1,3 km')
  })
})

describe('format', () => {
  it('formats hours, days and durations', () => {
    expect(formatHour('2026-12-09T08:00')).toBe('8 h')
    expect(formatDayLabel('2026-12-09', 0)).toBe("Aujourd'hui")
    expect(formatDayLabel('2026-12-11', 2)).toBe('ven. 11')
    expect(formatDuration(8.4)).toBe('8 min')
    expect(formatDuration(65)).toBe('1 h 05')
  })

  it('describes the age of data', () => {
    expect(formatAge(20_000)).toBe("à l'instant")
    expect(formatAge(5 * 60_000)).toBe('il y a 5 min')
    expect(formatAge(125 * 60_000)).toBe('il y a 2 h')
  })

  it('builds a flag from a country code', () => {
    expect(countryFlag('FR')).toBe('🇫🇷')
    expect(countryFlag('')).toBe('')
  })
})

describe('geography and weather codes', () => {
  it('computes the Paris–Lyon distance (about 392 km)', () => {
    expect(distanceKm(PARIS, LYON)).toBeCloseTo(392, -1)
  })

  it.each([
    [10, 'good'],
    [35, 'fair'],
    [55, 'moderate'],
    [70, 'poor'],
    [95, 'very-poor'],
    [140, 'extremely-poor'],
  ])('classifies AQI %i as %s', (aqi, id) => {
    expect(getAqiLevel(aqi).id).toBe(id)
  })

  it('translates WMO codes', () => {
    expect(getWeatherInfo(0, true).label).toBe('Ciel dégagé')
    expect(getWeatherInfo(63, true).label).toBe('Pluie')
    expect(getWeatherInfo(81, true).label).toBe('Averses')
    expect(getWeatherInfo(99, true).label).toBe('Orage')
  })

  it('places temperatures on the map colour scale', () => {
    expect(temperatureRatio(-20)).toBe(0)
    expect(temperatureRatio(12.5)).toBeCloseTo(0.5)
    expect(temperatureRatio(40)).toBe(1)
  })
})

describe('bike networks', () => {
  const networks = [
    { id: 'velib', name: 'Vélib', city: 'Paris', ...PARIS },
    { id: 'velov', name: "Vélo'v", city: 'Lyon', ...LYON },
  ]

  it('finds the nearest network', () => {
    expect(findNearestNetwork(networks, { latitude: 48.86, longitude: 2.34 })?.id).toBe('velib')
  })

  it('returns nothing when no network is within 25 km', () => {
    expect(findNearestNetwork(networks, { latitude: 47.2, longitude: -1.55 })).toBeNull()
  })
})
