/* Small helpers between components and their CSS modules. */
import type { CSSProperties } from 'react'

/**
 * Joins class names, skipping empty ones.
 * @param names Class names, possibly undefined or false.
 * @returns A space-separated class list.
 */
export function cx(...names: Array<string | false | null | undefined>): string {
  return names.filter(Boolean).join(' ')
}

/**
 * Passes dynamic numeric values to CSS as custom properties (`--name`). This is the only bridge
 * between TypeScript and styles: appearance itself is always defined in CSS files.
 * @param values Values by property name, without the leading dashes.
 * @returns A style object containing only custom properties.
 */
export function cssVars(values: Record<string, number | string>): CSSProperties {
  return Object.fromEntries(Object.entries(values).map(([name, value]) => [`--${name}`, value])) as CSSProperties
}
