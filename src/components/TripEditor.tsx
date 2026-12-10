import { ArrowUpDown } from 'lucide-react'
import { useState } from 'react'
import type { Place } from '../api/addresses'
import type { Point, Trip } from '../types'
import { AddressSearch } from './AddressSearch'
import { Modal } from './Modal'
import styles from './Picker.module.css'

type Props = { trip: Trip; near: Point; onSave: (trip: Trip) => void; onClose: () => void }
type FieldProps = {
  end: 'from' | 'to'
  place: Place
  near: Point
  autoFocus?: boolean
  onSelect: (place: Place) => void
}

/**
 * Current place of one trip end and the search field that replaces it.
 * @param props Trip end, current place, ranking point, autofocus and selection callback.
 * @returns The field.
 */
function PlaceField({ end, place, near, autoFocus, onSelect }: FieldProps) {
  return (
    <div className={styles.placeField}>
      <p className={styles.placeTitle}>
        <span className={styles.dot} data-end={end} aria-hidden />
        <span className={styles.placeName}>{place.name}</span>
        <span className={styles.cityRegion}>{place.context}</span>
      </p>
      <AddressSearch
        label={end === 'from' ? 'Nouveau point de départ' : "Nouveau point d'arrivée"}
        near={near}
        onSelect={onSelect}
        autoFocus={autoFocus}
      />
    </div>
  )
}

/**
 * Dialog editing the trip. Addresses are kept in memory only and erased when the kiosk becomes idle.
 * @param props Current trip, ranking point, save and close callbacks.
 * @returns The dialog.
 */
export function TripEditor({ trip, near, onSave, onClose }: Props) {
  const [draft, setDraft] = useState<Trip>(trip)
  const samePlace = draft.from.id === draft.to.id

  /**
   * Applies the new trip and closes the dialog.
   */
  function save() {
    onSave(draft)
    onClose()
  }

  return (
    <Modal title="Changer de trajet" onClose={onClose}>
      <div className={styles.fields}>
        <PlaceField
          end="from"
          place={draft.from}
          near={near}
          autoFocus
          onSelect={(from) => setDraft({ ...draft, from })}
        />
        <div className={styles.swapRow}>
          <button type="button" onClick={() => setDraft({ from: draft.to, to: draft.from })} className={styles.swap}>
            <ArrowUpDown aria-hidden /> Inverser
          </button>
        </div>
        <PlaceField end="to" place={draft.to} near={near} onSelect={(to) => setDraft({ ...draft, to })} />
      </div>
      {samePlace && <p className={styles.warning}>Le départ et l'arrivée sont identiques.</p>}
      <div className={styles.actions}>
        <button type="button" onClick={onClose} className={styles.cancel}>
          Annuler
        </button>
        <button type="button" disabled={samePlace} onClick={save} className={styles.submit}>
          Comparer les modes
        </button>
      </div>
      <p className={styles.footnote}>
        Recherche d'adresses : France uniquement (Base Adresse Nationale). Rien n'est conservé.
      </p>
    </Modal>
  )
}
