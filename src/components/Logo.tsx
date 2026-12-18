import { useId } from 'react'
import styles from './Logo.module.css'

/**
 * Brand mark: a sun behind a cloud, above a dotted route (weather and mobility).
 * Original drawing; its colours come from the design tokens. public/favicon.svg is the same mark.
 * @param props Extra class, for example to set the size.
 * @returns The decorative logo.
 */
export function Logo({ className }: { className?: string }) {
  const gradient = useId()
  return (
    <svg viewBox="0 0 64 64" aria-hidden className={className}>
      <defs>
        <linearGradient id={gradient} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" className={styles.gradientStart} />
          <stop offset="1" className={styles.gradientEnd} />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="14" fill={`url(#${gradient})`} />
      <circle cx="23" cy="22" r="9" className={styles.sun} />
      <path d="M21 43a8 8 0 0 1 1.2-15.9A11 11 0 0 1 43 29.5a6.75 6.75 0 0 1 .5 13.5z" className={styles.cloud} />
      <path d="M13 53c7-5 13 3 20-1s11-2 14-1" className={styles.route} />
      <circle cx="50" cy="51" r="3.5" className={styles.sun} />
    </svg>
  )
}
