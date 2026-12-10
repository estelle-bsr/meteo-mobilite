import { RefreshCw, TriangleAlert } from 'lucide-react'
import { useClock } from '../hooks/useClock'
import { formatAge } from '../lib/format'
import { cx } from '../lib/style'
import { SECOND_MS } from '../lib/time'
import styles from './Freshness.module.css'

const AGE_REFRESH_MS = 30 * SECOND_MS

type Props = { updatedAt: number; failed?: boolean; fetching?: boolean; source?: string }

/**
 * Tells how old the displayed data is, or warns that the last refresh failed.
 * @param props Reception time (ms), refresh failure, refresh in progress, source name.
 * @returns The label, or nothing before the first data.
 */
export function Freshness({ updatedAt, failed = false, fetching = false, source }: Props) {
  const now = useClock(AGE_REFRESH_MS)
  if (!updatedAt) return null
  const age = formatAge(now.getTime() - updatedAt)
  const time = new Date(updatedAt).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
  return (
    <span
      title={failed ? `Dernière mise à jour impossible. Données reçues à ${time}.` : `Données reçues à ${time}`}
      className={cx(styles.freshness, failed && styles.failed)}
    >
      {fetching ? <RefreshCw className={styles.spinning} aria-hidden /> : failed && <TriangleAlert aria-hidden />}
      <span className={styles.text}>
        {source && `${source} · `}
        {failed ? `Non actualisé · ${age}` : `Mis à jour ${age}`}
      </span>
    </span>
  )
}

/**
 * Freshness label for a TanStack Query result.
 * @param props Query state and source name.
 * @returns The label.
 */
export function QueryFreshness({
  query,
  source,
}: {
  query: { dataUpdatedAt: number; isError: boolean; isFetching: boolean }
  source?: string
}) {
  return (
    <Freshness updatedAt={query.dataUpdatedAt} failed={query.isError} fetching={query.isFetching} source={source} />
  )
}
