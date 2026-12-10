import { useQueryClient } from '@tanstack/react-query'
import { FlaskConical, X } from 'lucide-react'
import { useId, useState } from 'react'
import { isDemoActive, setDemoSettings, SLOW_DELAY_MS, useDemoSettings, type DemoSettings } from '../demo/demoStore'
import { SECOND_MS } from '../lib/time'
import styles from './DemoPanel.module.css'

const TOGGLES: Array<{ key: keyof DemoSettings; label: string; hint: string }> = [
  {
    key: 'slow',
    label: 'API lente',
    hint: `Ajoute ${SLOW_DELAY_MS / SECOND_MS} s à chaque requête : affiche les skeletons.`,
  },
  {
    key: 'serverError',
    label: 'Erreur serveur',
    hint: 'Chaque requête échoue (503) : affiche les erreurs et « Réessayer ».',
  },
  {
    key: 'offline',
    label: 'Pas de connexion',
    hint: 'Coupure réseau : les dernières données restent affichées, avec un avertissement.',
  },
]

/**
 * Applies a simulation and refreshes the data so that its effect is visible at once.
 * @param patch Simulations to change.
 * @param queryClient TanStack Query client.
 */
function applySimulation(patch: Partial<DemoSettings>, queryClient: ReturnType<typeof useQueryClient>) {
  setDemoSettings(patch)
  // Offline: cached data is kept and a refresh is attempted, like a kiosk losing its connection.
  // Slow or failing API: the cache is emptied to show the skeletons and error messages.
  if ('offline' in patch) void queryClient.invalidateQueries()
  else void queryClient.resetQueries()
}

/**
 * Checkboxes of the available simulations.
 * @param props Current settings and change callback.
 * @returns The list.
 */
function DemoToggles({
  settings,
  onChange,
}: {
  settings: DemoSettings
  onChange: (patch: Partial<DemoSettings>) => void
}) {
  return (
    <ul className={styles.list}>
      {TOGGLES.map(({ key, label, hint }) => (
        <li key={key}>
          <label className={styles.toggle}>
            <input
              type="checkbox"
              checked={settings[key]}
              onChange={(event) => onChange({ [key]: event.target.checked })}
              className={styles.checkbox}
            />
            <span>
              <span className={styles.toggleName}>{label}</span>
              <span className={styles.hint}>{hint}</span>
            </span>
          </label>
        </li>
      ))}
    </ul>
  )
}

type ContentProps = {
  id: string
  settings: DemoSettings
  onChange: (patch: Partial<DemoSettings>) => void
  onClose: () => void
}

/**
 * Content of the open demo panel.
 * @param props Panel id, current settings, change and close callbacks.
 * @returns The panel.
 */
function DemoContent({ id, settings, onChange, onClose }: ContentProps) {
  return (
    <div id={id} className={styles.panel}>
      <div className={styles.header}>
        <h2 className={styles.title}>Mode démo</h2>
        <button type="button" onClick={onClose} aria-label="Fermer le mode démo" className={styles.close}>
          <X aria-hidden />
        </button>
      </div>
      <DemoToggles settings={settings} onChange={onChange} />
      <p className={styles.note}>Lieu introuvable : cliquez sur le nom de la ville en haut et tapez « Xyzzy ».</p>
      {isDemoActive(settings) && (
        <button
          type="button"
          onClick={() => onChange({ slow: false, serverError: false, offline: false })}
          className={styles.reset}
        >
          Tout désactiver
        </button>
      )}
    </div>
  )
}

/**
 * Demo mode button and panel, for testers: triggers the edge cases without cutting the network.
 * @returns The button and, when open, the panel.
 */
export function DemoPanel() {
  const [open, setOpen] = useState(false)
  const settings = useDemoSettings()
  const queryClient = useQueryClient()
  const panelId = useId()
  return (
    <div className={styles.root}>
      {open && (
        <DemoContent
          id={panelId}
          settings={settings}
          onChange={(patch) => applySimulation(patch, queryClient)}
          onClose={() => setOpen(false)}
        />
      )}
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-controls={panelId}
        title="Mode démo : simuler les cas limites"
        className={styles.trigger}
      >
        <FlaskConical aria-hidden />
        <span className={styles.label}>Mode démo</span>
        {isDemoActive(settings) && (
          <>
            <span aria-hidden className={styles.activeDot} />
            <span className={styles.visuallyHidden}>(simulation active)</span>
          </>
        )}
      </button>
    </div>
  )
}
