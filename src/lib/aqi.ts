/*
 * European Air Quality Index (EAQI): from 0 (good) to over 100.
 * Thresholds: https://open-meteo.com/en/docs/air-quality-api
 * Each level id matches a colour token (--color-aqi-<id>) in tokens.css.
 */

export type AqiLevelId = 'good' | 'fair' | 'moderate' | 'poor' | 'very-poor' | 'extremely-poor'

export type AqiLevel = { id: AqiLevelId; label: string; advice: string }

const LEVELS: Array<AqiLevel & { max: number }> = [
  { id: 'good', max: 20, label: 'Bonne', advice: 'Profitez de vos activités en extérieur.' },
  { id: 'fair', max: 40, label: 'Correcte', advice: 'Aucune précaution particulière.' },
  {
    id: 'moderate',
    max: 60,
    label: 'Moyenne',
    advice: 'Les personnes sensibles peuvent limiter les efforts intenses.',
  },
  { id: 'poor', max: 80, label: 'Dégradée', advice: 'Réduisez les efforts prolongés en extérieur.' },
  { id: 'very-poor', max: 100, label: 'Mauvaise', advice: 'Évitez le sport en extérieur.' },
  { id: 'extremely-poor', max: Infinity, label: 'Très mauvaise', advice: "Restez à l'intérieur autant que possible." },
]

/** Level ids in increasing order, used to draw the colour scale. */
export const AQI_LEVEL_IDS: AqiLevelId[] = LEVELS.map((level) => level.id)

/** Upper bound of the drawn scale: values above are pinned to the end. */
export const AQI_SCALE_MAX = 120

/**
 * Finds the level of a European AQI value.
 * @param aqi Index value.
 * @returns Level id, label and advice.
 */
export function getAqiLevel(aqi: number): AqiLevel {
  const level = LEVELS.find((candidate) => aqi <= candidate.max) ?? LEVELS[LEVELS.length - 1]
  return { id: level.id, label: level.label, advice: level.advice }
}
