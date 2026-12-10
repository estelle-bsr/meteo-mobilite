import { CalendarDays, ChartLine, Droplets, Leaf, Sun, Sunrise, Sunset, Wind } from 'lucide-react'
import { lazy, Suspense, type ReactNode } from 'react'
import type { Forecast } from '../api/forecast'
import { AirQualityPanel } from '../components/AirQualityPanel'
import { DailyStrip } from '../components/DailyStrip'
import { ErrorState, LoadingArea } from '../components/Feedback'
import { QueryFreshness } from '../components/Freshness'
import { NowcastStrip } from '../components/NowcastStrip'
import { Panel } from '../components/Panel'
import { QueryContent } from '../components/QueryContent'
import { useUnits } from '../context/units'
import { useAirQuality, useForecast } from '../hooks/queries'
import { formatTime } from '../lib/format'
import { formatTemperature, formatWindSpeed } from '../lib/units'
import { getWeatherInfo } from '../lib/weatherCodes'
import type { City } from '../types'
import styles from './WeatherPage.module.css'

// The chart library is heavy: it is loaded separately, only when displayed (code splitting).
/** Hourly chart, loaded on demand (chart library). */
const HourlyChart = lazy(() => import('../components/HourlyChart').then((module) => ({ default: module.HourlyChart })))

/**
 * One figure of the current conditions.
 * @param props Icon, name and value.
 * @returns The figure.
 */
function Stat({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
  return (
    <div className={styles.stat}>
      <dt className={styles.statName}>
        {icon}
        {label}
      </dt>
      <dd className={styles.statValue}>{value}</dd>
    </div>
  )
}

/**
 * Humidity, wind, UV, daily rain, sunrise and sunset.
 * @param props Forecast of the city.
 * @returns The figures grid.
 */
function CurrentStats({ forecast }: { forecast: Forecast }) {
  const units = useUnits()
  const { current, daily } = forecast
  return (
    <dl className={styles.stats}>
      <Stat icon={<Droplets aria-hidden />} label="Humidité" value={`${current.humidity} %`} />
      <Stat icon={<Wind aria-hidden />} label="Vent" value={formatWindSpeed(current.windSpeed, units)} />
      <Stat icon={<Sun aria-hidden />} label="UV max." value={String(Math.round(daily[0].uvIndexMax))} />
      <Stat icon={<Droplets aria-hidden />} label="Pluie (jour)" value={`${daily[0].precipitationProbability} %`} />
      <Stat icon={<Sunrise aria-hidden />} label="Lever" value={formatTime(daily[0].sunrise)} />
      <Stat icon={<Sunset aria-hidden />} label="Coucher" value={formatTime(daily[0].sunset)} />
    </dl>
  )
}

/**
 * Large card of the current conditions, rain within the hour and figures.
 * @param props City and its forecast query.
 * @returns The card.
 */
function CurrentConditions({
  city,
  forecast,
  query,
}: {
  city: City
  forecast: Forecast
  query: ReturnType<typeof useForecast>
}) {
  const units = useUnits()
  const { current, daily } = forecast
  const { label, icon: Icon } = getWeatherInfo(current.weatherCode, current.isDay)
  return (
    <section aria-label={`Météo actuelle à ${city.name}`} className={styles.hero} data-daytime={current.isDay}>
      <div className={styles.heroHeader}>
        <div>
          <h1 className={styles.cityName}>{city.name}</h1>
          <p className={styles.condition}>Maintenant · {label}</p>
        </div>
        <Icon className={styles.heroIcon} aria-hidden />
      </div>
      <NowcastStrip points={forecast.nowcast} />
      <div>
        <p className={styles.temperature}>{formatTemperature(current.temperature, units)}</p>
        <p className={styles.feel}>
          Ressenti {formatTemperature(current.apparentTemperature, units)} · Min.{' '}
          {formatTemperature(daily[0].temperatureMin, units)} · Max. {formatTemperature(daily[0].temperatureMax, units)}
        </p>
      </div>
      <div className={styles.heroFooter}>
        <CurrentStats forecast={forecast} />
        <QueryFreshness query={query} source="Open-Meteo" />
      </div>
    </section>
  )
}

type ForecastQuery = ReturnType<typeof useForecast>

/**
 * Loading placeholder sized for a page block.
 * @param label Text read by screen readers.
 * @returns The placeholder.
 */
const loading = (label: string) => <LoadingArea label={label} className={styles.loading} />

/**
 * Current conditions block, or its loading and error states.
 * @param props City and its forecast query.
 * @returns The block.
 */
function CurrentBlock({ city, forecast }: { city: City; forecast: ForecastQuery }) {
  return (
    <div className={styles.current}>
      <QueryContent
        query={forecast}
        loading={loading(`Chargement de la météo de ${city.name}…`)}
        renderError={(error, retry) => (
          <Panel title={city.name} className={styles.loading}>
            <ErrorState error={error} onRetry={retry} />
          </Panel>
        )}
      >
        {(data) => <CurrentConditions city={city} forecast={data} query={forecast} />}
      </QueryContent>
    </div>
  )
}

/**
 * Next 24 hours chart panel.
 * @param props Forecast query.
 * @returns The panel.
 */
function ChartPanel({ forecast }: { forecast: ForecastQuery }) {
  return (
    <Panel
      title="Prochaines 24 heures"
      icon={<ChartLine aria-hidden />}
      action={<QueryFreshness query={forecast} source="Open-Meteo.com (CC BY 4.0)" />}
      className={styles.chart}
    >
      <QueryContent query={forecast} loading={loading('Chargement du graphique…')}>
        {(data) => (
          <Suspense fallback={loading('Chargement du graphique…')}>
            <HourlyChart hourly={data.hourly} />
          </Suspense>
        )}
      </QueryContent>
    </Panel>
  )
}

/**
 * Weather page: current conditions, next 24 hours, next 7 days, air quality and pollen.
 * @param props Displayed city.
 * @returns The page.
 */
export function WeatherPage({ city }: { city: City }) {
  const forecast = useForecast(city)
  const air = useAirQuality(city)
  return (
    <div className={styles.page}>
      <CurrentBlock city={city} forecast={forecast} />
      <ChartPanel forecast={forecast} />
      <Panel
        title="7 prochains jours"
        icon={<CalendarDays aria-hidden />}
        action={<QueryFreshness query={forecast} />}
        className={styles.days}
      >
        <QueryContent query={forecast} compact loading={loading('Chargement des prévisions…')}>
          {(data) => <DailyStrip days={data.daily} />}
        </QueryContent>
      </Panel>
      <Panel
        title="Air et pollen"
        icon={<Leaf aria-hidden />}
        action={<QueryFreshness query={air} />}
        className={styles.air}
      >
        <QueryContent query={air} compact loading={loading("Chargement de la qualité de l'air…")}>
          {(data) => <AirQualityPanel air={data} />}
        </QueryContent>
      </Panel>
    </div>
  )
}
