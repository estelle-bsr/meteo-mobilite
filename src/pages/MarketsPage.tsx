import { Bitcoin, Euro, TriangleAlert } from 'lucide-react'
import { CURRENCIES, type Crypto, type CurrencySeries } from '../api/markets'
import { LoadingArea } from '../components/Feedback'
import { QueryFreshness } from '../components/Freshness'
import { Panel } from '../components/Panel'
import { QueryContent } from '../components/QueryContent'
import { Sparkline } from '../components/Sparkline'
import { useCryptos, useCurrencies } from '../hooks/queries'
import { countryFlag, formatChange } from '../lib/format'
import styles from './MarketsPage.module.css'

/** Above this value, two decimals are enough (for example 175,38 yen); below, four (1,0880 dollar). */
const LARGE_RATE = 100
const LARGE_RATE_DECIMALS = 2
const SMALL_RATE_DECIMALS = 4

const priceFormatter = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: 2 })

/**
 * Formats an exchange rate with a precision suited to its size.
 * @param value Rate.
 * @returns The formatted rate.
 */
function formatRate(value: number): string {
  const decimals = value >= LARGE_RATE ? LARGE_RATE_DECIMALS : SMALL_RATE_DECIMALS
  return value.toLocaleString('fr-FR', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })
}

/**
 * Direction of a change.
 * @param percent Change in percent.
 * @returns "up" or "down".
 */
const trendOf = (percent: number) => (percent >= 0 ? 'up' : 'down')

/**
 * One currency: latest rate, daily change and 30-day curve.
 * @param props Currency series.
 * @returns The card.
 */
function CurrencyCard({ series }: { series: CurrencySeries }) {
  const info = CURRENCIES.find((currency) => currency.code === series.code)
  return (
    <li className={styles.currency}>
      <span className={styles.currencyHeader}>
        <span className={styles.code}>
          {countryFlag(info?.flag ?? '')} {series.code}
        </span>
        <span className={styles.change} data-trend={trendOf(series.changePct)}>
          {formatChange(series.changePct)}
        </span>
      </span>
      <span>
        <span className={styles.rate}>{formatRate(series.rate)}</span>
        <span className={styles.rateLabel}>{info?.label} pour 1 €</span>
      </span>
      <Sparkline values={series.history} trend={trendOf(series.changePct)} />
      <span className={styles.period}>30 derniers jours</span>
    </li>
  )
}

/**
 * One cryptocurrency: price, 24-hour change and 7-day curve.
 * @param props Cryptocurrency.
 * @returns The row.
 */
function CryptoRow({ coin }: { coin: Crypto }) {
  return (
    <li className={styles.crypto}>
      <span>
        <span className={styles.cryptoName}>{coin.name}</span>
        <span className={styles.symbol}>{coin.symbol}</span>
      </span>
      <span className={styles.price}>
        <span className={styles.priceValue}>{priceFormatter.format(coin.priceEur)}</span>
        <span className={styles.priceChange} data-trend={trendOf(coin.change24hPct)}>
          {formatChange(coin.change24hPct)} · 24 h
        </span>
      </span>
      <Sparkline values={coin.sparkline} trend={trendOf(coin.change7dPct)} />
    </li>
  )
}

/**
 * Euro reference rates panel.
 * @returns The panel.
 */
function CurrenciesPanel() {
  const currencies = useCurrencies()
  return (
    <Panel
      title="L'euro face aux grandes devises"
      icon={<Euro aria-hidden />}
      action={<QueryFreshness query={currencies} />}
      className={styles.currencies}
    >
      <QueryContent
        query={currencies}
        loading={<LoadingArea label="Chargement des taux de change…" className={styles.loading} />}
      >
        {(series) => (
          <>
            <ul className={styles.currencyGrid}>
              {series.map((item) => (
                <CurrencyCard key={item.code} series={item} />
              ))}
            </ul>
            <p className={styles.caption}>
              Taux de référence de la Banque centrale européenne du{' '}
              {new Date(`${series[0].date}T12:00:00Z`).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })},
              via Frankfurter. Publiés chaque jour ouvré vers 16 h.
            </p>
          </>
        )}
      </QueryContent>
    </Panel>
  )
}

/**
 * Cryptocurrencies panel.
 * @returns The panel.
 */
function CryptosPanel() {
  const cryptos = useCryptos()
  return (
    <Panel
      title="Cryptomonnaies"
      icon={<Bitcoin aria-hidden />}
      action={<QueryFreshness query={cryptos} />}
      className={styles.cryptos}
    >
      <QueryContent
        query={cryptos}
        loading={<LoadingArea label="Chargement des cryptomonnaies…" className={styles.loading} />}
      >
        {(coins) => (
          <>
            <ul className={styles.cryptoList}>
              {coins.map((coin) => (
                <CryptoRow key={coin.id} coin={coin} />
              ))}
            </ul>
            <p className={styles.caption}>Courbes sur 7 jours. Données fournies par CoinGecko.</p>
          </>
        )}
      </QueryContent>
    </Panel>
  )
}

/**
 * Markets page: euro reference rates and main cryptocurrencies.
 * @returns The page.
 */
export function MarketsPage() {
  return (
    <div className={styles.page}>
      <CurrenciesPanel />
      <CryptosPanel />
      <p className={styles.disclaimer}>
        <TriangleAlert aria-hidden />
        Informations fournies à titre indicatif, avec un décalage possible. Elles ne constituent pas un conseil en
        investissement.
      </p>
    </div>
  )
}
