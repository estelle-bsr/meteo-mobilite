/* Reading of the French power grid data: carbon intensity, production mix and advice. */
import { ENERGY_SOURCES, type EnergySource, type GridPoint } from '../api/energy'

export const SOURCE_INFO: Record<EnergySource, { label: string; lowCarbon: boolean }> = {
  nuclear: { label: 'Nucléaire', lowCarbon: true },
  wind: { label: 'Éolien', lowCarbon: true },
  solar: { label: 'Solaire', lowCarbon: true },
  hydro: { label: 'Hydraulique', lowCarbon: true },
  bioenergy: { label: 'Bioénergies', lowCarbon: true },
  gas: { label: 'Gaz', lowCarbon: false },
  oil: { label: 'Fioul', lowCarbon: false },
  coal: { label: 'Charbon', lowCarbon: false },
}

export type IntensityLevel = 'very-low' | 'low' | 'medium' | 'high'
export type Advice = 'good' | 'neutral' | 'avoid'

/** Indicative thresholds, in g of CO₂ per kWh. */
const INTENSITY_LEVELS: Array<{ level: IntensityLevel; max: number; label: string }> = [
  { level: 'very-low', max: 40, label: 'Très bas carbone' },
  { level: 'low', max: 80, label: 'Bas carbone' },
  { level: 'medium', max: 150, label: 'Modéré' },
  { level: 'high', max: Infinity, label: 'Carboné' },
]

/** The current moment is compared with the last 24 h, split into thirds. */
const LOW_THIRD = 1 / 3
const HIGH_THIRD = 2 / 3
const MW_PER_GW = 1000

export type GridSummary = {
  current: GridPoint
  lowest: GridPoint
  highest: GridPoint
  median: number
  mix: Array<{ source: EnergySource; mw: number; share: number }>
  lowCarbonShare: number
  advice: Advice
}

/**
 * Classifies a carbon intensity.
 * @param gPerKwh Grams of CO₂ per kWh.
 * @returns Level id (matching a colour token) and label.
 */
export function intensityLevel(gPerKwh: number): { level: IntensityLevel; label: string } {
  const found =
    INTENSITY_LEVELS.find((candidate) => gPerKwh < candidate.max) ?? INTENSITY_LEVELS[INTENSITY_LEVELS.length - 1]
  return { level: found.level, label: found.label }
}

/**
 * Computes the share of each source in the current production.
 * @param point Latest grid reading.
 * @returns Sources in production, largest first, and the low-carbon share.
 */
function productionMix(point: GridPoint): Pick<GridSummary, 'mix' | 'lowCarbonShare'> {
  const total = ENERGY_SOURCES.reduce((sum, source) => sum + point.production[source], 0) || 1
  const mix = ENERGY_SOURCES.map((source) => ({
    source,
    mw: point.production[source],
    share: point.production[source] / total,
  }))
    .filter((item) => item.mw > 0)
    .sort((first, second) => second.mw - first.mw)
  const lowCarbonShare = mix
    .filter((item) => SOURCE_INFO[item.source].lowCarbon)
    .reduce((sum, item) => sum + item.share, 0)
  return { mix, lowCarbonShare }
}

/**
 * Summarises the last 24 hours of grid readings.
 * @param points Readings, oldest first.
 * @returns Current state, extremes, median, mix and advice; null without data.
 */
export function summarizeGrid(points: GridPoint[]): GridSummary | null {
  if (points.length === 0) return null
  const current = points[points.length - 1]
  const byCo2 = [...points].sort((first, second) => first.co2PerKwh - second.co2PerKwh)
  const rank = byCo2.filter((point) => point.co2PerKwh < current.co2PerKwh).length / points.length
  const advice: Advice = rank <= LOW_THIRD ? 'good' : rank >= HIGH_THIRD ? 'avoid' : 'neutral'
  return {
    current,
    lowest: byCo2[0],
    highest: byCo2[byCo2.length - 1],
    median: byCo2[Math.floor(byCo2.length / 2)].co2PerKwh,
    ...productionMix(current),
    advice,
  }
}

/**
 * Formats a power in gigawatts.
 * @param mw Power in megawatts.
 * @returns For example "68,3 GW".
 */
export function formatGigawatts(mw: number): string {
  return `${(Math.abs(mw) / MW_PER_GW).toLocaleString('fr-FR', { maximumFractionDigits: 1 })} GW`
}

/**
 * Formats a time in Paris (grid data covers France).
 * @param date Instant to format.
 * @returns For example "10:30".
 */
export function formatParisTime(date: Date): string {
  return new Intl.DateTimeFormat('fr-FR', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Paris' }).format(date)
}
