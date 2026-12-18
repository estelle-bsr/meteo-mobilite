import { Scale } from 'lucide-react'
import { Suspense, type ReactNode } from 'react'
import styles from './App.module.css'
import { ComparedCitiesPicker, HomeCityPicker } from './components/CityPicker'
import { DemoPanel } from './components/DemoPanel'
import { LoadingArea } from './components/Feedback'
import { LegalDialog } from './components/LegalDialog'
import { PageNav } from './components/PageNav'
import { TopBar } from './components/TopBar'
import { TripEditor } from './components/TripEditor'
import { UnitsContext } from './context/units'
import { IDLE_MS, useKiosk, type Dialog } from './hooks/useKiosk'
import type { PageId } from './lib/kioskConfig'
import { ComparePage, EnergyPage, InfoPage, MarketsPage, NewsPage, OutfitPage, TripPage } from './pages/registry'
import { WeatherPage } from './pages/WeatherPage'

type Kiosk = ReturnType<typeof useKiosk>

/** How each page is rendered from the kiosk state. */
const PAGE_RENDERERS: Record<PageId, (kiosk: Kiosk) => ReactNode> = {
  weather: (kiosk) => <WeatherPage city={kiosk.session.session.city} />,
  outfit: (kiosk) => <OutfitPage city={kiosk.session.session.city} />,
  trip: (kiosk) => (
    <TripPage
      trip={kiosk.session.session.trip}
      priority={kiosk.session.session.priority}
      onPriority={(priority) => kiosk.session.update({ priority })}
      onEdit={() => kiosk.setDialog('trip')}
    />
  ),
  energy: () => <EnergyPage />,
  info: (kiosk) => <InfoPage config={kiosk.config} homeTimeZone={kiosk.timeZone} />,
  compare: (kiosk) => (
    <ComparePage
      cities={kiosk.session.session.comparedCities}
      homeCityId={kiosk.session.session.city.id}
      onShowCity={kiosk.showCity}
      onManage={() => kiosk.setDialog('compare')}
      onAdd={kiosk.session.addCompared}
      onRemove={kiosk.session.removeCompared}
    />
  ),
  news: () => <NewsPage />,
  markets: () => <MarketsPage />,
}

/**
 * Dialog opened from the pages: city pickers, trip editor or legal information.
 * @param props Kiosk state.
 * @returns The open dialog, or nothing.
 */
function Dialogs({ kiosk }: { kiosk: Kiosk }) {
  const { session, update, addCompared, removeCompared } = kiosk.session
  /**
   * Closes the open dialog.
   */
  function close() {
    kiosk.setDialog(null)
  }
  const dialogs: Record<Exclude<Dialog, null>, ReactNode> = {
    home: <HomeCityPicker suggestions={session.comparedCities} onSelect={kiosk.showCity} onClose={close} />,
    compare: (
      <ComparedCitiesPicker
        cities={session.comparedCities}
        onAdd={addCompared}
        onRemove={removeCompared}
        onClose={close}
      />
    ),
    trip: <TripEditor trip={session.trip} near={session.city} onSave={(trip) => update({ trip })} onClose={close} />,
    legal: <LegalDialog idleMs={IDLE_MS} onClose={close} />,
  }
  return kiosk.dialog ? dialogs[kiosk.dialog] : null
}

/**
 * Bottom navigation with the demo and legal buttons.
 * @param props Kiosk state.
 * @returns The navigation bar.
 */
function BottomNav({ kiosk }: { kiosk: Kiosk }) {
  const { rotation } = kiosk
  const legalButton = (
    <button
      type="button"
      onClick={() => kiosk.setDialog('legal')}
      title="Sources & licence"
      className={styles.legalButton}
    >
      <Scale aria-hidden />
      <span className={styles.legalLabel}>Sources & licence</span>
    </button>
  )
  return (
    <PageNav
      pages={kiosk.pages}
      index={rotation.index}
      paused={rotation.paused}
      manuallyPaused={rotation.manuallyPaused}
      intervalMs={kiosk.intervalMs}
      idleMs={IDLE_MS}
      onSelect={rotation.goTo}
      onTogglePause={rotation.togglePause}
      extra={[<DemoPanel key="demo" />, <span key="legal">{legalButton}</span>]}
    />
  )
}

/**
 * Kiosk application: top bar, rotating pages, bottom navigation, dialogs and night mode.
 * @returns The whole screen.
 */
function App() {
  const kiosk = useKiosk()
  const { session, update } = kiosk.session
  return (
    <UnitsContext value={session.units}>
      <div className={styles.shell}>
        <div aria-hidden className={styles.glows}>
          <div className={styles.glow} data-page={kiosk.pageId} />
          <div className={styles.glowSecondary} />
        </div>
        <TopBar
          city={session.city}
          timeZone={kiosk.timeZone}
          night={kiosk.night}
          messages={kiosk.config.ticker}
          units={session.units}
          onUnitsChange={(units) => update({ units })}
          onChangeCity={() => kiosk.setDialog('home')}
        />
        <main className={styles.main} {...kiosk.swipe}>
          <div key={kiosk.pageId} className={styles.page}>
            <Suspense fallback={<LoadingArea label="Chargement de la page…" className={styles.loading} />}>
              {PAGE_RENDERERS[kiosk.pageId](kiosk)}
            </Suspense>
          </div>
        </main>
        <div aria-hidden className={styles.nightVeil} data-active={kiosk.night} />
        <BottomNav kiosk={kiosk} />
      </div>
      <Dialogs kiosk={kiosk} />
    </UnitsContext>
  )
}

export default App
