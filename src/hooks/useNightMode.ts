import { isNight, localIsoMinute } from '../lib/night'
import { MINUTE_MS } from '../lib/time'
import type { NightSetting } from '../lib/urlSettings'
import { useClock } from './useClock'

/**
 * Tells whether the kiosk should be in night mode.
 * @param setting "auto" follows the sun; "on" and "off" force the mode.
 * @param today Today's sunrise and sunset in the city's local time.
 * @param timeZone City time zone.
 * @returns True during night mode.
 */
export function useNightMode(
  setting: NightSetting,
  today?: { sunrise: string; sunset: string },
  timeZone?: string,
): boolean {
  const now = useClock(MINUTE_MS)
  if (setting !== 'auto') return setting === 'on'
  return today ? isNight(localIsoMinute(now, timeZone), today.sunrise, today.sunset) : false
}
