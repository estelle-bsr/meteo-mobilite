import { Pause, Play, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { cssVars } from '../lib/style'
import { SECOND_MS } from '../lib/time'
import styles from './PageNav.module.css'

export type PageInfo = { id: string; label: string; icon: LucideIcon }

type Props = {
  pages: PageInfo[]
  index: number
  paused: boolean
  manuallyPaused: boolean
  intervalMs: number
  idleMs: number
  onSelect: (index: number) => void
  onTogglePause: () => void
  extra?: ReactNode
}

/**
 * One page tab, with the progress bar of the rotation when active.
 * @param props Page, active flag, pause state, rotation interval and selection callback.
 * @returns The tab.
 */
function Tab({
  page,
  active,
  paused,
  intervalMs,
  onSelect,
}: {
  page: PageInfo
  active: boolean
  paused: boolean
  intervalMs: number
  onSelect: () => void
}) {
  const Icon = page.icon
  return (
    <li>
      <button type="button" onClick={onSelect} aria-current={active ? 'page' : undefined} className={styles.tab}>
        <Icon className={styles.tabIcon} aria-hidden />
        {page.label}
        {active && (
          // The key changes on every page or resume, so the animation restarts from zero.
          <span
            key={`${page.id}-${paused}`}
            aria-hidden
            className={paused ? styles.progressPaused : styles.progress}
            style={cssVars({ 'rotation-ms': `${intervalMs}ms` })}
          />
        )}
      </button>
    </li>
  )
}

/**
 * Pause button; an orange dot shows a temporary pause (someone is using the screen).
 * @param props Pause states, inactivity delay before resuming and toggle callback.
 * @returns The button and a status for screen readers.
 */
function PauseButton({
  paused,
  manuallyPaused,
  idleMs,
  onToggle,
}: {
  paused: boolean
  manuallyPaused: boolean
  idleMs: number
  onToggle: () => void
}) {
  const temporary = paused && !manuallyPaused
  const title = manuallyPaused
    ? 'Reprendre le défilement'
    : temporary
      ? 'En pause pendant votre consultation, reprise automatique.'
      : 'Figer la page'
  return (
    <>
      <span role="status" className={styles.visuallyHidden}>
        {temporary
          ? `Défilement en pause, reprise automatique après ${idleMs / SECOND_MS} secondes sans interaction.`
          : ''}
      </span>
      <button
        type="button"
        onClick={onToggle}
        aria-pressed={manuallyPaused}
        title={title}
        className={styles.pauseButton}
      >
        {manuallyPaused ? <Play aria-hidden /> : <Pause aria-hidden />}
        <span className={styles.buttonLabel}>{manuallyPaused ? 'Lecture auto' : 'Pause'}</span>
        {temporary && <span aria-hidden className={styles.pauseDot} />}
      </button>
    </>
  )
}

/**
 * Bottom navigation of the kiosk.
 * @param props Pages, current index, pause state, rotation and inactivity durations, callbacks and extra buttons.
 * @returns The navigation bar.
 */
export function PageNav({
  pages,
  index,
  paused,
  manuallyPaused,
  intervalMs,
  idleMs,
  onSelect,
  onTogglePause,
  extra,
}: Props) {
  return (
    <nav aria-label="Pages" className={styles.nav}>
      <ul className={styles.tabs}>
        {pages.map((page, pageIndex) => (
          <Tab
            key={page.id}
            page={page}
            active={pageIndex === index}
            paused={paused}
            intervalMs={intervalMs}
            onSelect={() => onSelect(pageIndex)}
          />
        ))}
      </ul>
      <div className={styles.actions}>
        <PauseButton paused={paused} manuallyPaused={manuallyPaused} idleMs={idleMs} onToggle={onTogglePause} />
        {extra}
      </div>
    </nav>
  )
}
