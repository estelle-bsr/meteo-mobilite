import { describe, expect, it } from 'vitest'
import { isNight, localIsoMinute } from './night'
import { slotStart, summarizeNowcast } from './nowcast'
import { pollenLevel, summarizePollen } from './pollen'

/**
 * Builds quarter-hour precipitation starting at 11:15.
 * @param values Precipitation per quarter-hour, in mm.
 * @returns Nowcast points.
 */
function quarterHours(values: number[]) {
  return values.map((precipitationMm, i) => {
    const minutes = 11 * 60 + 15 + i * 15
    const time = `2026-12-10T${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`
    return { time, precipitationMm }
  })
}

describe('rain within the hour', () => {
  it('announces dry weather until the end of the forecast', () => {
    expect(summarizeNowcast(quarterHours([0, 0, 0, 0]))).toEqual({ kind: 'dry', until: '12:00' })
  })

  it('announces when rain starts', () => {
    expect(summarizeNowcast(quarterHours([0, 0, 0.3, 0.5]))).toEqual({ kind: 'starting', at: '11:30' })
  })

  it('announces when the current rain ends, or that it lasts', () => {
    expect(summarizeNowcast(quarterHours([0.4, 0.2, 0, 0]))).toEqual({ kind: 'raining', endsAt: '11:30' })
    expect(summarizeNowcast(quarterHours([0.4, 0.2]))).toEqual({ kind: 'raining', endsAt: null })
  })

  it('ignores traces below 0.1 mm and handles midnight', () => {
    expect(summarizeNowcast(quarterHours([0.05, 0]))?.kind).toBe('dry')
    expect(slotStart('2026-12-11T00:00')).toBe('23:45')
  })
})

describe('night mode', () => {
  it('is night before sunrise and from sunset', () => {
    expect(isNight('2026-12-10T07:59', '2026-12-10T08:35', '2026-12-10T16:54')).toBe(true)
    expect(isNight('2026-12-10T12:00', '2026-12-10T08:35', '2026-12-10T16:54')).toBe(false)
    expect(isNight('2026-12-10T16:54', '2026-12-10T08:35', '2026-12-10T16:54')).toBe(true)
  })

  it('expresses the time in the city time zone', () => {
    const instant = new Date('2026-12-10T15:30:00Z')
    expect(localIsoMinute(instant, 'Europe/Paris')).toBe('2026-12-10T16:30')
    expect(localIsoMinute(instant, 'America/Montreal')).toBe('2026-12-10T10:30')
  })
})

describe('pollen', () => {
  const none = { alder: 0, birch: 0, grass: 0, mugwort: 0, olive: 0, ragweed: 0 }

  it('classifies concentrations, more strictly for ragweed', () => {
    expect(pollenLevel('grass', 0.4)).toBe('none')
    expect(pollenLevel('grass', 25)).toBe('moderate')
    expect(pollenLevel('ragweed', 25)).toBe('high')
  })

  it('reports nothing out of season and ranks species otherwise', () => {
    expect(summarizePollen(none)).toEqual({ level: 'none', species: [] })
    const summary = summarizePollen({ ...none, birch: 12, grass: 60 })
    expect(summary.level).toBe('high')
    expect(summary.species.map((item) => item.label)).toEqual(['Graminées', 'Bouleau'])
  })
})
