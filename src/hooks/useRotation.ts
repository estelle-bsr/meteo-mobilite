import { useCallback, useEffect, useRef, useState } from 'react'

type Options = {
  count: number
  intervalMs: number
  idleMs: number
  initialIndex?: number
  enabled?: boolean
  blocked?: boolean
  onIdle?: () => void
}

/**
 * Tracks interactions: "idle" becomes true again after `idleMs` without interaction.
 * @param idleMs Quiet period in milliseconds.
 * @param onIdle Called when the screen becomes idle again.
 * @returns Idle flag and the function to call on every interaction.
 */
function useIdleTimer(idleMs: number, onIdle?: () => void) {
  const [idle, setIdle] = useState(true)
  const [interactionCount, setInteractionCount] = useState(0)
  const onIdleRef = useRef(onIdle)

  useEffect(() => {
    onIdleRef.current = onIdle
  }, [onIdle])

  useEffect(() => {
    if (idle) return
    const timer = setTimeout(() => {
      setIdle(true)
      onIdleRef.current?.()
    }, idleMs)
    return () => clearTimeout(timer)
  }, [idle, interactionCount, idleMs])

  /**
   * Records an interaction: the screen is no longer idle and the countdown restarts.
   */
  const notifyInteraction = useCallback(() => {
    setIdle(false)
    setInteractionCount((value) => value + 1)
  }, [])
  return { idle, notifyInteraction }
}

/**
 * Cycles through the pages like a display screen. Any interaction pauses the cycle, which resumes
 * after `idleMs` without interaction (and then calls `onIdle`). A manual pause also exists.
 * @param options Page count, durations, initial page, enabled and blocked flags, idle callback.
 * @returns Current index, pause state and navigation functions.
 */
export function useRotation({
  count,
  intervalMs,
  idleMs,
  initialIndex = 0,
  enabled = true,
  blocked = false,
  onIdle,
}: Options) {
  const [index, setIndex] = useState(initialIndex)
  const [manuallyPaused, setManuallyPaused] = useState(!enabled)
  const { idle, notifyInteraction } = useIdleTimer(idleMs, onIdle)
  const paused = manuallyPaused || !idle || blocked

  useEffect(() => {
    if (paused) return
    const timer = setTimeout(() => setIndex((current) => (current + 1) % count), intervalMs)
    return () => clearTimeout(timer)
  }, [index, paused, intervalMs, count])

  /**
   * Shows a given page.
   * @param target Page index (wraps around).
   */
  const goTo = useCallback((target: number) => setIndex(((target % count) + count) % count), [count])
  /**
   * Shows the next page.
   */
  const next = useCallback(() => setIndex((current) => (current + 1) % count), [count])
  /**
   * Shows the previous page.
   */
  const previous = useCallback(() => setIndex((current) => (current - 1 + count) % count), [count])
  /**
   * Freezes or resumes the cycle.
   */
  const togglePause = useCallback(() => setManuallyPaused((value) => !value), [])
  return { index: index % count, paused, manuallyPaused, goTo, next, previous, togglePause, notifyInteraction }
}
