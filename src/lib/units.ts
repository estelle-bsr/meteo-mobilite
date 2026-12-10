export type UnitSystem = 'metric' | 'imperial'

const KM_PER_MILE = 1.609344

/**
 * Converts a temperature for display (data is always stored in °C).
 * @param celsius Temperature in degrees Celsius.
 * @param system Unit system chosen by the viewer.
 * @returns The temperature in °C or °F.
 */
export function convertTemperature(celsius: number, system: UnitSystem): number {
  return system === 'imperial' ? (celsius * 9) / 5 + 32 : celsius
}

/**
 * Formats a temperature as a rounded value with a degree sign.
 * @param celsius Temperature in degrees Celsius.
 * @param system Unit system chosen by the viewer.
 * @returns A label such as "12°".
 */
export function formatTemperature(celsius: number, system: UnitSystem): string {
  return `${Math.round(convertTemperature(celsius, system))}°`
}

/**
 * Formats a wind speed (data is always stored in km/h).
 * @param kmh Speed in kilometres per hour.
 * @param system Unit system chosen by the viewer.
 * @returns A label such as "13 km/h" or "8 mph".
 */
export function formatWindSpeed(kmh: number, system: UnitSystem): string {
  return system === 'imperial' ? `${Math.round(kmh / KM_PER_MILE)} mph` : `${Math.round(kmh)} km/h`
}

/**
 * Formats a distance in metres below one kilometre, in kilometres above.
 * @param km Distance in kilometres.
 * @returns A label such as "250 m" or "1,3 km".
 */
export function formatDistance(km: number): string {
  if (km < 1) return `${Math.round(km * 1000)} m`
  return `${km.toLocaleString('fr-FR', { maximumFractionDigits: 1 })} km`
}
