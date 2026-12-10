import { useEffect, useState } from 'react'
import { SECOND_MS } from '../lib/time'

/**
 * Gives the current date, refreshed at a fixed interval.
 * @param intervalMs Refresh interval in milliseconds.
 * @returns The current date.
 */
export function useClock(intervalMs: number = SECOND_MS): Date {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), intervalMs)
    return () => clearInterval(timer)
  }, [intervalMs])
  return now
}
