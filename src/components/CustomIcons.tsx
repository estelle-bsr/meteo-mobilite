import { cx } from '../lib/style'
import styles from './CustomIcons.module.css'

/**
 * Trousers icon (missing from Lucide).
 * @param props Extra class, for example to set the size.
 * @returns The decorative icon.
 */
export function TrousersIcon({ className }: { className?: string }) {
  return <span aria-hidden className={cx(styles.trousers, className)} />
}

/**
 * Scarf icon (missing from Lucide).
 * @param props Extra class, for example to set the size.
 * @returns The decorative icon.
 */
export function ScarfIcon({ className }: { className?: string }) {
  return <span aria-hidden className={cx(styles.scarf, className)} />
}
