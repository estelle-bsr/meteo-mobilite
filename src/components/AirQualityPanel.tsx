import { Flower2 } from 'lucide-react'
import type { AirQuality } from '../api/airQuality'
import { AQI_LEVEL_IDS, AQI_SCALE_MAX, getAqiLevel } from '../lib/aqi'
import { LEVEL_LABELS, summarizePollen } from '../lib/pollen'
import { cssVars } from '../lib/style'
import styles from './AirQualityPanel.module.css'

const MAIN_SPECIES_SHOWN = 2

const POLLUTANTS: Array<{ key: 'pm2_5' | 'pm10' | 'nitrogenDioxide' | 'ozone'; label: string; description: string }> = [
  { key: 'pm2_5', label: 'PM2,5', description: 'Particules fines' },
  { key: 'pm10', label: 'PM10', description: 'Particules' },
  { key: 'nitrogenDioxide', label: 'NO₂', description: "Dioxyde d'azote" },
  { key: 'ozone', label: 'O₃', description: 'Ozone' },
]

/**
 * European air quality index with its level and colour scale.
 * @param props Index value.
 * @returns The index block.
 */
function AqiIndex({ aqi }: { aqi: number }) {
  const level = getAqiLevel(aqi)
  return (
    <>
      <div className={styles.index} data-level={level.id}>
        <p className={styles.value}>{Math.round(aqi)}</p>
        <div>
          <span className={styles.badge}>{level.label}</span>
          <p className={styles.advice}>{level.advice}</p>
        </div>
      </div>
      <div className={styles.scale} aria-hidden>
        <div className={styles.segments}>
          {AQI_LEVEL_IDS.map((id) => (
            <span key={id} className={styles.segment} data-level={id} />
          ))}
        </div>
        <span
          className={styles.marker}
          data-level={level.id}
          style={cssVars({ position: Math.min(aqi, AQI_SCALE_MAX) / AQI_SCALE_MAX })}
        />
      </div>
    </>
  )
}

/**
 * Pollen peak over the next 24 hours (Europe only).
 * @param props Peaks per species, or null outside Europe.
 * @returns The pollen line.
 */
function PollenLine({ peaks }: { peaks: AirQuality['pollenPeak'] }) {
  if (!peaks) return <p className={styles.empty}>Pollen : non disponible pour ce lieu (Europe uniquement).</p>
  const summary = summarizePollen(peaks)
  const species = summary.species.slice(0, MAIN_SPECIES_SHOWN).map((item) => item.label.toLowerCase())
  return (
    <p className={styles.pollen} data-pollen={summary.level}>
      <Flower2 aria-hidden />
      <span className={styles.pollenLabel}>Pollen 24 h</span>
      <span className={styles.pollenValue}>
        {summary.level === 'none' ? 'Aucun' : `${LEVEL_LABELS[summary.level]} · ${species.join(', ')}`}
      </span>
    </p>
  )
}

/**
 * Air quality index, main pollutants and pollen.
 * @param props Air quality of the place.
 * @returns The panel content.
 */
export function AirQualityPanel({ air }: { air: AirQuality }) {
  return (
    <div className={styles.root}>
      {air.europeanAqi === null ? (
        <p className={styles.empty}>Aucun indice de qualité de l'air pour ce lieu.</p>
      ) : (
        <AqiIndex aqi={air.europeanAqi} />
      )}
      <dl className={styles.pollutants}>
        {POLLUTANTS.map(({ key, label, description }) => (
          <div key={key} className={styles.pollutant}>
            <dt className={styles.pollutantName}>
              <abbr title={description}>{label}</abbr>
            </dt>
            <dd className={styles.pollutantValue}>{air[key] === null ? '–' : Math.round(air[key])}</dd>
          </div>
        ))}
      </dl>
      <p className={styles.unit}>Concentrations en µg/m³</p>
      <PollenLine peaks={air.pollenPeak} />
    </div>
  )
}
