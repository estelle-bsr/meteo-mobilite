import { describe, expect, it } from 'vitest'
import { DEFAULT_CONFIG, parseKioskConfig } from './kioskConfig'

describe('kiosk configuration', () => {
  it('keeps valid values and drops invalid ones', () => {
    const config = parseKioskConfig({
      demo: false,
      organisation: 'ACME',
      ticker: ['Bonjour', 42, ''],
      announcements: [
        { title: 'Réunion', text: 'Salle A', date: '2026-12-15' },
        { text: 'no title' },
        { title: 'Bad date', date: '15/12' },
      ],
      offices: [
        { name: 'Tokyo', timeZone: 'Asia/Tokyo' },
        { name: 'Atlantis', timeZone: 'Sea/Deep' },
      ],
      schoolZone: 'Zone B',
    })
    expect(config.organisation).toBe('ACME')
    expect(config.demo).toBe(false)
    expect(config.ticker).toEqual(['Bonjour'])
    expect(config.announcements).toEqual([
      { title: 'Réunion', text: 'Salle A', date: '2026-12-15' },
      { title: 'Bad date', text: '', date: null },
    ])
    expect(config.offices).toEqual([{ name: 'Tokyo', timeZone: 'Asia/Tokyo' }])
    expect(config.schoolZone).toBe('Zone B')
  })

  it('reads the default city, compared cities, units and trip', () => {
    const config = parseKioskConfig({
      city: { name: 'Nantes', latitude: 47.2184, longitude: -1.5536, countryCode: 'FR' },
      comparedCities: [
        { name: 'Brest', latitude: 48.39, longitude: -4.49 },
        { name: 'Nowhere', latitude: 200, longitude: 0 },
      ],
      units: 'imperial',
      defaultTrip: {
        from: { name: 'A', latitude: 47.2, longitude: -1.55 },
        to: { name: 'B', context: '44000 Nantes', latitude: 47.21, longitude: -1.56 },
      },
    })
    expect(config.city).toMatchObject({ name: 'Nantes', countryCode: 'FR' })
    expect(config.comparedCities.map((city) => city.name)).toEqual(['Brest'])
    expect(config.units).toBe('imperial')
    expect(config.defaultTrip.to).toMatchObject({ name: 'B', label: 'B, 44000 Nantes' })
  })

  it('chooses the pages and their order', () => {
    expect(parseKioskConfig({ pages: ['info', 'weather', 'unknown', 'weather'] }).pages).toEqual(['info', 'weather'])
    expect(parseKioskConfig({ pages: [] }).pages).toEqual(DEFAULT_CONFIG.pages)
  })

  it('falls back to defaults for an unreadable file or invalid parts', () => {
    expect(parseKioskConfig('not an object')).toEqual(DEFAULT_CONFIG)
    expect(parseKioskConfig({ offices: [], defaultTrip: { from: {} } })).toMatchObject({
      offices: DEFAULT_CONFIG.offices,
      defaultTrip: DEFAULT_CONFIG.defaultTrip,
    })
    expect(parseKioskConfig({ schoolZone: null }).schoolZone).toBeNull()
  })
})
