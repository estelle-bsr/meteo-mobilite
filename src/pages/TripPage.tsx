import { Bike, Car, Footprints, Leaf, Pencil, Scale, Sparkles, type LucideIcon } from 'lucide-react'
import { useMemo, useState } from 'react'
import { EcoPanel } from '../components/EcoPanel'
import { ExportPanel } from '../components/ExportPanel'
import { ErrorState, LoadingArea } from '../components/Feedback'
import { Freshness } from '../components/Freshness'
import { Panel } from '../components/Panel'
import { RouteMap } from '../components/RouteMap'
import { useTrip, type TripResult } from '../hooks/useTrip'
import { EMISSIONS_KG_PER_KM, formatCo2 } from '../lib/eco'
import { formatDuration } from '../lib/format'
import { MODE_LABELS, type Priority, type RatedOption, type TravelMode, type TravelOption } from '../lib/travel'
import { formatDistance } from '../lib/units'
import type { Trip } from '../types'
import styles from './TripPage.module.css'
import { tripMapLayers } from './tripMapLayers'

const MODE_ICONS: Record<TravelMode, LucideIcon> = { walk: Footprints, bike: Bike, bikeshare: Bike, car: Car }
const PRIORITIES: Array<{ value: Priority; label: string; icon: LucideIcon }> = [
  { value: 'balanced', label: 'Équilibré', icon: Scale },
  { value: 'planet', label: 'Priorité planète', icon: Leaf },
]

/**
 * Trip ends and the button opening the trip editor.
 * @param props Trip and edit callback.
 * @returns The header.
 */
function TripHeader({ trip, onEdit }: { trip: Trip; onEdit: () => void }) {
  return (
    <div className={styles.mapHeader}>
      <p className={styles.ends}>
        {(['from', 'to'] as const).map((end) => (
          <span key={end} className={styles.end}>
            <span className={styles.dot} data-end={end} aria-hidden />
            <span className={styles.endName}>{trip[end].name}</span>
            <span className={styles.endContext}>{trip[end].context}</span>
          </span>
        ))}
      </p>
      <button type="button" onClick={onEdit} className={styles.editButton}>
        <Pencil aria-hidden /> Changer de trajet
      </button>
    </div>
  )
}

/**
 * Switch between the balanced and the planet-first ranking.
 * @param props Current priority and change callback.
 * @returns The button group.
 */
function PriorityToggle({ value, onChange }: { value: Priority; onChange: (value: Priority) => void }) {
  return (
    <div role="group" aria-label="Critère de recommandation" className={styles.priority}>
      {PRIORITIES.map(({ value: option, label, icon: Icon }) => (
        <button
          key={option}
          type="button"
          aria-pressed={value === option}
          data-priority={option}
          onClick={() => onChange(option)}
          className={styles.priorityOption}
        >
          <Icon aria-hidden />
          {label}
        </button>
      ))}
    </div>
  )
}

/**
 * Best option of the moment, with its strengths and weaknesses.
 * @param props Best rated option.
 * @returns The highlighted card.
 */
function Recommendation({ option }: { option: RatedOption }) {
  const Icon = MODE_ICONS[option.mode]
  return (
    <section aria-label="Mode recommandé" className={styles.recommendation} data-mode={option.mode}>
      <p className={styles.eyebrow}>
        <Sparkles aria-hidden /> Le plus intéressant maintenant
      </p>
      <div className={styles.bestRow}>
        <span className={styles.bestIcon}>
          <Icon aria-hidden />
        </span>
        <div>
          <p className={styles.bestName}>{MODE_LABELS[option.mode]}</p>
          <p className={styles.bestFigures}>
            {formatDuration(option.durationMin)} · {formatDistance(option.distanceKm)}
          </p>
        </div>
        <p className={styles.score}>
          <span className={styles.scoreValue}>{option.score}</span>
          <span className={styles.scoreUnit}>sur 100</span>
        </p>
      </div>
      <Reasons option={option} />
    </section>
  )
}

/**
 * Strengths, weaknesses and notes of an option.
 * @param props Rated option.
 * @returns The chips and notes.
 */
function Reasons({ option }: { option: RatedOption }) {
  return (
    <>
      <ul className={styles.reasons}>
        {option.pros.map((pro) => (
          <li key={pro} className={styles.pro}>
            {pro}
          </li>
        ))}
        {option.cons.map((con) => (
          <li key={con} className={styles.con}>
            {con}
          </li>
        ))}
      </ul>
      {option.notes.length > 0 && <p className={styles.notes}>{option.notes.join(' · ')}</p>}
    </>
  )
}

/**
 * One available mode in the list; selecting it shows its route on the map.
 * @param props Rated option, selection state and callback.
 * @returns The row.
 */
function ModeRow({ option, selected, onSelect }: { option: RatedOption; selected: boolean; onSelect: () => void }) {
  const Icon = MODE_ICONS[option.mode]
  const co2 = option.distanceKm * EMISSIONS_KG_PER_KM[option.mode]
  const otherCons = option.cons.filter((con) => !con.includes('CO₂')) // CO₂ is already shown in the row
  return (
    <li data-mode={option.mode}>
      <button type="button" onClick={onSelect} aria-pressed={selected} className={styles.modeRow}>
        <Icon className={styles.modeIcon} aria-hidden />
        <span className={styles.modeTexts}>
          <span className={styles.modeName}>{MODE_LABELS[option.mode]}</span>
          <span className={styles.modeDetails}>
            {formatDistance(option.distanceKm)} ·{' '}
            <span className={styles.co2} data-emits={co2 > 0}>
              {formatCo2(co2)} CO₂
            </span>
            {otherCons.map((con) => ` · ${con}`)}
          </span>
        </span>
        <span className={styles.duration}>
          <span className={styles.durationValue}>{formatDuration(option.durationMin)}</span>
          <span className={styles.scoreUnit}>{option.score}/100</span>
        </span>
      </button>
    </li>
  )
}

/**
 * Every mode: available ones (ranked, selectable) and unavailable ones with the reason.
 * @param props Trip result, shown mode and selection callback.
 * @returns The panel.
 */
function ModeList({
  result,
  shown,
  onSelect,
}: {
  result: TripResult
  shown?: TravelMode
  onSelect: (mode: TravelMode) => void
}) {
  const unavailable = result.options.filter(
    (option): option is Extract<TravelOption, { available: false }> => !option.available,
  )
  return (
    <Panel title="Tous les modes" action={<Freshness {...result.freshness} />} className={styles.grow}>
      <ul className={styles.modeList}>
        {result.ranked.map((option) => (
          <ModeRow
            key={option.mode}
            option={option}
            selected={option.mode === shown}
            onSelect={() => onSelect(option.mode)}
          />
        ))}
        {unavailable.map((option) => {
          const Icon = MODE_ICONS[option.mode]
          return (
            <li key={option.mode} className={styles.unavailable}>
              <Icon aria-hidden />
              <span>
                <span className={styles.modeName}>{MODE_LABELS[option.mode]}</span>
                <span className={styles.unavailableReason}>{option.reason}</span>
              </span>
            </li>
          )
        })}
      </ul>
    </Panel>
  )
}

/**
 * Middle column: priority toggle, recommendation and mode list, or the loading and error states.
 * @param props Trip result, priority, shown mode and callbacks.
 * @returns The column.
 */
function ModesColumn(props: {
  result: TripResult
  priority: Priority
  onPriority: (value: Priority) => void
  shown?: RatedOption
  onSelect: (mode: TravelMode) => void
}) {
  const { result, shown } = props
  const best = result.ranked[0]
  return (
    <div className={styles.modes}>
      <PriorityToggle value={props.priority} onChange={props.onPriority} />
      {result.isPending && <LoadingArea label="Calcul des itinéraires…" className={styles.loading} />}
      {!result.isPending && Boolean(result.error) && (
        <Panel className={styles.grow}>
          <ErrorState error={result.error} onRetry={result.retry} />
        </Panel>
      )}
      {!result.isPending && !result.error && !best && (
        <Panel className={styles.grow}>
          <p className={styles.empty}>Aucun mode de transport ne permet ce trajet.</p>
        </Panel>
      )}
      {best && <Recommendation option={best} />}
      {best && <ModeList result={result} shown={shown?.mode} onSelect={props.onSelect} />}
    </div>
  )
}

/**
 * Map panel: trip ends, edit button and the route map.
 * @param props Trip, map layers and edit callback.
 * @returns The panel.
 */
function MapPanel({
  trip,
  layers,
  onEdit,
}: {
  trip: Trip
  layers: ReturnType<typeof tripMapLayers>
  onEdit: () => void
}) {
  return (
    <Panel className={styles.mapPanel}>
      <TripHeader trip={trip} onEdit={onEdit} />
      <div className={styles.map}>
        <RouteMap paths={layers.paths} markers={layers.markers} />
      </div>
    </Panel>
  )
}

/**
 * Right column: climate impact and export of the shown mode.
 * @param props Trip, trip result and shown option.
 * @returns The column.
 */
function ImpactColumn({ trip, result, shown }: { trip: Trip; result: TripResult; shown?: RatedOption }) {
  if (!shown) {
    return (
      <div className={styles.impact}>
        <LoadingArea label="Calcul de l'impact climat…" className={styles.loading} />
      </div>
    )
  }
  return (
    <div className={styles.impact}>
      <EcoPanel
        shown={shown}
        ranked={result.ranked}
        carDistanceKm={result.routes?.car?.distanceKm ?? null}
        className={styles.grow}
      />
      <ExportPanel trip={trip} mode={shown.mode} />
    </div>
  )
}

type PageProps = { trip: Trip; priority: Priority; onPriority: (value: Priority) => void; onEdit: () => void }

/**
 * Trip page: map, mode comparison, climate impact and export of the route.
 * @param props Trip, ranking priority and callbacks to change them.
 * @returns The page.
 */
export function TripPage({ trip, priority, onPriority, onEdit }: PageProps) {
  const result = useTrip(trip, priority)
  const [selectedMode, setSelectedMode] = useState<TravelMode | null>(null)
  const shown = result.ranked.find((option) => option.mode === selectedMode) ?? result.ranked[0]
  const { routes, bikeshareLeg } = result
  const layers = useMemo(
    () => tripMapLayers(trip, { routes, bikeshareLeg }, shown?.mode),
    [trip, routes, bikeshareLeg, shown?.mode],
  )
  return (
    <div className={styles.page}>
      <MapPanel trip={trip} layers={layers} onEdit={onEdit} />
      <ModesColumn
        result={result}
        priority={priority}
        onPriority={onPriority}
        shown={shown}
        onSelect={setSelectedMode}
      />
      <ImpactColumn trip={trip} result={result} shown={shown} />
    </div>
  )
}
