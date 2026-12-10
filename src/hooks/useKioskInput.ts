import { useEffect, useRef, type PointerEvent } from 'react'

const SWIPE_THRESHOLD_PX = 80

type Navigation = { notifyInteraction: () => void; next: () => void; previous: () => void }

/**
 * Wires the kiosk inputs: any touch, click or key pauses the cycle; arrow keys (keyboard or
 * remote control) and horizontal swipes change the page, except while a dialog is open.
 * @param navigation Rotation callbacks.
 * @param dialogOpen Whether a dialog is open.
 * @returns Pointer handlers to put on the page area (swipe detection).
 */
export function useKioskInput({ notifyInteraction, next, previous }: Navigation, dialogOpen: boolean) {
  const swipeStart = useRef<number | null>(null)

  useEffect(() => {
    /**
     * Pauses the cycle and handles the arrow keys.
     * @param event Keyboard event.
     */
    function onKeyDown(event: KeyboardEvent) {
      notifyInteraction()
      if (dialogOpen || event.target instanceof HTMLInputElement) return
      if (event.key === 'ArrowRight') next()
      if (event.key === 'ArrowLeft') previous()
    }
    window.addEventListener('pointerdown', notifyInteraction)
    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('pointerdown', notifyInteraction)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [notifyInteraction, next, previous, dialogOpen])

  return {
    onPointerDown: (event: PointerEvent) => {
      swipeStart.current = event.pointerType === 'touch' ? event.clientX : null
    },
    onPointerUp: (event: PointerEvent) => {
      if (swipeStart.current === null) return
      const delta = event.clientX - swipeStart.current
      swipeStart.current = null
      if (delta < -SWIPE_THRESHOLD_PX) next()
      if (delta > SWIPE_THRESHOLD_PX) previous()
    },
  }
}
