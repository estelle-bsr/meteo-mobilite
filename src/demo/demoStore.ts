/*
 * Demo mode: simulates edge cases (slow API, server error, no connection) without cutting the
 * network. Every request goes through api/http.ts, which reads these settings first.
 * It is a tiny external store; React components subscribe with useSyncExternalStore.
 */
import { useSyncExternalStore } from 'react'
import { SECOND_MS } from '../lib/time'

export type DemoSettings = { slow: boolean; serverError: boolean; offline: boolean }

export const SLOW_DELAY_MS = 3 * SECOND_MS

const listeners = new Set<() => void>()
let settings: DemoSettings = readFromUrl()

/**
 * Reads simulations requested in the URL, for example `?demo=slow,offline`.
 * @returns Initial settings.
 */
function readFromUrl(): DemoSettings {
  const flags = new URLSearchParams(window.location.search).get('demo')?.split(',') ?? []
  return { slow: flags.includes('slow'), serverError: flags.includes('error'), offline: flags.includes('offline') }
}

/**
 * Returns the current settings.
 * @returns Demo settings.
 */
export function getDemoSettings(): DemoSettings {
  return settings
}

/**
 * Updates the settings and notifies subscribers.
 * @param patch Settings to change.
 */
export function setDemoSettings(patch: Partial<DemoSettings>): void {
  settings = { ...settings, ...patch }
  listeners.forEach((listener) => listener())
}

/**
 * Tells whether any simulation is active.
 * @param value Demo settings.
 * @returns True if at least one simulation is on.
 */
export function isDemoActive(value: DemoSettings): boolean {
  return value.slow || value.serverError || value.offline
}

/**
 * Registers a listener.
 * @param listener Called on every change.
 * @returns Function that unregisters the listener.
 */
function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/**
 * React hook giving the current demo settings.
 * @returns Demo settings, re-rendering on change.
 */
export function useDemoSettings(): DemoSettings {
  return useSyncExternalStore(subscribe, getDemoSettings)
}
