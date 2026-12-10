import { useEffect, useState } from 'react'

/** Pause in typing before a search starts. */
export const SEARCH_DEBOUNCE_MS = 300

/**
 * Returns a value only once it has stopped changing (search starts after a pause in typing).
 * @param value Changing value.
 * @param delayMs Quiet period in milliseconds.
 * @returns The last stable value.
 */
export function useDebouncedValue<T>(value: T, delayMs: number): T {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs)
    return () => clearTimeout(timer)
  }, [value, delayMs])
  return debounced
}
