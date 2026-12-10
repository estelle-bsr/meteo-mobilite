import { fetchJson } from './http'

// RTE éCO2mix real-time data on the ODRÉ platform (Licence Ouverte Etalab 2.0):
// https://odre.opendatasoft.com/explore/dataset/eco2mix-national-tr
const ECO2MIX_URL = 'https://odre.opendatasoft.com/api/explore/v2.1/catalog/datasets/eco2mix-national-tr/records'
const MAX_RECORDS = 100 // 24 h of quarter-hour readings fit in one page

export const ENERGY_SOURCES = ['nuclear', 'wind', 'solar', 'hydro', 'bioenergy', 'gas', 'oil', 'coal'] as const
export type EnergySource = (typeof ENERGY_SOURCES)[number]

/** Field names of the RTE dataset (in French), for each source. */
const RTE_FIELDS: Record<EnergySource, string> = {
  nuclear: 'nucleaire',
  wind: 'eolien',
  solar: 'solaire',
  hydro: 'hydraulique',
  bioenergy: 'bioenergies',
  gas: 'gaz',
  oil: 'fioul',
  coal: 'charbon',
}

/** A national reading, every 15 minutes. Powers in MW. */
export type GridPoint = {
  time: Date
  co2PerKwh: number
  consumptionMw: number
  forecastMw: number | null
  exchangesMw: number // negative: France exports
  production: Record<EnergySource, number>
}

type Eco2mixRecord = Record<string, number | string | null>

/**
 * Converts one dataset record.
 * @param record Raw record.
 * @returns Grid reading.
 */
function toGridPoint(record: Eco2mixRecord): GridPoint {
  const production = Object.fromEntries(
    ENERGY_SOURCES.map((source) => [source, Math.max(0, Number(record[RTE_FIELDS[source]] ?? 0))]),
  ) as Record<EnergySource, number>
  return {
    time: new Date(String(record.date_heure)),
    co2PerKwh: Number(record.taux_co2),
    consumptionMw: Number(record.consommation),
    forecastMw: record.prevision_j === null ? null : Number(record.prevision_j),
    exchangesMw: Number(record.ech_physiques ?? 0),
    production,
  }
}

/**
 * Fetches the national readings of the last 24 hours.
 * @param signal Cancellation signal.
 * @returns Readings, oldest first (latest quarter-hours without CO₂ rate are skipped).
 */
export async function fetchGrid(signal?: AbortSignal): Promise<GridPoint[]> {
  const params = new URLSearchParams({
    select: [
      'date_heure',
      'taux_co2',
      'consommation',
      'prevision_j',
      'ech_physiques',
      ...Object.values(RTE_FIELDS),
    ].join(','),
    where: 'taux_co2 is not null and date_heure >= now(hours=-24)',
    order_by: 'date_heure asc',
    limit: String(MAX_RECORDS),
  })
  const { results } = await fetchJson<{ results: Eco2mixRecord[] }>(`${ECO2MIX_URL}?${params}`, signal)
  return results.map(toGridPoint)
}
