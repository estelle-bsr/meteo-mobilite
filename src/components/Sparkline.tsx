import styles from './Sparkline.module.css'

const VIEW_WIDTH = 100
const VIEW_HEIGHT = 30
const VERTICAL_MARGIN = 1

/**
 * Small trend line, in plain SVG (lighter than a chart library).
 * @param props Values in chronological order, and whether the trend is up or down (colour).
 * @returns The sparkline, or nothing with fewer than two values.
 */
export function Sparkline({ values, trend }: { values: number[]; trend: 'up' | 'down' }) {
  if (values.length < 2) return null
  const min = Math.min(...values)
  const range = Math.max(...values) - min || 1
  const points = values.map((value, index) => {
    const pointX = (index / (values.length - 1)) * VIEW_WIDTH
    const pointY = VIEW_HEIGHT - VERTICAL_MARGIN - ((value - min) / range) * (VIEW_HEIGHT - 2 * VERTICAL_MARGIN)
    return `${pointX},${pointY}`
  })
  return (
    <svg
      viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`}
      preserveAspectRatio="none"
      className={styles.sparkline}
      data-trend={trend}
      aria-hidden
    >
      <polygon points={`0,${VIEW_HEIGHT} ${points.join(' ')} ${VIEW_WIDTH},${VIEW_HEIGHT}`} className={styles.area} />
      <polyline points={points.join(' ')} className={styles.line} />
    </svg>
  )
}
