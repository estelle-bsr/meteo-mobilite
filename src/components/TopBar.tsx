import { ChevronDown, CloudSun, MapPin, Moon, WifiOff } from 'lucide-react'
import { useClock } from '../hooks/useClock'
import { useOnlineStatus } from '../hooks/useOnlineStatus'
import { countryFlag, formatClock, formatLongDate } from '../lib/format'
import type { UnitSystem } from '../lib/units'
import type { City } from '../types'
import { Ticker } from './Ticker'
import styles from './TopBar.module.css'
import { UnitToggle } from './UnitToggle'

type Props = {
  city: City
  timeZone?: string
  night: boolean
  messages: string[]
  units: UnitSystem
  onUnitsChange: (units: UnitSystem) => void
  onChangeCity: () => void
}

/**
 * App name and the displayed city, which opens the city picker.
 * @param props City and picker callback.
 * @returns The brand block.
 */
function Brand({ city, onChangeCity }: Pick<Props, 'city' | 'onChangeCity'>) {
  return (
    <div className={styles.brand}>
      <span className={styles.logo}>
        <CloudSun aria-hidden />
      </span>
      <div>
        <p className={styles.appName}>Météo &amp; Mobilité</p>
        <button type="button" onClick={onChangeCity} className={styles.cityButton} title="Changer de ville">
          <MapPin className={styles.pin} aria-hidden />
          {countryFlag(city.countryCode)} {city.name}
          <span className={styles.region}>· {city.region ?? city.country}</span>
          <ChevronDown aria-hidden />
          <span className={styles.visuallyHidden}>(changer de ville)</span>
        </button>
      </div>
    </div>
  )
}

/**
 * Night and offline indicators, unit toggle and clock.
 * @param props Night flag, time zone of the clock and units.
 * @returns The status block.
 */
function Status({
  night,
  timeZone,
  units,
  onUnitsChange,
}: Pick<Props, 'night' | 'timeZone' | 'units' | 'onUnitsChange'>) {
  const now = useClock()
  const online = useOnlineStatus()
  return (
    <div className={styles.status}>
      {night && (
        <span className={styles.night}>
          <Moon aria-hidden /> Mode nuit
        </span>
      )}
      {!online && (
        <span role="status" className={styles.offline}>
          <WifiOff aria-hidden /> Hors ligne
        </span>
      )}
      <UnitToggle value={units} onChange={onUnitsChange} />
      <div className={styles.clock}>
        <p className={styles.time}>{formatClock(now, timeZone)}</p>
        <p className={styles.date}>{formatLongDate(now, timeZone)}</p>
      </div>
    </div>
  )
}

/**
 * Top bar of the kiosk.
 * @param props City, time zone, night mode, announcements, units and callbacks.
 * @returns The header.
 */
export function TopBar(props: Props) {
  return (
    <header className={styles.bar}>
      <Brand city={props.city} onChangeCity={props.onChangeCity} />
      <div className={styles.tickerSlot}>
        <Ticker messages={props.messages} />
      </div>
      <Status night={props.night} timeZone={props.timeZone} units={props.units} onUnitsChange={props.onUnitsChange} />
    </header>
  )
}
