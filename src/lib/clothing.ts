/* Clothing advice from the forecast of the coming hours. */
import { WMO } from './weatherCodes'
import type { PollenLevel } from './pollen'

export type ClothingHour = {
  apparentTemperature: number
  precipitationProbability: number
  weatherCode: number
  windSpeed: number
}

export type ClothingInput = {
  hours: ClothingHour[]
  uvIndexMax: number
  pollen?: { level: PollenLevel; mainSpecies?: string }
}

type BandId = 'freezing' | 'cold' | 'cool' | 'mild' | 'warm' | 'hot'
export type ItemId =
  | 'top'
  | 'bottom'
  | 'shoes'
  | 'umbrella'
  | 'raincoat'
  | 'winter-accessories'
  | 'scarf'
  | 'windbreaker'
  | 'sunglasses'
  | 'sunscreen'
  | 'cap-water'
  | 'pollen'
type ClothingItem = { id: ItemId; label: string; detail: string }

export type ClothingAdvice = {
  band: { id: BandId; label: string }
  headline: string
  minFeel: number
  maxFeel: number
  essentials: ClothingItem[]
  accessories: ClothingItem[]
  tips: string[]
}

type Band = { id: BandId; max: number; label: string; headline: string; top: string; bottom: string }

/** Temperature bands, by the average felt temperature (°C) of the coming hours. */
const BANDS: Band[] = [
  {
    id: 'freezing',
    max: 0,
    label: 'Glacial',
    headline: 'Couvrez-vous chaudement',
    top: 'Doudoune et pull épais',
    bottom: 'Pantalon chaud, collant en dessous',
  },
  {
    id: 'cold',
    max: 8,
    label: 'Froid',
    headline: 'Sortez bien couvert',
    top: 'Manteau chaud et pull',
    bottom: 'Pantalon épais',
  },
  {
    id: 'cool',
    max: 14,
    label: 'Frais',
    headline: 'Prévoyez une veste',
    top: 'Veste et pull léger',
    bottom: 'Pantalon',
  },
  {
    id: 'mild',
    max: 20,
    label: 'Doux',
    headline: 'Une petite laine suffit',
    top: 'Pull léger ou veste fine',
    bottom: 'Pantalon ou jean',
  },
  {
    id: 'warm',
    max: 26,
    label: 'Chaud',
    headline: "Tenue d'été",
    top: 'T-shirt ou chemise légère',
    bottom: 'Pantalon léger ou short',
  },
  {
    id: 'hot',
    max: Infinity,
    label: 'Très chaud',
    headline: 'Restez au frais',
    top: 'T-shirt ample et respirant',
    bottom: 'Short, jupe ou robe légère',
  },
]

const THRESHOLD = {
  wetProbability: 40, // % of rain from which an umbrella is advised
  umbrellaMaxWind: 40, // km/h: above, a raincoat replaces the umbrella
  windbreakerWind: 30, // km/h
  winterAccessoriesFeel: 5, // °C
  scarfFeel: 10, // °C
  sunglassesUv: 3,
  sunscreenUv: 6,
  heatFeel: 26, // °C
  layersSpread: 8, // °C of difference within the period
} as const

type Conditions = {
  minFeel: number
  maxFeel: number
  maxRain: number
  maxWind: number
  raining: boolean
  snowing: boolean
  sunny: boolean
  wet: boolean
}

/**
 * Summarises the hourly forecast.
 * @param hours Forecast of the coming hours.
 * @returns Extremes and flags used by the rules.
 */
function readConditions(hours: ClothingHour[]): Conditions {
  const feels = hours.map((hour) => hour.apparentTemperature)
  const maxRain = Math.max(0, ...hours.map((hour) => hour.precipitationProbability))
  const raining = hours.some((hour) => hour.weatherCode >= WMO.drizzle && hour.weatherCode < WMO.snow)
  return {
    minFeel: Math.min(...feels),
    maxFeel: Math.max(...feels),
    maxRain,
    maxWind: Math.max(0, ...hours.map((hour) => hour.windSpeed)),
    raining,
    snowing: hours.some((hour) => hour.weatherCode >= WMO.snow && hour.weatherCode < WMO.showers),
    sunny: hours.some((hour) => hour.weatherCode <= WMO.partlyCloudy),
    wet: raining || maxRain >= THRESHOLD.wetProbability,
  }
}

/**
 * Chooses the shoes.
 * @param band Temperature band.
 * @param conditions Conditions of the coming hours.
 * @returns A shoe recommendation.
 */
function shoesFor(band: Band, conditions: Conditions): string {
  if (conditions.wet || conditions.snowing) return 'Chaussures imperméables'
  if (band.id === 'freezing' || band.id === 'cold') return 'Chaussures fermées et chaudes'
  return band.id === 'hot' ? 'Sandales ou baskets aérées' : 'Baskets'
}

/**
 * Lists the weather accessories (rain, cold, wind).
 * @param conditions Conditions of the coming hours.
 * @returns Accessories to bring.
 */
function weatherAccessories(conditions: Conditions): ClothingItem[] {
  const items: ClothingItem[] = []
  const stormy = conditions.maxWind > THRESHOLD.umbrellaMaxWind
  if (conditions.wet && stormy)
    items.push({ id: 'raincoat', label: 'Imperméable à capuche', detail: 'Trop de vent pour un parapluie' })
  if (conditions.wet && !stormy)
    items.push({ id: 'umbrella', label: 'Parapluie', detail: `Pluie jusqu'à ${conditions.maxRain} %` })
  if (conditions.minFeel < THRESHOLD.winterAccessoriesFeel) {
    items.push({
      id: 'winter-accessories',
      label: 'Bonnet, gants et écharpe',
      detail: `Ressenti jusqu'à ${Math.round(conditions.minFeel)}°`,
    })
  } else if (conditions.minFeel < THRESHOLD.scarfFeel) {
    items.push({ id: 'scarf', label: 'Écharpe', detail: 'Pour les moments plus frais' })
  }
  if (conditions.maxWind > THRESHOLD.windbreakerWind && !(conditions.wet && stormy)) {
    items.push({
      id: 'windbreaker',
      label: 'Coupe-vent',
      detail: `Rafales autour de ${Math.round(conditions.maxWind)} km/h`,
    })
  }
  return items
}

/**
 * Lists the sun, heat and pollen accessories.
 * @param conditions Conditions of the coming hours.
 * @param uvIndexMax Highest UV index of the day.
 * @param pollen Pollen level and main species, if known.
 * @returns Accessories to bring.
 */
function exposureAccessories(
  conditions: Conditions,
  uvIndexMax: number,
  pollen: ClothingInput['pollen'],
): ClothingItem[] {
  const items: ClothingItem[] = []
  if (conditions.sunny && uvIndexMax >= THRESHOLD.sunglassesUv) {
    items.push({ id: 'sunglasses', label: 'Lunettes de soleil', detail: `Indice UV ${Math.round(uvIndexMax)}` })
  }
  if (uvIndexMax >= THRESHOLD.sunscreenUv) items.push({ id: 'sunscreen', label: 'Crème solaire', detail: 'UV élevés' })
  if (conditions.maxFeel >= THRESHOLD.heatFeel) {
    items.push({
      id: 'cap-water',
      label: "Casquette et gourde d'eau",
      detail: `Jusqu'à ${Math.round(conditions.maxFeel)}° ressentis`,
    })
  }
  if (pollen && (pollen.level === 'moderate' || pollen.level === 'high')) {
    const species = pollen.mainSpecies ? ` (${pollen.mainSpecies.toLowerCase()})` : ''
    items.push({
      id: 'pollen',
      label: 'Lunettes et mouchoirs',
      detail: `Pollen ${pollen.level === 'high' ? 'élevé' : 'modéré'}${species}`,
    })
  }
  return items
}

/**
 * Lists general tips (layers, snow, rain).
 * @param conditions Conditions of the coming hours.
 * @returns Tips to display.
 */
function tipsFor(conditions: Conditions): string[] {
  const tips: string[] = []
  const spread = conditions.maxFeel - conditions.minFeel
  if (spread >= THRESHOLD.layersSpread) {
    tips.push(`Écart de ${Math.round(spread)}° dans les prochaines heures : misez sur des couches faciles à retirer.`)
  }
  if (conditions.snowing) tips.push('Neige attendue : attention aux sols glissants.')
  if (conditions.raining) tips.push('Il pleut déjà : gardez une tenue de rechange si vous êtes à vélo.')
  return tips
}

/**
 * Builds the full clothing advice.
 * @param input Hourly forecast, UV index and pollen.
 * @returns Temperature band, outfit, accessories and tips.
 */
export function getClothingAdvice({ hours, uvIndexMax, pollen }: ClothingInput): ClothingAdvice {
  const conditions = readConditions(hours)
  const average = (conditions.minFeel + conditions.maxFeel) / 2
  const band = BANDS.find((candidate) => average <= candidate.max) ?? BANDS[BANDS.length - 1]
  return {
    band: { id: band.id, label: band.label },
    headline: band.headline,
    minFeel: conditions.minFeel,
    maxFeel: conditions.maxFeel,
    essentials: [
      { id: 'top', label: band.top, detail: 'Haut' },
      { id: 'bottom', label: band.bottom, detail: 'Bas' },
      { id: 'shoes', label: shoesFor(band, conditions), detail: 'Chaussures' },
    ],
    accessories: [...weatherAccessories(conditions), ...exposureAccessories(conditions, uvIndexMax, pollen)],
    tips: tipsFor(conditions),
  }
}
