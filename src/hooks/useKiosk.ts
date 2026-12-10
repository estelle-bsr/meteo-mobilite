/*
 * State of the kiosk: configuration, visitor session, open dialog, night mode and page rotation.
 */
import { useCallback, useState } from 'react'
import { DEFAULT_PAGE_ORDER, type PageId } from '../lib/kioskConfig'
import { SECOND_MS } from '../lib/time'
import { readUrlSettings } from '../lib/urlSettings'
import { PAGE_INFO } from '../pages/registry'
import type { City } from '../types'
import { useForecast, useKioskConfig } from './queries'
import { useKioskInput } from './useKioskInput'
import { useNightMode } from './useNightMode'
import { useRotation } from './useRotation'
import { useSession, type Session } from './useSession'

const URL_SETTINGS = readUrlSettings(window.location.search)
/** Without interaction for this long, the cycle resumes and the visitor's changes are erased. */
export const IDLE_MS = 30 * SECOND_MS
/** At night, pages change half as often: the screen becomes more discreet. */
const NIGHT_SLOWDOWN = 2

export type Dialog = 'home' | 'compare' | 'trip' | 'legal' | null

/**
 * Configuration, visitor session, dialog, forecast of the displayed city and night mode.
 * @returns The kiosk state.
 */
function useKioskState() {
  const config = useKioskConfig()
  const defaults: Session = {
    city: config.city,
    comparedCities: config.comparedCities,
    units: config.units,
    trip: config.defaultTrip,
    priority: 'balanced',
  }
  const session = useSession(defaults)
  const [dialog, setDialog] = useState<Dialog>(null)
  const forecast = useForecast(session.session.city)
  const night = useNightMode(URL_SETTINGS.night, forecast.data?.daily[0], forecast.data?.timezone)
  const intervalMs = night ? URL_SETTINGS.intervalMs * NIGHT_SLOWDOWN : URL_SETTINGS.intervalMs
  return { config, session, dialog, setDialog, timeZone: forecast.data?.timezone, night, intervalMs }
}

/**
 * Whole kiosk logic: state, page rotation, inputs and the "show this city" action.
 * @returns Everything the shell needs to render.
 */
export function useKiosk() {
  const state = useKioskState()
  const { config, session, setDialog } = state
  const { reset } = session
  const pages = config.pages.map((id) => PAGE_INFO[id])
  /**
   * When the kiosk becomes idle: erases the visitor's changes and closes any dialog.
   */
  const onIdle = useCallback(() => {
    reset()
    setDialog(null)
  }, [reset, setDialog])
  const rotation = useRotation({
    count: pages.length,
    intervalMs: state.intervalMs,
    idleMs: IDLE_MS,
    initialIndex: Math.max(0, DEFAULT_PAGE_ORDER.indexOf(URL_SETTINGS.initialPage ?? 'weather')),
    enabled: URL_SETTINGS.rotationEnabled,
    blocked: state.dialog !== null,
    onIdle,
  })
  const swipe = useKioskInput(rotation, state.dialog !== null)

  /**
   * Displays a city on the weather page.
   * @param city City chosen by the visitor.
   */
  function showCity(city: City) {
    session.update({ city })
    setDialog(null)
    rotation.goTo(Math.max(0, config.pages.indexOf('weather')))
  }

  return { ...state, pages, pageId: pages[rotation.index].id as PageId, rotation, swipe, showCity }
}
