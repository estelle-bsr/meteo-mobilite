import { CloudRain, Umbrella, UmbrellaOff, type LucideIcon } from 'lucide-react'
import type { NowcastPoint } from '../api/forecast'
import { RAIN_THRESHOLD_MM, summarizeNowcast, type NowcastSummary } from '../lib/nowcast'
import { cssVars } from '../lib/style'
import styles from './NowcastStrip.module.css'

/** Bar scale: 1 mm in 15 minutes is already steady rain. */
const BAR_SCALE_MM = 1

/**
 * Sentence and icon describing the coming rain.
 * @param summary Nowcast summary.
 * @returns Icon and text.
 */
function describe(summary: NowcastSummary): { icon: LucideIcon; text: string } {
  if (summary.kind === 'dry') return { icon: UmbrellaOff, text: `Pas de pluie prévue d'ici ${summary.until}` }
  if (summary.kind === 'starting')
    return { icon: Umbrella, text: `Pluie attendue vers ${summary.at} : prenez un parapluie` }
  return {
    icon: CloudRain,
    text: summary.endsAt
      ? `Il pleut, accalmie prévue vers ${summary.endsAt}`
      : 'Pluie continue pendant les 2 prochaines heures',
  }
}

/**
 * "Rain within the hour": summary sentence and quarter-hour bars for the next two hours.
 * @param props Precipitation per quarter-hour.
 * @returns The block, or nothing without data.
 */
export function NowcastStrip({ points }: { points: NowcastPoint[] }) {
  const summary = summarizeNowcast(points)
  if (!summary) return null
  const { icon: Icon, text } = describe(summary)
  return (
    <div className={styles.root}>
      <p className={styles.sentence}>
        <Icon aria-hidden />
        {text}
      </p>
      <div className={styles.bars} aria-hidden>
        {points.map((point) => (
          <span
            key={point.time}
            className={styles.bar}
            data-rain={point.precipitationMm >= RAIN_THRESHOLD_MM}
            style={cssVars({ height: Math.min(point.precipitationMm, BAR_SCALE_MM) / BAR_SCALE_MM })}
          />
        ))}
      </div>
      <p className={styles.scale} aria-hidden>
        <span>Maintenant</span>
        <span>+1 h</span>
        <span>+2 h</span>
      </p>
    </div>
  )
}
