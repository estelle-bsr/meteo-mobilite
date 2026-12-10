import { describe, expect, it } from 'vitest'
import { planBikeshare } from './bikes'
import { buildOptions, rateOptions, type BikeshareSummary, type TripConditions } from './travel'

const NICE: TripConditions = {
  apparentTemperature: 18,
  windSpeed: 10,
  weatherCode: 1,
  precipitationProbability: 0,
  europeanAqi: 20,
}
const RAINY: TripConditions = { ...NICE, weatherCode: 63, precipitationProbability: 90 }
const BIKESHARE_OK: BikeshareSummary = {
  ok: true,
  walkMin: 4,
  dockingMin: 2,
  pickupName: 'Gare',
  pickupBikes: 5,
  dropoffName: 'Musée',
  dropoffSlots: 3,
}

/**
 * Builds the options of a trip with typical urban speeds.
 * @param km Trip length.
 * @param bikeshare Bike-share plan.
 * @returns The four options.
 */
function options(km: number, bikeshare: BikeshareSummary = BIKESHARE_OK) {
  return buildOptions({
    walk: { distanceKm: km, durationMin: km * 13 },
    bike: { distanceKm: km, durationMin: km * 4 },
    car: { distanceKm: km * 1.1, durationMin: km * 2.5 },
    bikeshare,
  })
}

describe('buildOptions', () => {
  it('rules out walking beyond one hour', () => {
    expect(options(8).find((option) => option.mode === 'walk')).toMatchObject({ available: false })
  })

  it('adds the walk to the stations to bike-share trips', () => {
    expect(options(3).find((option) => option.mode === 'bikeshare')).toMatchObject({
      available: true,
      durationMin: 12 + 4 + 2,
    })
  })

  it('explains why bike-share is unavailable', () => {
    const bikeshare = options(3, { ok: false, reason: 'Aucun vélo' }).find((option) => option.mode === 'bikeshare')
    expect(bikeshare).toEqual({ mode: 'bikeshare', available: false, reason: 'Aucun vélo' })
  })

  it('computes CO₂, cost and parking for the car', () => {
    const car = options(10).find((option) => option.mode === 'car')
    expect(car).toMatchObject({ available: true, durationMin: 25 + 5 })
    expect(car?.available && car.co2Kg).toBeCloseTo(11 * 0.218)
    expect(car?.available && car.costEur).toBeCloseTo(11 * 0.15)
  })
})

describe('rateOptions', () => {
  it('recommends cycling in fine weather on an urban trip', () => {
    expect(rateOptions(options(4), NICE)[0].mode).toBe('bike')
  })

  it('avoids active modes in the rain', () => {
    const ranked = rateOptions(options(4), RAINY)
    expect(ranked[0].mode).toBe('car')
    expect(ranked.find((option) => option.mode === 'bike')?.cons).toContain('Pluie en cours')
  })

  it('still recommends cycling in the rain with the planet priority', () => {
    expect(rateOptions(options(4), RAINY, 'planet')[0].mode).toBe('bike')
  })

  it('prefers walking for a very short trip', () => {
    expect(rateOptions(options(0.5), NICE)[0].mode).toBe('walk')
  })

  it('returns an empty list when no mode is available', () => {
    expect(rateOptions([{ mode: 'walk', available: false, reason: 'x' }], NICE)).toEqual([])
  })
})

describe('planBikeshare', () => {
  const from = { latitude: 48.8443, longitude: 2.3735 }
  const to = { latitude: 48.8556, longitude: 2.2986 }

  it('picks a station with a bike near the start and a free dock near the end', () => {
    const stations = [
      { id: '1', name: 'Vide', latitude: 48.8444, longitude: 2.3736, freeBikes: 0, emptySlots: 10 },
      { id: '2', name: 'Départ', latitude: 48.845, longitude: 2.374, freeBikes: 4, emptySlots: 0 },
      { id: '3', name: 'Arrivée', latitude: 48.8558, longitude: 2.2986, freeBikes: 0, emptySlots: 6 },
    ]
    const result = planBikeshare(stations, from, to)
    expect(result.ok && [result.leg.pickup.name, result.leg.dropoff.name]).toEqual(['Départ', 'Arrivée'])
  })

  it('fails when no station is within 1 km', () => {
    expect(planBikeshare([], from, to)).toMatchObject({ ok: false })
  })
})
