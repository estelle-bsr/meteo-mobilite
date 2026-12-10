import type { CurrentSnapshot } from '../api/forecast'
import { useUnits } from '../context/units'
import { FRANCE_REGIONS, FRANCE_VIEWBOX, type Region } from '../data/franceRegions'
import { cssVars } from '../lib/style'
import { temperatureRatio } from '../lib/temperature'
import { formatTemperature } from '../lib/units'
import styles from './FranceMap.module.css'

const CAPITAL_DOT_RADIUS = 6
const LABEL_OFFSET = 14

type Props = {
  weather: CurrentSnapshot[] | undefined
  selectedCityIds: number[]
  onSelectRegion: (region: Region) => void
}

/**
 * One clickable region, usable with the keyboard (Tab then Enter or Space).
 * @param props Region, current temperature, selection state and callback.
 * @returns The region shape.
 */
function RegionShape({
  region,
  temperature,
  selected,
  onSelect,
}: {
  region: Region
  temperature?: number
  selected: boolean
  onSelect: () => void
}) {
  const units = useUnits()
  const label = `${region.name}, ${region.capital.name}${temperature === undefined ? '' : ` : ${formatTemperature(temperature, units)}`}`
  return (
    <g
      role="button"
      tabIndex={0}
      aria-pressed={selected}
      aria-label={label}
      className={styles.region}
      onClick={onSelect}
      onKeyDown={(event) => {
        if (event.key !== 'Enter' && event.key !== ' ') return
        event.preventDefault()
        onSelect()
      }}
    >
      <title>{`${region.name} · ${region.capital.name}`}</title>
      <path
        d={region.path}
        className={styles.shape}
        data-loading={temperature === undefined}
        style={cssVars({ ratio: temperatureRatio(temperature ?? 0) })}
      />
    </g>
  )
}

/**
 * Capital dot and temperature label, drawn above every region.
 * @param props Region and current temperature.
 * @returns The label.
 */
function CapitalLabel({ region, temperature }: { region: Region; temperature?: number }) {
  const units = useUnits()
  return (
    <g pointerEvents="none" aria-hidden>
      <circle cx={region.capitalX} cy={region.capitalY} r={CAPITAL_DOT_RADIUS} className={styles.capital} />
      <text x={region.capitalX} y={region.capitalY - LABEL_OFFSET} textAnchor="middle" className={styles.temperature}>
        {temperature === undefined ? '…' : formatTemperature(temperature, units)}
      </text>
    </g>
  )
}

/**
 * Map of the French regions, coloured by the temperature of their capital.
 * @param props Weather of the capitals (in FRANCE_REGIONS order), selected cities and selection callback.
 * @returns The map with its legend.
 */
export function FranceMap({ weather, selectedCityIds, onSelectRegion }: Props) {
  return (
    <div className={styles.root}>
      <svg viewBox={FRANCE_VIEWBOX} className={styles.map} role="group" aria-label="Carte des régions de France">
        {FRANCE_REGIONS.map((region, i) => (
          <RegionShape
            key={region.code}
            region={region}
            temperature={weather?.[i]?.temperature}
            selected={selectedCityIds.includes(region.capital.id)}
            onSelect={() => onSelectRegion(region)}
          />
        ))}
        {FRANCE_REGIONS.map((region, i) => (
          <CapitalLabel key={`label-${region.code}`} region={region} temperature={weather?.[i]?.temperature} />
        ))}
      </svg>
      <div className={styles.legend} aria-hidden>
        <span>Froid</span>
        <span className={styles.scale} />
        <span>Chaud</span>
      </div>
    </div>
  )
}
