import { describe, expect, it } from 'vitest'
import { computeEcoImpact, formatCo2, greenestOption } from './eco'
import { googleMapsUrl, openStreetMapUrl, wazeUrl } from './mapLinks'
import type { AvailableOption } from './travel'

/**
 * Builds an available option.
 * @param mode Travel mode.
 * @param distanceKm Distance.
 * @param durationMin Duration.
 * @returns The option.
 */
const option = (mode: AvailableOption['mode'], distanceKm: number, durationMin: number): AvailableOption => ({
  mode,
  available: true,
  distanceKm,
  durationMin,
  co2Kg: 0,
  costEur: 0,
  notes: [],
})

describe('computeEcoImpact', () => {
  it('computes the CO₂ saved by cycling instead of driving', () => {
    const impact = computeEcoImpact(option('bike', 7, 30), 8)
    expect(impact.savedVsCarKg).toBeCloseTo(8 * 0.218)
    expect(impact.yearlySavedKg).toBeCloseTo(8 * 0.218 * 2 * 220)
    expect(impact.shareOfBudget).toBeCloseTo((8 * 0.218 * 440) / 2000)
    expect(impact.kcal).toBeGreaterThan(0)
  })

  it('counts no saving and no effort for the car itself', () => {
    const impact = computeEcoImpact(option('car', 8, 20), 8)
    expect(impact.savedVsCarKg).toBe(0)
    expect(impact.kcal).toBe(0)
  })

  it('stays consistent without a driving route', () => {
    expect(computeEcoImpact(option('walk', 2, 25), null).savedVsCarKg).toBe(0)
  })
})

describe('greenestOption and formatCo2', () => {
  it('picks the fastest zero-emission mode', () => {
    expect(greenestOption([option('car', 8, 20), option('walk', 7, 90), option('bike', 7, 30)])?.mode).toBe('bike')
  })

  it('formats grams below one kilogram', () => {
    expect(formatCo2(0.35)).toBe('350 g')
    expect(formatCo2(1.744)).toBe('1,7 kg')
    expect(formatCo2(767.4)).toBe('767 kg')
  })
})

describe('navigation links', () => {
  const from = { latitude: 48.8443, longitude: 2.3743 }
  const to = { latitude: 48.8556, longitude: 2.2986 }

  it('builds a Google Maps link with the right mode', () => {
    const url = new URL(googleMapsUrl(from, to, 'bikeshare'))
    expect(url.searchParams.get('travelmode')).toBe('bicycling')
    expect(url.searchParams.get('destination')).toBe('48.855600,2.298600')
  })

  it('builds OpenStreetMap and Waze links', () => {
    expect(new URL(openStreetMapUrl(from, to, 'walk')).searchParams.get('engine')).toBe('fossgis_osrm_foot')
    expect(wazeUrl(to)).toContain('ll=48.855600%2C2.298600')
  })
})
