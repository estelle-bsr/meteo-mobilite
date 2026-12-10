import { afterEach, describe, expect, it, vi } from 'vitest'
import { setDemoSettings } from '../demo/demoStore'
import { ApiError, fetchJson, shouldRetry } from './http'

afterEach(() => {
  vi.unstubAllGlobals()
  setDemoSettings({ slow: false, serverError: false, offline: false })
})

describe('fetchJson', () => {
  it('returns the JSON body on success', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('{"ok":true}')))
    await expect(fetchJson('https://example.test')).resolves.toEqual({ ok: true })
  })

  it('turns an HTTP error into a readable ApiError', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('', { status: 503 })))
    const error = await fetchJson('https://example.test').catch((caught: unknown) => caught)
    expect(error).toBeInstanceOf(ApiError)
    expect(error).toMatchObject({ kind: 'http', status: 503 })
  })

  it('reports a network failure', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')))
    await expect(fetchJson('https://example.test')).rejects.toMatchObject({ kind: 'network' })
  })

  it('simulates a server error in demo mode without calling the network', async () => {
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)
    setDemoSettings({ serverError: true })
    await expect(fetchJson('https://example.test')).rejects.toMatchObject({ status: 503, simulated: true })
    expect(fetchMock).not.toHaveBeenCalled()
  })
})

describe('shouldRetry', () => {
  it('retries server errors twice at most', () => {
    const error = new ApiError('x', 'http', { status: 500 })
    expect(shouldRetry(0, error)).toBe(true)
    expect(shouldRetry(2, error)).toBe(false)
  })

  it('never retries client or simulated errors', () => {
    expect(shouldRetry(0, new ApiError('x', 'http', { status: 404 }))).toBe(false)
    expect(shouldRetry(0, new ApiError('x', 'network', { simulated: true }))).toBe(false)
  })
})
