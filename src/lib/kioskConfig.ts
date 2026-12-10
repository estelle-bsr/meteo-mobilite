/*
 * Kiosk configuration, specific to each company: public/kiosk.config.json (see docs/CONFIGURATION.md).
 * The file is edited by hand, so every field is checked and invalid values are ignored
 * instead of breaking the screen.
 */
import type { Place } from '../api/addresses'
import type { City, Trip } from '../types'
import type { UnitSystem } from './units'

export type SchoolZone = 'Zone A' | 'Zone B' | 'Zone C'
type Announcement = { title: string; text: string; date: string | null }
export type Office = { name: string; timeZone: string }

/** Default page order, from the most immediate to the most general (see README). */
export const DEFAULT_PAGE_ORDER = ['weather', 'outfit', 'trip', 'energy', 'info', 'compare', 'news', 'markets'] as const
export type PageId = (typeof DEFAULT_PAGE_ORDER)[number]

export const MAX_COMPARED_CITIES = 6
const MAX_TICKER_MESSAGES = 10
const MAX_ANNOUNCEMENTS = 6
const MAX_OFFICES = 6
const MAX_TEXT_LENGTH = 300
const MAX_TITLE_LENGTH = 80
const MAX_NAME_LENGTH = 60
const MAX_LATITUDE = 90
const MAX_LONGITUDE = 180

export type KioskConfig = {
  demo: boolean
  organisation: string
  welcome: string
  ticker: string[]
  announcements: Announcement[]
  offices: Office[]
  schoolZone: SchoolZone | null
  pages: PageId[]
  city: City
  comparedCities: City[]
  units: UnitSystem
  defaultTrip: Trip
}

const PARIS: City = {
  id: 2988507,
  name: 'Paris',
  country: 'France',
  countryCode: 'FR',
  region: 'Île-de-France',
  latitude: 48.85341,
  longitude: 2.3488,
}

export const DEFAULT_CONFIG: KioskConfig = {
  demo: true,
  organisation: 'Votre entreprise',
  welcome: 'Bienvenue !',
  ticker: [],
  announcements: [],
  offices: [{ name: 'Paris', timeZone: 'Europe/Paris' }],
  schoolZone: 'Zone C',
  pages: [...DEFAULT_PAGE_ORDER],
  city: PARIS,
  comparedCities: [
    PARIS,
    {
      id: 2996944,
      name: 'Lyon',
      country: 'France',
      countryCode: 'FR',
      region: 'Auvergne-Rhône-Alpes',
      latitude: 45.76404,
      longitude: 4.83566,
    },
    {
      id: 2995469,
      name: 'Marseille',
      country: 'France',
      countryCode: 'FR',
      region: "Provence-Alpes-Côte d'Azur",
      latitude: 43.29695,
      longitude: 5.38107,
    },
    {
      id: 3031582,
      name: 'Bordeaux',
      country: 'France',
      countryCode: 'FR',
      region: 'Nouvelle-Aquitaine',
      latitude: 44.84044,
      longitude: -0.5805,
    },
  ],
  units: 'metric',
  defaultTrip: {
    from: {
      id: 'default-from',
      label: 'Gare de Lyon, 75012 Paris',
      name: 'Gare de Lyon',
      context: '75012 Paris',
      latitude: 48.8443,
      longitude: 2.3743,
    },
    to: {
      id: 'default-to',
      label: 'Champ-de-Mars, 75007 Paris',
      name: 'Champ-de-Mars',
      context: '75007 Paris',
      latitude: 48.8556,
      longitude: 2.2986,
    },
  },
}

/**
 * Tells whether a value is a plain object.
 * @param value Any JSON value.
 * @returns True for an object that is not null.
 */
const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null

/**
 * Reads a non-empty string.
 * @param value Any JSON value.
 * @param max Maximum length kept.
 * @returns The trimmed, shortened text, or null.
 */
const readText = (value: unknown, max = MAX_TEXT_LENGTH): string | null =>
  typeof value === 'string' && value.trim() ? value.trim().slice(0, max) : null

/**
 * Reads a number within a range.
 * @param value Any JSON value.
 * @param limit Maximum absolute value.
 * @returns The number, or null if invalid.
 */
const readCoordinate = (value: unknown, limit: number): number | null =>
  typeof value === 'number' && Number.isFinite(value) && Math.abs(value) <= limit ? value : null

/**
 * Checks that a time zone is known to the browser.
 * @param timeZone IANA time zone, for example "Europe/Paris".
 * @returns True if it can be used for formatting.
 */
function isValidTimeZone(timeZone: string): boolean {
  try {
    new Intl.DateTimeFormat('fr-FR', { timeZone })
    return true
  } catch {
    return false
  }
}

/**
 * Reads a city. Without a GeoNames id, a stable id is derived from the coordinates.
 * @param raw Any JSON value.
 * @returns The city, or null if the name or coordinates are invalid.
 */
function readCity(raw: unknown): City | null {
  if (!isRecord(raw)) return null
  const name = readText(raw.name, MAX_NAME_LENGTH)
  const latitude = readCoordinate(raw.latitude, MAX_LATITUDE)
  const longitude = readCoordinate(raw.longitude, MAX_LONGITUDE)
  if (!name || latitude === null || longitude === null) return null
  const id = Number.isInteger(raw.id)
    ? (raw.id as number)
    : -Math.round(Math.abs(latitude * 1e4) + Math.abs(longitude * 1e8))
  const countryCode =
    typeof raw.countryCode === 'string' && /^[A-Za-z]{2}$/.test(raw.countryCode) ? raw.countryCode : ''
  const region = readText(raw.region, MAX_NAME_LENGTH) ?? undefined
  return { id, name, country: readText(raw.country, MAX_NAME_LENGTH) ?? '', countryCode, region, latitude, longitude }
}

/**
 * Reads one end of the default trip.
 * @param raw Any JSON value.
 * @param id Identifier given to the place.
 * @returns The place, or null if invalid.
 */
function readPlace(raw: unknown, id: string): Place | null {
  if (!isRecord(raw)) return null
  const name = readText(raw.name, MAX_NAME_LENGTH)
  const latitude = readCoordinate(raw.latitude, MAX_LATITUDE)
  const longitude = readCoordinate(raw.longitude, MAX_LONGITUDE)
  if (!name || latitude === null || longitude === null) return null
  const context = readText(raw.context, MAX_NAME_LENGTH) ?? ''
  return { id, label: [name, context].filter(Boolean).join(', '), name, context, latitude, longitude }
}

/**
 * Reads the announcements; dates must be "YYYY-MM-DD".
 * @param raw Any JSON value.
 * @returns Valid announcements (those without a title are dropped).
 */
function readAnnouncements(raw: unknown): Announcement[] {
  if (!Array.isArray(raw)) return []
  return raw.flatMap((item) => {
    const title = isRecord(item) ? readText(item.title, MAX_TITLE_LENGTH) : null
    if (!isRecord(item) || !title) return []
    const date = typeof item.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(item.date) ? item.date : null
    return [{ title, text: readText(item.text) ?? '', date }]
  })
}

/**
 * Reads the offices; unknown time zones are dropped.
 * @param raw Any JSON value.
 * @returns Valid offices.
 */
function readOffices(raw: unknown): Office[] {
  if (!Array.isArray(raw)) return []
  return raw.flatMap((item) => {
    const name = isRecord(item) ? readText(item.name, MAX_NAME_LENGTH) : null
    const timeZone = isRecord(item) ? readText(item.timeZone, MAX_NAME_LENGTH) : null
    return name && timeZone && isValidTimeZone(timeZone) ? [{ name, timeZone }] : []
  })
}

/**
 * Reads the list of pages: known ids only, without duplicates.
 * @param raw Any JSON value.
 * @returns Pages in the requested order, or the default order.
 */
function readPages(raw: unknown): PageId[] {
  const pages = Array.isArray(raw)
    ? [...new Set(raw.filter((id): id is PageId => DEFAULT_PAGE_ORDER.includes(id)))]
    : []
  return pages.length ? pages : DEFAULT_CONFIG.pages
}

/**
 * Reads the school holiday zone.
 * @param raw Any JSON value.
 * @returns The zone, null to hide school holidays, or the default zone.
 */
function readSchoolZone(raw: unknown): SchoolZone | null {
  if (raw === 'Zone A' || raw === 'Zone B' || raw === 'Zone C') return raw
  return raw === null ? null : DEFAULT_CONFIG.schoolZone
}

/**
 * Reads the default trip.
 * @param raw Any JSON value.
 * @returns The trip, or the built-in default if either end is invalid.
 */
function readTrip(raw: unknown): Trip {
  const from = isRecord(raw) ? readPlace(raw.from, 'default-from') : null
  const to = isRecord(raw) ? readPlace(raw.to, 'default-to') : null
  return from && to ? { from, to } : DEFAULT_CONFIG.defaultTrip
}

/**
 * Validates the whole configuration file.
 * @param raw Parsed JSON content of kiosk.config.json.
 * @returns A complete configuration, with defaults for missing or invalid fields.
 */
export function parseKioskConfig(raw: unknown): KioskConfig {
  if (!isRecord(raw)) return DEFAULT_CONFIG
  const ticker = Array.isArray(raw.ticker)
    ? raw.ticker.map((item) => readText(item)).filter((item) => item !== null)
    : []
  const offices = readOffices(raw.offices)
  const compared = Array.isArray(raw.comparedCities)
    ? raw.comparedCities.map(readCity).filter((city) => city !== null)
    : []
  return {
    demo: raw.demo !== false,
    organisation: readText(raw.organisation, MAX_NAME_LENGTH) ?? DEFAULT_CONFIG.organisation,
    welcome: readText(raw.welcome) ?? DEFAULT_CONFIG.welcome,
    ticker: ticker.slice(0, MAX_TICKER_MESSAGES),
    announcements: readAnnouncements(raw.announcements).slice(0, MAX_ANNOUNCEMENTS),
    offices: (offices.length ? offices : DEFAULT_CONFIG.offices).slice(0, MAX_OFFICES),
    schoolZone: readSchoolZone(raw.schoolZone),
    pages: readPages(raw.pages),
    city: readCity(raw.city) ?? DEFAULT_CONFIG.city,
    comparedCities: (compared.length ? compared : DEFAULT_CONFIG.comparedCities).slice(0, MAX_COMPARED_CITIES),
    units: raw.units === 'imperial' ? 'imperial' : 'metric',
    defaultTrip: readTrip(raw.defaultTrip),
  }
}
