/* Shared Recharts settings, built from the design tokens. */
import { readToken } from '../lib/theme'

export const CHART_MARGIN = { top: 8, right: 8, bottom: 0, left: -12 }

/**
 * Axis tick style.
 * @returns Recharts tick properties.
 */
export const axisTick = () => ({ fontSize: '0.8rem', fill: readToken('--color-text-muted') })

/**
 * Tooltip box and label styles.
 * @returns Recharts tooltip style properties.
 */
export const tooltipStyles = () => ({
  contentStyle: {
    borderRadius: readToken('--radius-md'),
    background: readToken('--color-dialog'),
    border: `1px solid ${readToken('--color-border')}`,
    fontSize: readToken('--font-size-sm'),
  },
  labelStyle: { color: readToken('--color-text-secondary') },
})
