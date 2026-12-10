import type { UnitSystem } from '../lib/units'
import styles from './UnitToggle.module.css'

const OPTIONS: Array<{ value: UnitSystem; label: string; title: string }> = [
  { value: 'metric', label: '°C', title: 'Unités métriques (°C, km/h)' },
  { value: 'imperial', label: '°F', title: 'Unités impériales (°F, mph)' },
]

/**
 * Switch between metric and imperial units.
 * @param props Current system and change callback.
 * @returns The button group.
 */
export function UnitToggle({ value, onChange }: { value: UnitSystem; onChange: (value: UnitSystem) => void }) {
  return (
    <div role="group" aria-label="Unités" className={styles.group}>
      {OPTIONS.map((option) => (
        <button
          key={option.value}
          type="button"
          title={option.title}
          aria-pressed={value === option.value}
          onClick={() => onChange(option.value)}
          className={styles.option}
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}
