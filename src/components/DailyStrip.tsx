import { Droplet } from 'lucide-react'
import type { DailyForecast } from '../api/forecast'
import { useUnits } from '../context/units'
import { formatDayLabel } from '../lib/format'
import { formatTemperature } from '../lib/units'
import { getWeatherInfo } from '../lib/weatherCodes'
import styles from './DailyStrip.module.css'

/** From this rain probability (%), the value is highlighted. */
const LIKELY_RAIN = 40

/**
 * One forecast day.
 * @param props Day forecast and position (0 = today).
 * @returns The column.
 */
function Day({ day, index }: { day: DailyForecast; index: number }) {
  const units = useUnits()
  const { label, icon: Icon } = getWeatherInfo(day.weatherCode, true)
  return (
    <li className={index === 0 ? styles.today : styles.day}>
      <span className={styles.label}>{formatDayLabel(day.date, index).replace("Aujourd'hui", 'Auj.')}</span>
      <Icon className={styles.icon} aria-label={label} />
      <span>
        <span className={styles.max}>{formatTemperature(day.temperatureMax, units)}</span>
        <span className={styles.min}>{formatTemperature(day.temperatureMin, units)}</span>
      </span>
      <span className={styles.rain} data-likely={day.precipitationProbability >= LIKELY_RAIN}>
        <Droplet aria-hidden />
        <span className={styles.visuallyHidden}>Risque de pluie</span>
        {day.precipitationProbability} %
      </span>
    </li>
  )
}

/**
 * Seven-day forecast, in columns (suited to a wide screen).
 * @param props Daily forecast.
 * @returns The list of days.
 */
export function DailyStrip({ days }: { days: DailyForecast[] }) {
  return (
    <ul className={styles.strip}>
      {days.map((day, index) => (
        <Day key={day.date} day={day} index={index} />
      ))}
    </ul>
  )
}
