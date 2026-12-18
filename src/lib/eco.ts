/*
 * Climate impact of a trip: CO₂ saved compared with the car, one-year projection,
 * money saved and energy spent.
 */
import { CAR_CO2_KG_PER_KM, CAR_COST_EUR_PER_KM, type AvailableOption, type TravelMode } from './travel'

/** Emissions per km and per person, use phase only (source: ADEME, impactco2.fr). */
export const EMISSIONS_KG_PER_KM: Record<TravelMode, number> = {
  walk: 0,
  bike: 0,
  bikeshare: 0,
  car: CAR_CO2_KG_PER_KM,
}

/** Projection assumption: one return trip per working day. */
const COMMUTE_DAYS_PER_YEAR = 220
const TRIPS_PER_DAY = 2
/** Yearly carbon budget per person compatible with the Paris Agreement (ADEME reference: 2 t CO₂e). */
export const PARIS_AGREEMENT_BUDGET_KG = 2000

/**
 * Energy spent (Compendium of Physical Activities, Ainsworth et al.): kcal = MET × weight × hours.
 * Walking at about 4.5 km/h: 3.5 MET; cycling at about 17 km/h: 6.8 MET.
 */
const MET: Partial<Record<TravelMode, number>> = { walk: 3.5, bike: 6.8, bikeshare: 6.8 }
const ACTIVE_SPEED_KMH: Partial<Record<TravelMode, number>> = { walk: 4.5, bike: 17, bikeshare: 17 }
export const REFERENCE_WEIGHT_KG = 70
const GRAMS_PER_KG = 1000
const ONE_DECIMAL_BELOW_KG = 10

export type EcoImpact = {
  mode: TravelMode
  savedVsCarKg: number
  yearlySavedKg: number
  shareOfBudget: number // share of the yearly Paris Agreement budget (0 to 1 and more)
  yearlyMoneySavedEur: number
  kcal: number
}

/**
 * Computes the climate impact of an option compared with driving.
 * @param option Travel option.
 * @param carDistanceKm Driving distance of the same trip, or null if no driving route exists.
 * @returns CO₂ saved, one-year projection, money saved and energy spent.
 */
export function computeEcoImpact(option: AvailableOption, carDistanceKm: number | null): EcoImpact {
  const comparable = option.mode !== 'car' && carDistanceKm !== null
  const co2Kg = option.distanceKm * EMISSIONS_KG_PER_KM[option.mode]
  const savedVsCarKg = comparable ? Math.max(0, carDistanceKm * CAR_CO2_KG_PER_KM - co2Kg) : 0
  const yearlyTrips = TRIPS_PER_DAY * COMMUTE_DAYS_PER_YEAR
  const yearlySavedKg = savedVsCarKg * yearlyTrips
  const activeHours = option.distanceKm / (ACTIVE_SPEED_KMH[option.mode] ?? Infinity)

  return {
    mode: option.mode,
    savedVsCarKg,
    yearlySavedKg,
    shareOfBudget: yearlySavedKg / PARIS_AGREEMENT_BUDGET_KG,
    yearlyMoneySavedEur: comparable ? carDistanceKm * CAR_COST_EUR_PER_KM * yearlyTrips : 0,
    kcal: (MET[option.mode] ?? 0) * REFERENCE_WEIGHT_KG * activeHours,
  }
}

/**
 * Picks the lowest-emission option, the fastest one in case of a tie.
 * @param options Available options.
 * @returns The greenest option, or null for an empty list.
 */
export function greenestOption<T extends AvailableOption>(options: T[]): T | null {
  /**
   * CO₂ emitted by an option.
   * @param option Travel option.
   * @returns Emissions in kg.
   */
  const emissions = (option: AvailableOption) => option.distanceKm * EMISSIONS_KG_PER_KM[option.mode]
  return (
    [...options].sort(
      (first, second) => emissions(first) - emissions(second) || first.durationMin - second.durationMin,
    )[0] ?? null
  )
}

/**
 * Formats a CO₂ mass.
 * @param kg Mass in kilograms.
 * @returns "350 g", "1,7 kg" or "767 kg".
 */
export function formatCo2(kg: number): string {
  if (kg < 1) return `${Math.round(kg * GRAMS_PER_KG)} g`
  return `${kg.toLocaleString('fr-FR', { maximumFractionDigits: kg < ONE_DECIMAL_BELOW_KG ? 1 : 0 })} kg`
}
