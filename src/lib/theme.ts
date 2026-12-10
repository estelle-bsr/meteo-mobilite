/*
 * Access to design tokens from TypeScript, for libraries that need plain colour values
 * (charts, map). tokens.css stays the single source of truth.
 */

const cache = new Map<string, string>()

/**
 * Reads a CSS custom property defined on the root element.
 * @param name Token name, for example "--color-temperature".
 * @returns Its value, for example "#fb923c" (empty string when undefined).
 */
export function readToken(name: string): string {
  const cached = cache.get(name)
  if (cached !== undefined) return cached
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim()
  cache.set(name, value)
  return value
}
