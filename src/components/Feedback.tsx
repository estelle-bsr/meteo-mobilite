import { RefreshCw, TriangleAlert } from 'lucide-react'
import { getErrorMessage } from '../api/http'
import { cx } from '../lib/style'
import styles from './Feedback.module.css'

/**
 * Loading placeholder (skeleton) with a text for screen readers.
 * @param props Text read by screen readers and class giving the size.
 * @returns The placeholder.
 */
export function LoadingArea({ label, className }: { label: string; className?: string }) {
  return (
    <div role="status" aria-live="polite" className={cx(styles.loadingArea, className)}>
      <span className={styles.visuallyHidden}>{label}</span>
      <div className={styles.skeleton} />
    </div>
  )
}

/**
 * Inline skeleton block, sized by the caller.
 * @param props Class giving the size.
 * @returns The block.
 */
export function Skeleton({ className }: { className?: string }) {
  return <div className={cx(styles.skeleton, className)} />
}

/**
 * Error message with an optional retry button.
 * @param props Caught error, retry callback and compact variant for small blocks.
 * @returns The message.
 */
export function ErrorState({
  error,
  onRetry,
  compact = false,
}: {
  error: unknown
  onRetry?: () => void
  compact?: boolean
}) {
  return (
    <div role="alert" className={compact ? styles.errorCompact : styles.error}>
      <TriangleAlert className={styles.errorIcon} aria-hidden />
      <p className={styles.message}>{getErrorMessage(error)}</p>
      {onRetry && (
        <button type="button" onClick={onRetry} className={styles.retry}>
          <RefreshCw aria-hidden />
          Réessayer
        </button>
      )}
    </div>
  )
}
