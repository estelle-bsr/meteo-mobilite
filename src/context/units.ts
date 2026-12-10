import { createContext, useContext } from 'react'
import type { UnitSystem } from '../lib/units'

/** Unit system shared by every component that displays temperatures or speeds. */
export const UnitsContext = createContext<UnitSystem>('metric')

/**
 * Reads the unit system chosen on the kiosk.
 * @returns "metric" or "imperial".
 */
export function useUnits(): UnitSystem {
  return useContext(UnitsContext)
}
