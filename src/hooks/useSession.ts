/*
 * Visitor session. A kiosk is shared: whatever a visitor changes (city, compared cities, units,
 * trip addresses, ranking priority) is kept in memory only, never stored in the browser, and
 * erased when the kiosk becomes idle. The defaults come from the company configuration.
 */
import { useCallback, useState } from 'react'
import { MAX_COMPARED_CITIES } from '../lib/kioskConfig'
import type { Priority } from '../lib/travel'
import type { UnitSystem } from '../lib/units'
import type { City, Trip } from '../types'

export type Session = { city: City; comparedCities: City[]; units: UnitSystem; trip: Trip; priority: Priority }

/**
 * Holds the visitor's changes on top of the configured defaults.
 * @param defaults Settings from kiosk.config.json.
 * @returns The effective session and functions to change or reset it.
 */
export function useSession(defaults: Session) {
  const [overrides, setOverrides] = useState<Partial<Session>>({})
  const session: Session = { ...defaults, ...overrides }

  /**
   * Records visitor changes.
   * @param patch Changed settings.
   */
  const update = useCallback((patch: Partial<Session>) => setOverrides((current) => ({ ...current, ...patch })), [])
  /**
   * Erases every visitor change (back to the configuration).
   */
  const reset = useCallback(() => setOverrides({}), [])

  /**
   * Adds a city to the comparison (ignored if present or if the list is full).
   * @param city City to add.
   */
  function addCompared(city: City) {
    const list = session.comparedCities
    if (list.length < MAX_COMPARED_CITIES && !list.some((item) => item.id === city.id))
      update({ comparedCities: [...list, city] })
  }

  /**
   * Removes a city from the comparison (at least one city stays).
   * @param city City to remove.
   */
  function removeCompared(city: City) {
    if (session.comparedCities.length > 1)
      update({ comparedCities: session.comparedCities.filter((item) => item.id !== city.id) })
  }

  return { session, update, reset, addCompared, removeCompared }
}
