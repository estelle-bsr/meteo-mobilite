import { ArrowLeftRight, Factory, Leaf, PlugZap, Zap } from 'lucide-react'
import { lazy, Suspense } from 'react'
import { LoadingArea } from '../components/Feedback'
import { QueryFreshness } from '../components/Freshness'
import { Panel } from '../components/Panel'
import { QueryContent } from '../components/QueryContent'
import { useGrid } from '../hooks/queries'
import {
  formatGigawatts,
  formatParisTime,
  intensityLevel,
  SOURCE_INFO,
  summarizeGrid,
  type Advice,
  type GridSummary,
} from '../lib/energy'
import { cssVars } from '../lib/style'
import styles from './EnergyPage.module.css'

/** Carbon intensity chart, loaded on demand (chart library). */
const EnergyChart = lazy(() => import('../components/EnergyChart').then((module) => ({ default: module.EnergyChart })))

const PERCENT = 100
const SMALL_SHARE = 0.01

/** Advice for a company, depending on how the moment compares with the last 24 hours. */
const ADVICE: Record<Advice, { title: string; text: string }> = {
  good: {
    title: 'Bon moment pour consommer',
    text: 'Électricité parmi les moins carbonées des dernières 24 h : rechargez les véhicules électriques, lancez les impressions et les sauvegardes lourdes.',
  },
  neutral: {
    title: 'Moment dans la moyenne',
    text: 'Pas de signal particulier. Les usages décalables peuvent attendre un creux, souvent la nuit ou en début d’après-midi.',
  },
  avoid: {
    title: 'Moment plutôt carboné',
    text: 'Parmi les heures les plus carbonées des dernières 24 h : décalez si possible les recharges et usages énergivores.',
  },
}

/**
 * Consumption and exchanges with neighbouring countries.
 * @param props Grid summary.
 * @returns The two figures.
 */
function GridFigures({ summary }: { summary: GridSummary }) {
  const { current } = summary
  return (
    <dl className={styles.figures}>
      <div className={styles.figure}>
        <dt className={styles.figureName}>
          <Factory aria-hidden /> Consommation
        </dt>
        <dd className={styles.figureValue}>
          {formatGigawatts(current.consumptionMw)}
          {current.forecastMw !== null && (
            <span className={styles.forecast}> · prévu {formatGigawatts(current.forecastMw)}</span>
          )}
        </dd>
      </div>
      <div className={styles.figure}>
        <dt className={styles.figureName}>
          <ArrowLeftRight aria-hidden /> Échanges
        </dt>
        <dd className={styles.figureValue}>
          {current.exchangesMw < 0 ? 'Export' : 'Import'} de {formatGigawatts(current.exchangesMw)}
        </dd>
      </div>
    </dl>
  )
}

/**
 * Current carbon intensity, extremes of the day, advice and figures.
 * @param props Grid summary.
 * @returns The card.
 */
function CurrentIntensity({ summary }: { summary: GridSummary }) {
  const { current, lowest, highest, advice } = summary
  const level = intensityLevel(current.co2PerKwh)
  return (
    <section aria-label="Électricité maintenant" className={styles.now} data-level={level.level}>
      <div>
        <p className={styles.eyebrow}>
          <Zap aria-hidden /> Électricité en France · {formatParisTime(current.time)}
        </p>
        <p className={styles.intensity}>
          <span className={styles.intensityValue}>{current.co2PerKwh}</span>
          <span className={styles.intensityUnit}>g CO₂/kWh</span>
        </p>
        <p className={styles.level}>{level.label}</p>
        <p className={styles.extremes}>
          Sur 24 h : <strong>{lowest.co2PerKwh} g</strong> au plus bas ({formatParisTime(lowest.time)}),{' '}
          <strong>{highest.co2PerKwh} g</strong> au plus haut ({formatParisTime(highest.time)}).
        </p>
      </div>
      <div className={styles.advice} data-advice={advice}>
        <p className={styles.adviceTitle}>
          <PlugZap aria-hidden />
          {ADVICE[advice].title}
        </p>
        <p className={styles.adviceText}>{ADVICE[advice].text}</p>
      </div>
      <GridFigures summary={summary} />
    </section>
  )
}

/**
 * Share of each source in the current production.
 * @param props Grid summary.
 * @returns The panel.
 */
function ProductionMix({ summary }: { summary: GridSummary }) {
  return (
    <Panel title="D'où vient l'électricité en ce moment ?" icon={<Zap aria-hidden />} className={styles.mix}>
      <div className={styles.mixContent}>
        <p className={styles.lowCarbon}>
          <strong className={styles.lowCarbonShare}>{Math.round(summary.lowCarbonShare * PERCENT)} %</strong> de la
          production est bas carbone (nucléaire, renouvelables).
        </p>
        <div className={styles.bar} aria-hidden>
          {summary.mix.map(({ source, share }) => (
            <span key={source} className={styles.barPart} data-source={source} style={cssVars({ share })} />
          ))}
        </div>
        <ul className={styles.legend}>
          {summary.mix.map(({ source, mw, share }) => (
            <li key={source} className={styles.legendItem}>
              <span className={styles.swatch} data-source={source} aria-hidden />
              {SOURCE_INFO[source].label}
              <span className={styles.legendShare}>{share < SMALL_SHARE ? '< 1' : Math.round(share * PERCENT)} %</span>
              <span className={styles.visuallyHidden}>({formatGigawatts(mw)})</span>
            </li>
          ))}
        </ul>
        <p className={styles.caption}>
          Source : RTE, éCO2mix temps réel via ODRÉ (Licence Ouverte). Repères d'intensité indicatifs.
        </p>
      </div>
    </Panel>
  )
}

/**
 * Electricity page: carbon intensity of the French grid, 24-hour curve, production mix and advice.
 * @returns The page.
 */
export function EnergyPage() {
  const grid = useGrid()
  return (
    <QueryContent
      query={grid}
      loading={<LoadingArea label="Chargement des données électriques…" className={styles.loading} />}
    >
      {(points) => {
        const summary = summarizeGrid(points)
        if (!summary)
          return <Panel className={styles.loading}>Aucune donnée publiée par RTE sur les dernières 24 heures.</Panel>
        return (
          <div className={styles.page}>
            <CurrentIntensity summary={summary} />
            <Panel
              title="Intensité carbone sur 24 heures"
              icon={<Leaf aria-hidden />}
              action={<QueryFreshness query={grid} source="RTE éCO2mix" />}
              className={styles.chart}
            >
              <Suspense fallback={<LoadingArea label="Chargement du graphique…" className={styles.loading} />}>
                <EnergyChart points={points} median={summary.median} />
              </Suspense>
              <p className={styles.caption}>Pointillés : médiane des 24 dernières heures. Heures de Paris.</p>
            </Panel>
            <ProductionMix summary={summary} />
          </div>
        )
      }}
    </QueryContent>
  )
}
