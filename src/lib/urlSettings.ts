/*
 * Settings read from the URL, handy to configure a screen without a keyboard:
 *   ?page=trip       first page shown (weather, outfit, trip, energy, info, compare, news, markets)
 *   ?rotation=off    disables the automatic page cycle
 *   ?duration=30     seconds each page stays on screen (5 to 300, default 20)
 *   ?night=on|off    forces or disables night mode (default: follows the sun)
 *   ?demo=slow,error,offline   see demo/demoStore.ts
 */
import { DEFAULT_PAGE_ORDER, type PageId } from './kioskConfig'
import { SECOND_MS } from './time'

export type NightSetting = 'auto' | 'on' | 'off'
export type UrlSettings = {
  initialPage: PageId | null
  rotationEnabled: boolean
  intervalMs: number
  night: NightSetting
}

const DEFAULT_DURATION_S = 20
const MIN_DURATION_S = 5
const MAX_DURATION_S = 300

/**
 * Reads the kiosk settings from a query string.
 * @param search Query string, for example "?page=trip&duration=30".
 * @returns Settings, with defaults for missing or invalid values.
 */
export function readUrlSettings(search: string): UrlSettings {
  const params = new URLSearchParams(search)
  const page = params.get('page')
  const duration = Number(params.get('duration')) || DEFAULT_DURATION_S
  const night = params.get('night')
  return {
    initialPage: DEFAULT_PAGE_ORDER.find((id) => id === page) ?? null,
    rotationEnabled: params.get('rotation') !== 'off',
    intervalMs: Math.min(MAX_DURATION_S, Math.max(MIN_DURATION_S, duration)) * SECOND_MS,
    night: night === 'on' || night === 'off' ? night : 'auto',
  }
}
