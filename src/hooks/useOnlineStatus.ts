import { useSyncExternalStore } from 'react'
import { useDemoSettings } from '../demo/demoStore'

/**
 * Subscribes to the browser connectivity events.
 * @param callback Called on every change.
 * @returns Function that unsubscribes.
 */
function subscribe(callback: () => void): () => void {
  window.addEventListener('online', callback)
  window.addEventListener('offline', callback)
  return () => {
    window.removeEventListener('online', callback)
    window.removeEventListener('offline', callback)
  }
}

/**
 * Tells whether the browser is online (and no disconnection is simulated by the demo mode).
 * @returns True when online.
 */
export function useOnlineStatus(): boolean {
  const browserOnline = useSyncExternalStore(subscribe, () => navigator.onLine)
  const demo = useDemoSettings() // hooks are always called, never after a condition
  return browserOnline && !demo.offline
}
