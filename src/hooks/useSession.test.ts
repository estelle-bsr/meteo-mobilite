import { act, renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { DEFAULT_CONFIG } from '../lib/kioskConfig'
import { useSession, type Session } from './useSession'

const DEFAULTS: Session = {
  city: DEFAULT_CONFIG.city,
  comparedCities: DEFAULT_CONFIG.comparedCities,
  units: 'metric',
  trip: DEFAULT_CONFIG.defaultTrip,
  priority: 'balanced',
}
const NANTES = { id: 1, name: 'Nantes', country: 'France', countryCode: 'FR', latitude: 47.2, longitude: -1.55 }

describe('useSession (GDPR: visitor input is never kept)', () => {
  it('applies visitor changes on top of the configuration', () => {
    const { result } = renderHook(() => useSession(DEFAULTS))
    act(() => result.current.update({ units: 'imperial', city: NANTES }))
    expect(result.current.session).toMatchObject({ units: 'imperial', city: NANTES, priority: 'balanced' })
  })

  it('erases every change on reset, typed addresses included', () => {
    const { result } = renderHook(() => useSession(DEFAULTS))
    const home = { ...DEFAULTS.trip.from, id: 'home', name: '12 rue privée' }
    act(() => result.current.update({ trip: { from: home, to: DEFAULTS.trip.to } }))
    act(() => result.current.reset())
    expect(result.current.session).toEqual(DEFAULTS)
  })

  it('keeps between one and six compared cities', () => {
    const { result } = renderHook(() => useSession({ ...DEFAULTS, comparedCities: [NANTES] }))
    act(() => result.current.removeCompared(NANTES))
    expect(result.current.session.comparedCities).toEqual([NANTES])
    act(() => result.current.addCompared(NANTES))
    expect(result.current.session.comparedCities).toHaveLength(1)
  })
})
