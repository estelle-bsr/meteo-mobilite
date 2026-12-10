import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useRotation } from './useRotation'

beforeEach(() => {
  vi.useFakeTimers() // time is simulated: no need to wait 20 real seconds
})
afterEach(() => {
  vi.useRealTimers()
})

/**
 * Renders the rotation hook with three pages, 20 s per page and 30 s of idle delay.
 * @param onIdle Idle callback.
 * @returns The rendered hook.
 */
const setup = (onIdle?: () => void) =>
  renderHook(() => useRotation({ count: 3, intervalMs: 20_000, idleMs: 30_000, onIdle }))

describe('useRotation', () => {
  it('moves to the next page, then back to the first one', () => {
    const { result } = setup()
    act(() => vi.advanceTimersByTime(20_000))
    expect(result.current.index).toBe(1)
    // One act per page: React must re-render to schedule the next timer.
    act(() => vi.advanceTimersByTime(20_000))
    act(() => vi.advanceTimersByTime(20_000))
    expect(result.current.index).toBe(0)
  })

  it('pauses after an interaction and resumes after the idle delay, calling onIdle', () => {
    const onIdle = vi.fn()
    const { result } = setup(onIdle)
    act(() => result.current.notifyInteraction())
    expect(result.current.paused).toBe(true)
    act(() => vi.advanceTimersByTime(29_000))
    expect(onIdle).not.toHaveBeenCalled()
    act(() => vi.advanceTimersByTime(1_000))
    expect(result.current.paused).toBe(false)
    expect(onIdle).toHaveBeenCalledOnce()
  })

  it('stays frozen when paused manually', () => {
    const { result } = setup()
    act(() => result.current.togglePause())
    act(() => vi.advanceTimersByTime(120_000))
    expect(result.current.index).toBe(0)
  })

  it('navigates both ways', () => {
    const { result } = setup()
    act(() => result.current.previous())
    expect(result.current.index).toBe(2)
    act(() => result.current.next())
    expect(result.current.index).toBe(0)
  })
})
