import { MapPin, Trash2 } from 'lucide-react'
import { countryFlag } from '../lib/format'
import { MAX_COMPARED_CITIES } from '../lib/kioskConfig'
import type { City } from '../types'
import { CitySearch } from './CitySearch'
import { Modal } from './Modal'
import styles from './Picker.module.css'

/**
 * Dialog choosing the displayed city, with quick access to the compared cities.
 * @param props Suggested cities, selection and close callbacks.
 * @returns The dialog.
 */
export function HomeCityPicker({
  suggestions,
  onSelect,
  onClose,
}: {
  suggestions: City[]
  onSelect: (city: City) => void
  onClose: () => void
}) {
  return (
    <Modal title="Choisir la ville affichée" onClose={onClose}>
      <CitySearch label="Rechercher une ville" onSelect={onSelect} autoFocus />
      <p className={styles.sectionLabel}>Accès rapide</p>
      <ul className={styles.chips}>
        {suggestions.map((city) => (
          <li key={city.id}>
            <button type="button" onClick={() => onSelect(city)} className={styles.chip}>
              <MapPin className={styles.chipIcon} aria-hidden />
              {city.name}
            </button>
          </li>
        ))}
      </ul>
    </Modal>
  )
}

type CompareProps = { cities: City[]; onAdd: (city: City) => void; onRemove: (city: City) => void; onClose: () => void }

/**
 * Dialog managing the list of compared cities (at most six, at least one).
 * @param props Current cities, add, remove and close callbacks.
 * @returns The dialog.
 */
export function ComparedCitiesPicker({ cities, onAdd, onRemove, onClose }: CompareProps) {
  const full = cities.length >= MAX_COMPARED_CITIES
  return (
    <Modal title={`Villes comparées (${cities.length}/${MAX_COMPARED_CITIES})`} onClose={onClose}>
      {full ? (
        <p className={styles.warning}>
          {MAX_COMPARED_CITIES} villes au maximum pour rester lisible : retirez-en une pour en ajouter une autre.
        </p>
      ) : (
        <CitySearch label="Ajouter une ville" onSelect={onAdd} autoFocus />
      )}
      <ul className={styles.cityList}>
        {cities.map((city) => (
          <li key={city.id} className={styles.cityRow}>
            <span>
              <span className={styles.cityName}>
                {countryFlag(city.countryCode)} {city.name}
              </span>
              <span className={styles.cityRegion}>{city.region ?? city.country}</span>
            </span>
            <button
              type="button"
              onClick={() => onRemove(city)}
              disabled={cities.length <= 1}
              aria-label={`Retirer ${city.name}`}
              className={styles.remove}
            >
              <Trash2 aria-hidden />
            </button>
          </li>
        ))}
      </ul>
    </Modal>
  )
}
