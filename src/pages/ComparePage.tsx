import { useQueries, type UseQueryResult } from '@tanstack/react-query'
import { Droplets, Leaf, Map as MapIcon, Settings2, ThermometerSun, Wind } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import type { AirQuality } from '../api/airQuality'
import type { Forecast } from '../api/forecast'
import { ErrorState, Skeleton } from '../components/Feedback'
import { FranceMap } from '../components/FranceMap'
import { Freshness, QueryFreshness } from '../components/Freshness'
import { Panel } from '../components/Panel'
import { useUnits } from '../context/units'
import type { Region } from '../data/franceRegions'
import { airQualityQuery, forecastQuery, useRegionsWeather } from '../hooks/queries'
import { getAqiLevel } from '../lib/aqi'
import { countryFlag } from '../lib/format'
import { MAX_COMPARED_CITIES } from '../lib/kioskConfig'
import { cssVars } from '../lib/style'
import { formatTemperature, formatWindSpeed } from '../lib/units'
import { getWeatherInfo } from '../lib/weatherCodes'
import type { City } from '../types'
import { computeHighlights } from './compareHighlights'
import styles from './ComparePage.module.css'

/** Up to four cities fit in two columns; more need three. */
const TWO_COLUMNS_MAX = 4
const NARROW_COLUMNS = 2
const WIDE_COLUMNS = 3

type Props = {
  cities: City[]
  homeCityId: number
  onShowCity: (city: City) => void
  onManage: () => void
  onAdd: (city: City) => void
  onRemove: (city: City) => void
}

/**
 * Adds or removes the capital of a touched region, with a message explaining what happened.
 * @param props Compared cities and add and remove callbacks.
 * @returns The current message and the region handler.
 */
function useRegionToggle({ cities, onAdd, onRemove }: Pick<Props, 'cities' | 'onAdd' | 'onRemove'>) {
  const [message, setMessage] = useState<string | null>(null)

  /**
   * Toggles the capital of a region in the comparison.
   * @param region Touched region.
   */
  function toggleRegion(region: Region) {
    const city = region.capital
    if (cities.some((item) => item.id === city.id)) {
      if (cities.length > 1) {
        onRemove(city)
        setMessage(`${city.name} retirée de la comparaison.`)
      }
    } else if (cities.length >= MAX_COMPARED_CITIES) {
      setMessage(`${MAX_COMPARED_CITIES} villes au maximum : touchez une région colorée pour la retirer d'abord.`)
    } else {
      onAdd(city)
      setMessage(`${city.name} (${region.name}) ajoutée à la comparaison.`)
    }
  }
  return { message, toggleRegion }
}

/**
 * France map panel.
 * @param props Compared cities and region callbacks.
 * @returns The panel.
 */
function MapPanel(props: Pick<Props, 'cities' | 'onAdd' | 'onRemove'>) {
  const regions = useRegionsWeather()
  const { message, toggleRegion } = useRegionToggle(props)
  return (
    <Panel
      title="Carte de France"
      icon={<MapIcon aria-hidden />}
      action={<QueryFreshness query={regions} />}
      className={styles.mapPanel}
    >
      <p className={styles.mapHint}>Température des chefs-lieux. Touchez une région pour l'ajouter ou la retirer.</p>
      <div className={styles.map}>
        {!regions.data && regions.isError ? (
          <ErrorState error={regions.error} onRetry={() => regions.refetch()} compact />
        ) : (
          <FranceMap
            weather={regions.data}
            selectedCityIds={props.cities.map((city) => city.id)}
            onSelectRegion={toggleRegion}
          />
        )}
      </div>
      <p role="status" className={styles.message}>
        {message}
      </p>
    </Panel>
  )
}

/**
 * One "record" chip.
 * @param props Icon, label, city name and colour class of the icon.
 * @returns The chip.
 */
function Highlight({
  icon,
  label,
  value,
  tone,
}: {
  icon: ReactNode
  label: string
  value: string | null
  tone: string
}) {
  return (
    <p className={styles.highlight}>
      <span className={tone}>{icon}</span>
      <span className={styles.highlightLabel}>{label}</span>
      <span className={styles.highlightValue}>{value ?? '…'}</span>
    </p>
  )
}

/**
 * Weather figures of a city tile.
 * @param props City forecast.
 * @returns Temperature, condition and details.
 */
function TileWeather({ forecast }: { forecast: Forecast }) {
  const units = useUnits()
  const { current, daily } = forecast
  const { label, icon: Icon } = getWeatherInfo(current.weatherCode, current.isDay)
  return (
    <>
      <span className={styles.weather}>
        <span>
          <span className={styles.temperature}>{formatTemperature(current.temperature, units)}</span>
          <span className={styles.condition}>{label}</span>
        </span>
        <Icon className={styles.weatherIcon} aria-hidden />
      </span>
      <span className={styles.details}>
        <span>
          {formatTemperature(daily[0].temperatureMin, units)} / {formatTemperature(daily[0].temperatureMax, units)}
        </span>
        <span className={styles.detail}>
          <Droplets aria-hidden /> {daily[0].precipitationProbability} %
        </span>
        <span className={styles.detail}>
          <Wind aria-hidden /> {formatWindSpeed(current.windSpeed, units)}
        </span>
      </span>
    </>
  )
}

/**
 * Body of a city tile: loading, error or weather.
 * @param props Forecast query of the city.
 * @returns The body.
 */
function TileBody({ query }: { query: UseQueryResult<Forecast> }) {
  if (query.data) return <TileWeather forecast={query.data} />
  if (query.isError) return <ErrorState error={query.error} compact />
  return (
    <span role="status">
      <Skeleton className={styles.skeletonLarge} />
      <Skeleton className={styles.skeletonLine} />
    </span>
  )
}

/**
 * One compared city; touching it displays it on the weather page.
 * @param props City, its queries, whether it is the displayed city and selection callback.
 * @returns The tile.
 */
function CityTile({
  city,
  forecast,
  air,
  isHome,
  onShow,
}: {
  city: City
  forecast: UseQueryResult<Forecast>
  air?: AirQuality
  isHome: boolean
  onShow: () => void
}) {
  const level = air?.europeanAqi == null ? null : getAqiLevel(air.europeanAqi)
  return (
    <button type="button" onClick={onShow} className={styles.tile} data-home={isHome}>
      <span className={styles.tileHeader}>
        <span className={styles.tileTitle}>
          <span className={styles.tileName}>
            {countryFlag(city.countryCode)} {city.name}
          </span>
          <span className={styles.tileRegion}>{isHome ? 'Ville affichée' : (city.region ?? city.country)}</span>
        </span>
        {level && (
          <span className={styles.airBadge} data-level={level.id} title="Qualité de l'air">
            <Leaf aria-hidden /> {level.label}
          </span>
        )}
      </span>
      <TileBody query={forecast} />
    </button>
  )
}

/**
 * Freshness of the compared forecasts (the oldest one).
 * @param props Forecast queries.
 * @returns The label.
 */
function CitiesFreshness({ forecasts }: { forecasts: UseQueryResult<Forecast>[] }) {
  const loaded = forecasts.filter((query) => query.data)
  const updatedAt = loaded.length ? Math.min(...loaded.map((query) => query.dataUpdatedAt)) : 0
  return (
    <Freshness
      updatedAt={updatedAt}
      failed={loaded.some((query) => query.isError)}
      fetching={forecasts.some((query) => query.isFetching)}
    />
  )
}

/**
 * Records, freshness and the button managing the list.
 * @param props Compared data and manage callback.
 * @returns The header.
 */
function CitiesHeader({
  forecasts,
  airs,
  cities,
  onManage,
}: {
  forecasts: UseQueryResult<Forecast>[]
  airs: UseQueryResult<AirQuality>[]
  cities: City[]
  onManage: () => void
}) {
  const highlights = computeHighlights(
    cities.map((city, i) => ({ city, forecast: forecasts[i].data, air: airs[i].data })),
  )
  return (
    <div className={styles.header}>
      <div className={styles.highlights}>
        <Highlight
          icon={<ThermometerSun aria-hidden />}
          label="Le plus chaud"
          value={highlights.warmest}
          tone={styles.warmest}
        />
        <Highlight icon={<Droplets aria-hidden />} label="Le plus sec" value={highlights.driest} tone={styles.driest} />
        <Highlight
          icon={<Leaf aria-hidden />}
          label="Le meilleur air"
          value={highlights.cleanest}
          tone={styles.cleanest}
        />
      </div>
      <span className={styles.tools}>
        <CitiesFreshness forecasts={forecasts} />
        <button type="button" onClick={onManage} className={styles.manage}>
          <Settings2 aria-hidden /> Gérer les villes
        </button>
      </span>
    </div>
  )
}

/**
 * Compare page: France map of temperatures and up to six city tiles.
 * @param props Compared cities, displayed city and callbacks.
 * @returns The page.
 */
export function ComparePage({ cities, homeCityId, onShowCity, onManage, onAdd, onRemove }: Props) {
  // Same query options as the weather page: a city already seen comes straight from the cache.
  const forecasts = useQueries({ queries: cities.map((city) => forecastQuery(city)) })
  const airs = useQueries({ queries: cities.map((city) => airQualityQuery(city)) })
  const failed = forecasts.filter((query) => query.isError && !query.data)
  return (
    <div className={styles.page}>
      <MapPanel cities={cities} onAdd={onAdd} onRemove={onRemove} />
      <div className={styles.cities}>
        <CitiesHeader forecasts={forecasts} airs={airs} cities={cities} onManage={onManage} />
        <ul
          className={styles.grid}
          style={cssVars({ columns: cities.length > TWO_COLUMNS_MAX ? WIDE_COLUMNS : NARROW_COLUMNS })}
        >
          {cities.map((city, i) => (
            <li key={city.id}>
              <CityTile
                city={city}
                forecast={forecasts[i]}
                air={airs[i].data}
                isHome={city.id === homeCityId}
                onShow={() => onShowCity(city)}
              />
            </li>
          ))}
        </ul>
        {failed.length > 0 && (
          <button type="button" onClick={() => failed.forEach((query) => query.refetch())} className={styles.retryAll}>
            Réessayer les villes en erreur
          </button>
        )}
      </div>
    </div>
  )
}
