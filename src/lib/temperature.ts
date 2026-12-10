/* Position of a temperature on the colour scale of the France map (see FranceMap.module.css). */

const SCALE_MIN_CELSIUS = -5
const SCALE_MAX_CELSIUS = 30

/**
 * Places a temperature on the cold-to-hot scale.
 * @param celsius Temperature in °C.
 * @returns 0 (−5 °C or colder) to 1 (30 °C or hotter).
 */
export function temperatureRatio(celsius: number): number {
  const ratio = (celsius - SCALE_MIN_CELSIUS) / (SCALE_MAX_CELSIUS - SCALE_MIN_CELSIUS)
  return Math.min(1, Math.max(0, ratio))
}
