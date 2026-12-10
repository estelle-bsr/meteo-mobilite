import {
  Droplets,
  Flower2,
  Footprints,
  Glasses,
  GlassWater,
  Info,
  Shirt,
  Snowflake,
  SunMedium,
  Umbrella,
  Wind,
  type LucideIcon,
} from 'lucide-react'
import type { ComponentType } from 'react'
import type { Forecast, HourlyPoint } from '../api/forecast'
import { ScarfIcon, TrousersIcon } from '../components/CustomIcons'
import { ErrorState, LoadingArea } from '../components/Feedback'
import { QueryFreshness } from '../components/Freshness'
import { Panel } from '../components/Panel'
import { useUnits } from '../context/units'
import { useAirQuality, useForecast } from '../hooks/queries'
import { getClothingAdvice, type ClothingAdvice, type ItemId } from '../lib/clothing'
import { formatHour } from '../lib/format'
import { summarizePollen } from '../lib/pollen'
import { formatTemperature } from '../lib/units'
import { getWeatherInfo } from '../lib/weatherCodes'
import type { City } from '../types'
import styles from './OutfitPage.module.css'

/** Advice covers the next 12 hours (13 hourly points, both ends included). */
const ADVICE_HOURS = 13
/** The timeline shows one point every two hours. */
const TIMELINE_STEP_HOURS = 2

const ITEM_ICONS: Record<ItemId, LucideIcon | ComponentType<{ className?: string }>> = {
  top: Shirt,
  bottom: TrousersIcon,
  shoes: Footprints,
  umbrella: Umbrella,
  raincoat: Droplets,
  'winter-accessories': Snowflake,
  scarf: ScarfIcon,
  windbreaker: Wind,
  sunglasses: Glasses,
  sunscreen: SunMedium,
  'cap-water': GlassWater,
  pollen: Flower2,
}

/**
 * Band, headline, felt temperature range and tips.
 * @param props City, advice and forecast query (for the freshness label).
 * @returns The summary card.
 */
function OutfitSummary({
  city,
  advice,
  query,
}: {
  city: City
  advice: ClothingAdvice
  query: ReturnType<typeof useForecast>
}) {
  const units = useUnits()
  return (
    <section aria-label="Résumé" className={styles.summary}>
      <p className={styles.eyebrow}>Que porter à {city.name} ?</p>
      <p className={styles.band}>{advice.band.label}</p>
      <h1 className={styles.headline}>{advice.headline}</h1>
      <p className={styles.range}>
        Ressenti de <strong>{formatTemperature(advice.minFeel, units)}</strong> à{' '}
        <strong>{formatTemperature(advice.maxFeel, units)}</strong> dans les 12 prochaines heures.
      </p>
      <div className={styles.footer}>
        <QueryFreshness query={query} source="Open-Meteo" />
        {advice.tips.map((tip) => (
          <p key={tip} className={styles.tip}>
            <Info className={styles.tipIcon} aria-hidden />
            {tip}
          </p>
        ))}
      </div>
    </section>
  )
}

/**
 * Top, bottom and shoes.
 * @param props Advice.
 * @returns The three cards.
 */
function Essentials({ advice }: { advice: ClothingAdvice }) {
  return (
    <ul className={styles.essentials} aria-label="Tenue conseillée">
      {advice.essentials.map((item) => {
        const Icon = ITEM_ICONS[item.id]
        return (
          <li key={item.id} className={styles.essential}>
            <span className={styles.essentialIcon}>
              <Icon aria-hidden />
            </span>
            <span>
              <span className={styles.category}>{item.detail}</span>
              <span className={styles.itemLabel}>{item.label}</span>
            </span>
          </li>
        )
      })}
    </ul>
  )
}

/**
 * Accessories to bring.
 * @param props Advice.
 * @returns The panel.
 */
function Accessories({ advice }: { advice: ClothingAdvice }) {
  return (
    <Panel title="À ne pas oublier" className={styles.accessories}>
      {advice.accessories.length === 0 && <p className={styles.nothing}>Aucun accessoire particulier aujourd'hui.</p>}
      <ul className={styles.accessoryList}>
        {advice.accessories.map((item) => {
          const Icon = ITEM_ICONS[item.id]
          return (
            <li key={item.id} className={styles.accessory}>
              <Icon className={styles.accessoryIcon} aria-hidden />
              <span>
                <span className={styles.accessoryName}>{item.label}</span>
                <span className={styles.accessoryDetail}>{item.detail}</span>
              </span>
            </li>
          )
        })}
      </ul>
    </Panel>
  )
}

/**
 * Felt temperature and rain, every two hours.
 * @param props Hourly forecast of the advice period.
 * @returns The panel.
 */
function FeelTimeline({ hours }: { hours: HourlyPoint[] }) {
  const units = useUnits()
  const points = hours.filter((_, i) => i % TIMELINE_STEP_HOURS === 0)
  return (
    <Panel title="Ressenti heure par heure" className={styles.timeline}>
      <ol className={styles.hours}>
        {points.map((hour, i) => {
          const { label, icon: Icon } = getWeatherInfo(hour.weatherCode, true)
          return (
            <li key={hour.time} className={styles.hour} data-now={i === 0}>
              <span className={styles.hourTime}>{i === 0 ? 'Maint.' : formatHour(hour.time)}</span>
              <Icon className={styles.hourIcon} aria-label={label} />
              <span className={styles.hourFeel}>{formatTemperature(hour.apparentTemperature, units)}</span>
              <span className={styles.hourRain}>
                <Droplets aria-hidden /> {hour.precipitationProbability} %
              </span>
            </li>
          )
        })}
      </ol>
    </Panel>
  )
}

/**
 * Builds the advice from the forecast and the pollen.
 * @param forecast Forecast of the city.
 * @param pollenPeak Pollen peaks, if available.
 * @returns The advice and the hours it covers.
 */
function adviceFor(forecast: Forecast, pollenPeak: Parameters<typeof summarizePollen>[0] | null | undefined) {
  const hours = forecast.hourly.slice(0, ADVICE_HOURS)
  const pollen = pollenPeak ? summarizePollen(pollenPeak) : null
  const advice = getClothingAdvice({
    hours,
    uvIndexMax: forecast.daily[0].uvIndexMax,
    pollen: pollen ? { level: pollen.level, mainSpecies: pollen.species[0]?.label } : undefined,
  })
  return { hours, advice }
}

/**
 * Outfit page: what to wear, accessories and felt temperature over the next 12 hours.
 * @param props Displayed city.
 * @returns The page.
 */
export function OutfitPage({ city }: { city: City }) {
  const forecast = useForecast(city)
  const air = useAirQuality(city)
  if (!forecast.data) {
    if (forecast.isError)
      return (
        <Panel className={styles.loading}>
          <ErrorState error={forecast.error} onRetry={() => forecast.refetch()} />
        </Panel>
      )
    return <LoadingArea label="Préparation des conseils…" className={styles.loading} />
  }
  const { hours, advice } = adviceFor(forecast.data, air.data?.pollenPeak)
  return (
    <div className={styles.page} data-band={advice.band.id}>
      <OutfitSummary city={city} advice={advice} query={forecast} />
      <Essentials advice={advice} />
      <Accessories advice={advice} />
      <FeelTimeline hours={hours} />
    </div>
  )
}
