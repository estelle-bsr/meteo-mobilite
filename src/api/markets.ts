import { DAY_MS } from '../lib/time'
import { fetchJson } from './http'

// European Central Bank reference rates, through the open Frankfurter API: https://frankfurter.dev
const FRANKFURTER_URL = 'https://api.frankfurter.dev/v1'
// CoinGecko public API (attribution required): https://www.coingecko.com/en/api
const COINGECKO_URL = 'https://api.coingecko.com/api/v3'
const HISTORY_DAYS = 31
const PERCENT = 100

export const CURRENCIES = [
  { code: 'USD', label: 'Dollar américain', flag: 'US' },
  { code: 'GBP', label: 'Livre sterling', flag: 'GB' },
  { code: 'CHF', label: 'Franc suisse', flag: 'CH' },
  { code: 'JPY', label: 'Yen japonais', flag: 'JP' },
  { code: 'CAD', label: 'Dollar canadien', flag: 'CA' },
  { code: 'CNY', label: 'Yuan chinois', flag: 'CN' },
] as const

const CRYPTO_IDS = ['bitcoin', 'ethereum', 'solana', 'ripple', 'cardano']

type CurrencyCode = (typeof CURRENCIES)[number]['code']
export type CurrencySeries = { code: CurrencyCode; rate: number; date: string; changePct: number; history: number[] }
export type Crypto = {
  id: string
  symbol: string
  name: string
  priceEur: number
  change24hPct: number
  change7dPct: number
  sparkline: number[]
}

type TimeseriesResponse = { rates: Record<string, Partial<Record<CurrencyCode, number>>> }
type MarketsResponse = Array<{
  id: string
  symbol: string
  name: string
  current_price: number
  price_change_percentage_24h_in_currency: number | null
  price_change_percentage_7d_in_currency: number | null
  sparkline_in_7d?: { price: number[] }
}>

/**
 * Fetches the euro reference rates of the last month.
 * @param signal Cancellation signal.
 * @returns For each currency: latest rate, daily change and history (one value per published day).
 */
export async function fetchCurrencies(signal?: AbortSignal): Promise<CurrencySeries[]> {
  const start = new Date(Date.now() - HISTORY_DAYS * DAY_MS).toISOString().slice(0, 10)
  const symbols = CURRENCIES.map((currency) => currency.code).join(',')
  const data = await fetchJson<TimeseriesResponse>(`${FRANKFURTER_URL}/${start}..?base=EUR&symbols=${symbols}`, signal)
  const dates = Object.keys(data.rates).sort()
  return CURRENCIES.map(({ code }) => {
    const history = dates.map((date) => data.rates[date][code]).filter((value): value is number => value !== undefined)
    const rate = history[history.length - 1]
    const previous = history[history.length - 2] ?? rate
    return { code, rate, date: dates[dates.length - 1], changePct: ((rate - previous) / previous) * PERCENT, history }
  })
}

/**
 * Fetches the main cryptocurrencies in euros.
 * @param signal Cancellation signal.
 * @returns Price, 24 h and 7 d changes, and hourly prices over 7 days.
 */
export async function fetchCryptos(signal?: AbortSignal): Promise<Crypto[]> {
  const params = new URLSearchParams({
    vs_currency: 'eur',
    ids: CRYPTO_IDS.join(','),
    sparkline: 'true',
    price_change_percentage: '24h,7d',
  })
  const data = await fetchJson<MarketsResponse>(`${COINGECKO_URL}/coins/markets?${params}`, signal)
  return data.map((coin) => ({
    id: coin.id,
    symbol: coin.symbol.toUpperCase(),
    name: coin.name,
    priceEur: coin.current_price,
    change24hPct: coin.price_change_percentage_24h_in_currency ?? 0,
    change7dPct: coin.price_change_percentage_7d_in_currency ?? 0,
    sparkline: coin.sparkline_in_7d?.price ?? [],
  }))
}
