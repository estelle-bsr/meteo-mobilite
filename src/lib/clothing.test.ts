import { describe, expect, it } from 'vitest'
import { getClothingAdvice, type ClothingHour } from './clothing'

/**
 * Builds one forecast hour, mild and dry unless overridden.
 * @param overrides Values to change.
 * @returns The hour.
 */
const hour = (overrides: Partial<ClothingHour> = {}): ClothingHour => ({
  apparentTemperature: 18,
  precipitationProbability: 0,
  weatherCode: 1,
  windSpeed: 10,
  ...overrides,
})

/**
 * Lists the ids of clothing items.
 * @param items Items.
 * @returns Their ids.
 */
const ids = (items: Array<{ id: string }>) => items.map((item) => item.id)

describe('getClothingAdvice', () => {
  it('advises a hat and gloves in freezing weather', () => {
    const advice = getClothingAdvice({
      hours: [hour({ apparentTemperature: -3 }), hour({ apparentTemperature: 1 })],
      uvIndexMax: 1,
    })
    expect(advice.band.id).toBe('freezing')
    expect(ids(advice.accessories)).toContain('winter-accessories')
  })

  it('adds an umbrella and waterproof shoes when rain is likely', () => {
    const advice = getClothingAdvice({ hours: [hour({ precipitationProbability: 70 })], uvIndexMax: 1 })
    expect(ids(advice.accessories)).toContain('umbrella')
    expect(advice.essentials.find((item) => item.id === 'shoes')?.label).toBe('Chaussures imperméables')
  })

  it('replaces the umbrella with a raincoat in strong wind', () => {
    const advice = getClothingAdvice({ hours: [hour({ weatherCode: 63, windSpeed: 55 })], uvIndexMax: 1 })
    expect(ids(advice.accessories)).toContain('raincoat')
    expect(ids(advice.accessories)).not.toContain('umbrella')
  })

  it('protects from sun and heat', () => {
    const advice = getClothingAdvice({ hours: [hour({ apparentTemperature: 31, weatherCode: 0 })], uvIndexMax: 8 })
    expect(advice.band.id).toBe('hot')
    expect(ids(advice.accessories)).toEqual(expect.arrayContaining(['sunglasses', 'sunscreen', 'cap-water']))
  })

  it('warns allergic people when pollen is high', () => {
    const advice = getClothingAdvice({
      hours: [hour()],
      uvIndexMax: 2,
      pollen: { level: 'high', mainSpecies: 'Graminées' },
    })
    expect(advice.accessories.find((item) => item.id === 'pollen')?.detail).toBe('Pollen élevé (graminées)')
  })

  it('suggests layers when the temperature varies a lot', () => {
    const advice = getClothingAdvice({
      hours: [hour({ apparentTemperature: 6 }), hour({ apparentTemperature: 17 })],
      uvIndexMax: 2,
    })
    expect(advice.tips[0]).toMatch(/couches/)
  })
})
