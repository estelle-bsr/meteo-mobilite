import {
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  CloudMoon,
  CloudRain,
  CloudSnow,
  CloudSun,
  Moon,
  Snowflake,
  Sun,
  type LucideIcon,
} from 'lucide-react'

type WeatherInfo = { label: string; icon: LucideIcon }

/** WMO code thresholds (https://open-meteo.com/en/docs, "WMO Weather interpretation codes"). */
export const WMO = {
  partlyCloudy: 2,
  overcast: 3,
  fog: [45, 48],
  drizzle: 51,
  rain: 61,
  snow: 71,
  showers: 80,
  snowShowers: [85, 86],
  thunderstorm: 95,
} as const

/**
 * Translates a WMO weather code into a French label and an icon.
 * @param code WMO code returned by Open-Meteo.
 * @param isDay Whether the sun is up (changes the clear-sky icons).
 * @returns Label and icon component.
 */
export function getWeatherInfo(code: number, isDay: boolean): WeatherInfo {
  if (code === 0) return { label: 'Ciel dégagé', icon: isDay ? Sun : Moon }
  if (code === 1) return { label: 'Plutôt dégagé', icon: isDay ? Sun : Moon }
  if (code === WMO.partlyCloudy) return { label: 'Partiellement nuageux', icon: isDay ? CloudSun : CloudMoon }
  if (code === WMO.overcast) return { label: 'Couvert', icon: Cloud }
  if ((WMO.fog as readonly number[]).includes(code)) return { label: 'Brouillard', icon: CloudFog }
  if (code >= WMO.thunderstorm) return { label: 'Orage', icon: CloudLightning }
  if ((WMO.snowShowers as readonly number[]).includes(code)) return { label: 'Averses de neige', icon: CloudSnow }
  if (code >= WMO.showers) return { label: 'Averses', icon: CloudRain }
  if (code >= WMO.snow) return { label: 'Neige', icon: Snowflake }
  if (code >= WMO.rain) return { label: 'Pluie', icon: CloudRain }
  if (code >= WMO.drizzle) return { label: 'Bruine', icon: CloudDrizzle }
  return { label: 'Inconnu', icon: Cloud }
}
