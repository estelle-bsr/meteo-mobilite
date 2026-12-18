/*
 * Pollen risk from concentrations (grains/m³). Thresholds are indicative: sensitivity varies
 * by species and person. Ragweed is highly allergenic from a few grains, hence lower thresholds.
 */
import type { PollenSpecies } from '../api/airQuality'

export type PollenLevel = 'none' | 'low' | 'moderate' | 'high'

const POLLEN_LABELS: Record<PollenSpecies, string> = {
  alder: 'Aulne',
  birch: 'Bouleau',
  grass: 'Graminées',
  mugwort: 'Armoise',
  olive: 'Olivier',
  ragweed: 'Ambroisie',
}

export const LEVEL_LABELS: Record<PollenLevel, string> = {
  none: 'Aucun',
  low: 'Faible',
  moderate: 'Modéré',
  high: 'Élevé',
}

/** Below this concentration, no pollen is considered present. */
const PRESENCE_THRESHOLD = 1

/** [start of "moderate", start of "high"] in grains/m³. */
const THRESHOLDS: Record<PollenSpecies, [number, number]> = {
  alder: [10, 50],
  birch: [10, 50],
  grass: [10, 50],
  mugwort: [10, 30],
  olive: [10, 50],
  ragweed: [5, 20],
}

const LEVEL_ORDER: PollenLevel[] = ['none', 'low', 'moderate', 'high']

export type PollenSummary = {
  level: PollenLevel
  species: Array<{ species: PollenSpecies; label: string; value: number; level: PollenLevel }>
}

/**
 * Classifies a pollen concentration.
 * @param species Pollen species.
 * @param grainsPerM3 Concentration in grains per cubic metre.
 * @returns Risk level.
 */
export function pollenLevel(species: PollenSpecies, grainsPerM3: number): PollenLevel {
  const [moderate, high] = THRESHOLDS[species]
  if (grainsPerM3 < PRESENCE_THRESHOLD) return 'none'
  if (grainsPerM3 < moderate) return 'low'
  if (grainsPerM3 < high) return 'moderate'
  return 'high'
}

/**
 * Summarises the pollen peaks of all species.
 * @param peaks Peak concentration per species.
 * @returns The highest level and the present species, riskiest first.
 */
export function summarizePollen(peaks: Record<PollenSpecies, number>): PollenSummary {
  const species = (Object.keys(peaks) as PollenSpecies[])
    .map((id) => ({ species: id, label: POLLEN_LABELS[id], value: peaks[id], level: pollenLevel(id, peaks[id]) }))
    .filter((item) => item.level !== 'none')
    .sort(
      (first, second) =>
        LEVEL_ORDER.indexOf(second.level) - LEVEL_ORDER.indexOf(first.level) || second.value - first.value,
    )

  return { level: species[0]?.level ?? 'none', species }
}
