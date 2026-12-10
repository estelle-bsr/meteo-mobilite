import { Flame, Leaf, PiggyBank } from 'lucide-react'
import {
  computeEcoImpact,
  EMISSIONS_KG_PER_KM,
  formatCo2,
  greenestOption,
  PARIS_AGREEMENT_BUDGET_KG,
  REFERENCE_WEIGHT_KG,
  type EcoImpact,
} from '../lib/eco'
import { cssVars } from '../lib/style'
import { MODE_LABELS, MODE_SHORT_LABELS, type RatedOption } from '../lib/travel'
import styles from './EcoPanel.module.css'
import { Panel } from './Panel'

const KG_PER_TONNE = 1000
const PERCENT = 100

/**
 * CO₂ emitted by each available mode, as bars.
 * @param props Ranked options.
 * @returns The list.
 */
function EmissionBars({ ranked }: { ranked: RatedOption[] }) {
  const emissions = ranked.map((option) => ({ option, kg: option.distanceKm * EMISSIONS_KG_PER_KM[option.mode] }))
  const maxKg = Math.max(...emissions.map((item) => item.kg)) || 1
  return (
    <ul className={styles.emissions} aria-label="CO₂ émis par mode">
      {emissions.map(({ option, kg }) => (
        <li key={option.mode} className={styles.emissionRow}>
          <span className={styles.modeName}>{MODE_SHORT_LABELS[option.mode]}</span>
          <span className={styles.track}>
            <span className={styles.fill} data-emits={kg > 0} style={cssVars({ share: kg / maxKg })} />
          </span>
          <span className={styles.amount}>{formatCo2(kg)}</span>
        </li>
      ))}
    </ul>
  )
}

/**
 * One-year projection and share of the Paris Agreement budget.
 * @param props Climate impact.
 * @returns The projection, or nothing if no CO₂ is saved.
 */
function YearlyProjection({ impact }: { impact: EcoImpact }) {
  if (impact.yearlySavedKg <= 0) return null
  return (
    <div className={styles.yearly}>
      <p>
        Chaque jour ouvré, aller-retour, pendant un an : <strong>{formatCo2(impact.yearlySavedKg)}</strong> évités, soit{' '}
        <strong>{Math.round(impact.shareOfBudget * PERCENT)} %</strong> du budget carbone annuel d'une personne (
        {PARIS_AGREEMENT_BUDGET_KG / KG_PER_TONNE} t, Accord de Paris).
      </p>
      <span className={styles.budgetTrack} aria-hidden>
        <span className={styles.budgetFill} style={cssVars({ share: Math.min(1, impact.shareOfBudget) })} />
      </span>
    </div>
  )
}

/**
 * Fuel saved per year and energy spent on this trip.
 * @param props Climate impact.
 * @returns The two figures.
 */
function ExtraStats({ impact }: { impact: EcoImpact }) {
  return (
    <dl className={styles.stats}>
      <div className={styles.stat}>
        <PiggyBank className={styles.money} aria-hidden />
        <span>
          <dt className={styles.statName}>Carburant / an</dt>
          <dd className={styles.statValue}>≈ {Math.round(impact.yearlyMoneySavedEur).toLocaleString('fr-FR')} €</dd>
        </span>
      </div>
      <div className={styles.stat}>
        <Flame className={styles.energy} aria-hidden />
        <span>
          <dt className={styles.statName}>Énergie dépensée</dt>
          <dd className={styles.statValue}>≈ {Math.round(impact.kcal)} kcal</dd>
        </span>
      </div>
    </dl>
  )
}

/**
 * Climate impact of the shown mode; when the car is shown, it is compared with the greenest option.
 * @param props Shown option, ranked options and driving distance.
 * @returns The panel.
 */
export function EcoPanel({
  shown,
  ranked,
  carDistanceKm,
  className,
}: {
  shown: RatedOption
  ranked: RatedOption[]
  carDistanceKm: number | null
  className?: string
}) {
  const reference = shown.mode === 'car' ? (greenestOption(ranked) ?? shown) : shown
  const impact = computeEcoImpact(reference, carDistanceKm)
  const comparison =
    shown.mode === 'car'
      ? `si vous preniez le ${MODE_LABELS[reference.mode].toLowerCase()}`
      : 'par rapport à la voiture'
  return (
    <Panel title="Impact climat" icon={<Leaf aria-hidden />} className={className}>
      <div className={styles.content}>
        {impact.savedVsCarKg > 0 ? (
          <p>
            <span className={styles.saved}>−{formatCo2(impact.savedVsCarKg)}</span>
            <span className={styles.savedLabel}>de CO₂ {comparison}</span>
          </p>
        ) : (
          <p className={styles.noAlternative}>Aucune alternative sans voiture n'est disponible pour ce trajet.</p>
        )}
        <EmissionBars ranked={ranked} />
        <YearlyProjection impact={impact} />
        <ExtraStats impact={impact} />
        <p className={styles.sources}>
          Sources : ADEME (impactco2.fr) pour les émissions ; Compendium of Physical Activities pour l'énergie (personne
          de {REFERENCE_WEIGHT_KG} kg).
        </p>
      </div>
    </Panel>
  )
}
