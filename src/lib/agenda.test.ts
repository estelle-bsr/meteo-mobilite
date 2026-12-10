import { describe, expect, it } from 'vitest'
import { daysBetween, formatDaysUntil, parisDate, schoolHolidays, upcomingHolidays } from './calendar'
import { formatOffset, isOfficeHours, utcOffsetMinutes } from './offices'
import { readUrlSettings } from './urlSettings'

describe('calendar', () => {
  it('counts days and converts dates to Paris time', () => {
    expect(daysBetween('2026-12-10', '2026-12-25')).toBe(15)
    expect(formatDaysUntil(0)).toBe("aujourd'hui")
    expect(formatDaysUntil(1)).toBe('demain')
    expect(parisDate(new Date('2026-12-18T23:00:00Z'))).toBe('2026-12-19')
  })

  it('lists the next public holidays and spots long weekends', () => {
    const all = {
      '2026-11-11': '11 novembre',
      '2026-12-25': 'Jour de Noël',
      '2027-01-01': '1er janvier',
      '2027-05-13': 'Ascension',
    }
    expect(upcomingHolidays(all, '2026-12-10', 2).map((holiday) => holiday.name)).toEqual([
      'Jour de Noël',
      '1er janvier',
    ])
    expect(upcomingHolidays(all, '2027-02-01', 1)[0]).toMatchObject({ name: 'Ascension', bridge: true })
  })

  it('deduplicates school holidays across academies and flags the current period', () => {
    const record = {
      description: 'Vacances de Noël',
      start_date: '2026-12-18T23:00:00+00:00',
      end_date: '2027-01-03T23:00:00+00:00',
    }
    const result = schoolHolidays([record, record, { ...record, population: 'Enseignants' }], '2026-12-20', 3)
    expect(result).toEqual([
      { name: 'Vacances de Noël', start: '2026-12-19', end: '2027-01-04', current: true, daysUntil: 0 },
    ])
  })
})

describe('offices', () => {
  const winter = new Date('2026-12-10T15:00:00Z')

  it('computes time offsets', () => {
    expect(utcOffsetMinutes(winter, 'Europe/Paris')).toBe(60)
    expect(utcOffsetMinutes(winter, 'Asia/Kolkata')).toBe(330)
    expect(formatOffset(270)).toBe('+4 h 30')
    expect(formatOffset(-360)).toBe('−6 h')
    expect(formatOffset(0)).toBe('même heure')
  })

  it('knows working hours', () => {
    expect(isOfficeHours(winter, 'Europe/Paris')).toBe(true)
    expect(isOfficeHours(winter, 'Asia/Singapore')).toBe(false)
  })
})

describe('URL settings', () => {
  it('reads valid settings', () => {
    expect(readUrlSettings('?page=trip&rotation=off&duration=30&night=on')).toEqual({
      initialPage: 'trip',
      rotationEnabled: false,
      intervalMs: 30_000,
      night: 'on',
    })
  })

  it('falls back to defaults and clamps the duration', () => {
    expect(readUrlSettings('?page=unknown&duration=1')).toEqual({
      initialPage: null,
      rotationEnabled: true,
      intervalMs: 5_000,
      night: 'auto',
    })
    expect(readUrlSettings('?duration=9999').intervalMs).toBe(300_000)
  })
})
