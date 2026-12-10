import { encode } from 'uqr'
import { cx } from '../lib/style'
import styles from './QrCode.module.css'

const QUIET_ZONE_MODULES = 2

/**
 * QR code drawn as one SVG path from the matrix computed by `uqr`.
 * @param props Encoded text, accessible description and size class.
 * @returns The QR code image.
 */
export function QrCode({ value, label, className }: { value: string; label: string; className?: string }) {
  const { data, size } = encode(value, { ecc: 'M', border: QUIET_ZONE_MODULES })
  const path = data.flatMap((row, y) => row.flatMap((dark, x) => (dark ? [`M${x} ${y}h1v1h-1z`] : []))).join('')
  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      role="img"
      aria-label={label}
      className={cx(styles.qr, className)}
      shapeRendering="crispEdges"
    >
      <path d={path} className={styles.modules} />
    </svg>
  )
}
