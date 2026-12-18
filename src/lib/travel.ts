/*
 * Compares travel modes for a trip and picks the most relevant one.
 * Each mode gets a score out of 100, a weighted average of three criteria:
 * speed (fewer minutes than the fastest mode), comfort (weather and air quality, for walking
 * and cycling) and impact (CO₂ and cost, for the car). Weights depend on the chosen priority.
 */
import { WMO } from './weatherCodes'

export type TravelMode = 'walk' | 'bike' | 'bikeshare' | 'car'
export type Priority = 'balanced' | 'planet'

export const MODE_LABELS: Record<TravelMode, string> = {
  walk: 'À pied',
  bike: 'Vélo personnel',
  bikeshare: 'Vélo en libre-service',
  car: 'Voiture',
}

export const MODE_SHORT_LABELS: Record<TravelMode, string> = {
  walk: 'Marche',
  bike: 'Vélo',
  bikeshare: 'Libre-service',
  car: 'Voiture',
}

/** Average emissions of a petrol car (ADEME): about 218 g of CO₂ per km. */
export const CAR_CO2_KG_PER_KM = 0.218
/** Estimated average fuel cost per km. */
export const CAR_COST_EUR_PER_KM = 0.15
const CAR_PARKING_MIN = 5
const BIKE_PARKING_MIN = 5
const MAX_WALK_MIN = 60
const MAX_BIKE_MIN = 90

const FULL_SCORE = 100
const SPEED_POINTS_PER_EXTRA_MINUTE = 2
const CAR_COMFORT = 90
const LONG_WALK_MIN = 30
const LONG_WALK_PENALTY = 10
const BIKESHARE_IMPACT = 95
const CAR_IMPACT_POINTS_PER_KG = 35
const CAR_IMPACT_POINTS_PER_EURO = 5

const PRIORITY_WEIGHTS: Record<Priority, { speed: number; comfort: number; impact: number }> = {
  balanced: { speed: 0.5, comfort: 0.3, impact: 0.2 },
  planet: { speed: 0.3, comfort: 0.2, impact: 0.5 },
}

export type AvailableOption = {
  mode: TravelMode
  available: true
  durationMin: number
  distanceKm: number
  co2Kg: number
  costEur: number | null // null: depends on the bike-share subscription
  notes: string[]
}
export type TravelOption = AvailableOption | { mode: TravelMode; available: false; reason: string }
export type RouteSummary = { distanceKm: number; durationMin: number } | null
export type BikeshareSummary =
  | {
      ok: true
      walkMin: number
      dockingMin: number
      pickupName: string
      pickupBikes: number
      dropoffName: string
      dropoffSlots: number
    }
  | { ok: false; reason: string }

export type TripConditions = {
  apparentTemperature: number
  windSpeed: number
  weatherCode: number
  precipitationProbability: number // highest probability over the next two hours, in %
  europeanAqi: number | null
}

export type RatedOption = AvailableOption & { score: number; pros: string[]; cons: string[] }

/**
 * Builds the walking option.
 * @param walk Walking route, or null if none exists.
 * @returns The option, unavailable when too long.
 */
function walkOption(walk: RouteSummary): TravelOption {
  if (!walk) return { mode: 'walk', available: false, reason: 'Aucun itinéraire piéton trouvé' }
  if (walk.durationMin > MAX_WALK_MIN) {
    return { mode: 'walk', available: false, reason: `Trop long à pied (${Math.round(walk.durationMin)} min)` }
  }
  return { mode: 'walk', available: true, ...walk, co2Kg: 0, costEur: 0, notes: [] }
}

/**
 * Builds the personal bike option, parking time included.
 * @param bike Cycling route, or null if none exists.
 * @returns The option, unavailable when too long.
 */
function bikeOption(bike: RouteSummary): TravelOption {
  if (!bike) return { mode: 'bike', available: false, reason: 'Aucun itinéraire cyclable trouvé' }
  if (bike.durationMin > MAX_BIKE_MIN) {
    return { mode: 'bike', available: false, reason: `Trop long à vélo (${Math.round(bike.durationMin)} min)` }
  }
  const durationMin = bike.durationMin + BIKE_PARKING_MIN
  return {
    mode: 'bike',
    available: true,
    distanceKm: bike.distanceKm,
    durationMin,
    co2Kg: 0,
    costEur: 0,
    notes: ['Stationnement du vélo inclus (5 min)'],
  }
}

/**
 * Builds the bike-share option: walk to a station, ride, walk from a station.
 * @param bike Cycling route between the trip ends.
 * @param bikeshare Stations found near both ends, or the reason why none fits.
 * @returns The option, unavailable without suitable stations.
 */
function bikeshareOption(bike: RouteSummary, bikeshare: BikeshareSummary): TravelOption {
  if (!bikeshare.ok) return { mode: 'bikeshare', available: false, reason: bikeshare.reason }
  if (!bike || bike.durationMin > MAX_BIKE_MIN)
    return { mode: 'bikeshare', available: false, reason: 'Trajet trop long à vélo' }
  /**
   * Adds an "s" when needed.
   * @param count Quantity.
   * @param word Singular noun.
   * @returns For example "3 vélos".
   */
  const plural = (count: number, word: string) => `${count} ${word}${count > 1 ? 's' : ''}`
  return {
    mode: 'bikeshare',
    available: true,
    distanceKm: bike.distanceKm,
    durationMin: bike.durationMin + bikeshare.walkMin + bikeshare.dockingMin,
    co2Kg: 0,
    costEur: null,
    notes: [
      `Prise : ${bikeshare.pickupName} (${plural(bikeshare.pickupBikes, 'vélo')})`,
      `Dépôt : ${bikeshare.dropoffName} (${plural(bikeshare.dropoffSlots, 'place')})`,
    ],
  }
}

/**
 * Builds the car option with parking time, CO₂ and fuel cost.
 * @param car Driving route, or null if none exists.
 * @returns The option.
 */
function carOption(car: RouteSummary): TravelOption {
  if (!car) return { mode: 'car', available: false, reason: 'Aucun itinéraire routier trouvé' }
  return {
    mode: 'car',
    available: true,
    distanceKm: car.distanceKm,
    durationMin: car.durationMin + CAR_PARKING_MIN,
    co2Kg: car.distanceKm * CAR_CO2_KG_PER_KM,
    costEur: car.distanceKm * CAR_COST_EUR_PER_KM,
    notes: ['Hors trafic, stationnement inclus (5 min)'],
  }
}

/**
 * Turns computed routes into comparable options.
 * @param routes Walking, cycling and driving routes, plus the bike-share plan.
 * @returns One option per mode, available or not (with the reason).
 */
export function buildOptions(routes: {
  walk: RouteSummary
  bike: RouteSummary
  car: RouteSummary
  bikeshare: BikeshareSummary
}): TravelOption[] {
  return [
    walkOption(routes.walk),
    bikeOption(routes.bike),
    bikeshareOption(routes.bike, routes.bikeshare),
    carOption(routes.car),
  ]
}

type ComfortRule = {
  applies: (conditions: TripConditions) => boolean
  penalty: number
  reason: (conditions: TripConditions) => string
  bikeOnly?: boolean
}

/**
 * Formats a percentage with a non-breaking space.
 * @param value Percentage.
 * @returns For example "40 %".
 */
const percent = (value: number) => `${value} %`

/** Comfort penalties for active modes. Within a group, only the first matching rule applies. */
const COMFORT_RULE_GROUPS: ComfortRule[][] = [
  [
    { applies: (conditions) => conditions.weatherCode >= WMO.thunderstorm, penalty: 70, reason: () => 'Orage' },
    { applies: (conditions) => conditions.weatherCode >= WMO.drizzle, penalty: 35, reason: () => 'Pluie en cours' },
    {
      applies: (conditions) => conditions.precipitationProbability >= 60,
      penalty: 25,
      reason: (conditions) => `Pluie probable (${percent(conditions.precipitationProbability)})`,
    },
    {
      applies: (conditions) => conditions.precipitationProbability >= 30,
      penalty: 10,
      reason: (conditions) => `Risque d'averse (${percent(conditions.precipitationProbability)})`,
    },
  ],
  [
    { applies: (conditions) => conditions.apparentTemperature < 0, penalty: 30, reason: () => 'Gel' },
    { applies: (conditions) => conditions.apparentTemperature < 5, penalty: 20, reason: () => 'Froid' },
    { applies: (conditions) => conditions.apparentTemperature > 30, penalty: 25, reason: () => 'Forte chaleur' },
    { applies: (conditions) => conditions.apparentTemperature > 26, penalty: 10, reason: () => 'Chaleur' },
  ],
  [
    { applies: (conditions) => conditions.windSpeed > 40, penalty: 30, reason: () => 'Vent fort', bikeOnly: true },
    { applies: (conditions) => conditions.windSpeed > 25, penalty: 12, reason: () => 'Vent soutenu', bikeOnly: true },
  ],
  [
    { applies: (conditions) => (conditions.europeanAqi ?? 0) > 80, penalty: 25, reason: () => 'Air pollué' },
    { applies: (conditions) => (conditions.europeanAqi ?? 0) > 60, penalty: 12, reason: () => 'Air dégradé' },
  ],
]

/**
 * Computes the comfort score of a mode from the conditions at departure.
 * @param option Travel option.
 * @param conditions Weather and air quality at departure.
 * @returns Comfort out of 100 and the reasons that lowered it.
 */
function comfortOf(option: AvailableOption, conditions: TripConditions): { comfort: number; cons: string[] } {
  if (option.mode === 'car') return { comfort: CAR_COMFORT, cons: [] }
  const cons: string[] = []
  let comfort = FULL_SCORE
  for (const group of COMFORT_RULE_GROUPS) {
    const rule = group.find(
      (candidate) => (!candidate.bikeOnly || option.mode !== 'walk') && candidate.applies(conditions),
    )
    if (rule) {
      comfort -= rule.penalty
      cons.push(rule.reason(conditions))
    }
  }
  if (option.mode === 'walk' && option.durationMin > LONG_WALK_MIN) {
    comfort -= LONG_WALK_PENALTY
    cons.push('Longue marche')
  }
  return { comfort: Math.max(0, comfort), cons }
}

/**
 * Computes the environmental and cost impact score of a mode.
 * @param option Travel option.
 * @returns Impact out of 100 (100 = no emission, no cost).
 */
function impactOf(option: AvailableOption): number {
  if (option.mode === 'car') {
    return Math.max(
      0,
      FULL_SCORE - option.co2Kg * CAR_IMPACT_POINTS_PER_KG - (option.costEur ?? 0) * CAR_IMPACT_POINTS_PER_EURO,
    )
  }
  return option.mode === 'bikeshare' ? BIKESHARE_IMPACT : FULL_SCORE
}

/**
 * Scores one option.
 * @param option Travel option.
 * @param fastest Duration of the fastest available option, in minutes.
 * @param conditions Weather and air quality at departure.
 * @param priority Weighting of the criteria.
 * @returns The option with its score, strengths and weaknesses.
 */
function rateOption(
  option: AvailableOption,
  fastest: number,
  conditions: TripConditions,
  priority: Priority,
): RatedOption {
  const weights = PRIORITY_WEIGHTS[priority]
  const speed = Math.max(0, FULL_SCORE - SPEED_POINTS_PER_EXTRA_MINUTE * (option.durationMin - fastest))
  const { comfort, cons } = comfortOf(option, conditions)
  const pros = option.durationMin === fastest ? ['Le plus rapide'] : []
  if (option.mode === 'car') cons.push(`${formatKg(option.co2Kg)} de CO₂`)
  else pros.push('Zéro émission')

  const score = Math.round(weights.speed * speed + weights.comfort * comfort + weights.impact * impactOf(option))
  return { ...option, score, pros, cons }
}

/**
 * Scores and ranks the available options.
 * @param options All options, available or not.
 * @param conditions Weather and air quality at departure.
 * @param priority Weighting of the criteria.
 * @returns Available options, best first (shortest first in case of a tie).
 */
export function rateOptions(
  options: TravelOption[],
  conditions: TripConditions,
  priority: Priority = 'balanced',
): RatedOption[] {
  const available = options.filter((option): option is AvailableOption => option.available)
  if (available.length === 0) return []
  const fastest = Math.min(...available.map((option) => option.durationMin))
  return available
    .map((option) => rateOption(option, fastest, conditions, priority))
    .sort((first, second) => second.score - first.score || first.durationMin - second.durationMin)
}

/**
 * Formats a CO₂ mass.
 * @param kg Mass in kilograms.
 * @returns "350 g" or "1,7 kg".
 */
function formatKg(kg: number): string {
  return kg < 1 ? `${Math.round(kg * 1000)} g` : `${kg.toLocaleString('fr-FR', { maximumFractionDigits: 1 })} kg`
}
