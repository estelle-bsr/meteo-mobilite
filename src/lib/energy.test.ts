import { describe, expect, it } from 'vitest'
import type { GridPoint } from '../api/energy'
import { formatGigawatts, formatParisTime, intensityLevel, summarizeGrid } from './energy'

/**
 * Builds a grid reading.
 * @param hour UTC hour.
 * @param co2 Carbon intensity (g/kWh).
 * @param gas Gas production (MW).
 * @returns The reading.
 */
const reading = (hour: number, co2: number, gas = 2000): GridPoint => ({
  time: new Date(Date.UTC(2026, 11, 10, hour)),
  co2PerKwh: co2,
  consumptionMw: 60000,
  forecastMw: 61000,
  exchangesMw: -5000,
  production: { nuclear: 45000, wind: 8000, solar: 2000, hydro: 5000, bioenergy: 1000, gas, oil: 0, coal: 0 },
})

describe('summarizeGrid', () => {
  it('finds the lowest and highest moments and the median', () => {
    const summary = summarizeGrid([reading(1, 30), reading(2, 60), reading(3, 45)])!
    expect([summary.lowest.co2PerKwh, summary.highest.co2PerKwh, summary.current.co2PerKwh, summary.median]).toEqual([
      30, 60, 45, 45,
    ])
  })

  it('computes the low-carbon share and hides sources at zero', () => {
    const summary = summarizeGrid([reading(1, 30, 3000)])!
    expect(summary.lowCarbonShare).toBeCloseTo(61000 / 64000)
    expect(summary.mix[0].source).toBe('nuclear')
    expect(summary.mix.some((item) => item.source === 'coal')).toBe(false)
  })

  it('advises to act now in the least carbon-intensive third, to wait in the most', () => {
    expect(summarizeGrid([50, 60, 70, 80, 90, 40].map((co2, index) => reading(index, co2)))!.advice).toBe('good')
    expect(summarizeGrid([30, 35, 40, 45, 50, 90].map((co2, index) => reading(index, co2)))!.advice).toBe('avoid')
  })

  it('returns null without data', () => {
    expect(summarizeGrid([])).toBeNull()
  })
})

describe('energy formats', () => {
  it('formats levels, powers and Paris time', () => {
    expect(intensityLevel(34).label).toBe('Très bas carbone')
    expect(intensityLevel(200).level).toBe('high')
    expect(formatGigawatts(68284)).toBe('68,3 GW')
    expect(formatParisTime(new Date('2026-12-10T09:30:00Z'))).toBe('10:30')
  })
})
