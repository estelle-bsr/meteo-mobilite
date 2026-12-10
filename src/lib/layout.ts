/*
 * Kiosk layout switch. On a wide landscape screen the whole interface fits one screen
 * (html[data-layout='kiosk'], see base.css); otherwise sections stack and the page scrolls.
 */

const KIOSK_MEDIA_QUERY = '(orientation: landscape) and (min-width: 1000px)'

/**
 * Keeps the `data-layout` attribute of the root element in sync with the screen shape.
 * @returns Function that stops watching.
 */
export function watchKioskLayout(): () => void {
  const query = window.matchMedia(KIOSK_MEDIA_QUERY)
  /**
   * Writes the current layout on the root element.
   */
  const apply = () => {
    document.documentElement.dataset.layout = query.matches ? 'kiosk' : 'stacked'
  }
  apply()
  query.addEventListener('change', apply)
  return () => query.removeEventListener('change', apply)
}
