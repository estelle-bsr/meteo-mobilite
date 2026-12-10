import type { SchoolHolidayRecord } from '../lib/calendar'
import { parseKioskConfig, type KioskConfig, type SchoolZone } from '../lib/kioskConfig'
import { fetchJson } from './http'

// Public holidays, official API (Licence Ouverte): https://calendrier.api.gouv.fr
const HOLIDAYS_URL = 'https://calendrier.api.gouv.fr/jours-feries/metropole.json'
// School holidays, Ministry of Education (Licence Ouverte):
// https://data.education.gouv.fr/explore/dataset/fr-en-calendrier-scolaire
const SCHOOL_URL = 'https://data.education.gouv.fr/api/explore/v2.1/catalog/datasets/fr-en-calendrier-scolaire/records'
const MAX_SCHOOL_RECORDS = 60

/**
 * Loads the company configuration served with the app.
 * @param signal Cancellation signal.
 * @returns The validated configuration.
 */
export async function fetchKioskConfig(signal?: AbortSignal): Promise<KioskConfig> {
  return parseKioskConfig(await fetchJson<unknown>(`${import.meta.env.BASE_URL}kiosk.config.json`, signal))
}

/**
 * Loads the public holidays of mainland France.
 * @param signal Cancellation signal.
 * @returns Holiday names by date ("YYYY-MM-DD").
 */
export function fetchPublicHolidays(signal?: AbortSignal): Promise<Record<string, string>> {
  return fetchJson<Record<string, string>>(HOLIDAYS_URL, signal)
}

/**
 * Loads the current and upcoming school holidays of a zone.
 * @param zone School zone.
 * @param signal Cancellation signal.
 * @returns Raw records (one per academy).
 */
export async function fetchSchoolHolidays(zone: SchoolZone, signal?: AbortSignal): Promise<SchoolHolidayRecord[]> {
  const params = new URLSearchParams({
    select: 'description,start_date,end_date,population',
    where: `end_date >= now() and zones = "${zone}"`,
    order_by: 'start_date',
    limit: String(MAX_SCHOOL_RECORDS),
  })
  const { results } = await fetchJson<{ results: SchoolHolidayRecord[] }>(`${SCHOOL_URL}?${params}`, signal)
  return results
}
