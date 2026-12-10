import type { UseQueryResult } from '@tanstack/react-query'
import type { ReactNode } from 'react'
import { ErrorState } from './Feedback'

type Props<T> = {
  query: UseQueryResult<T>
  loading: ReactNode
  compact?: boolean
  renderError?: (error: unknown, retry: () => void) => ReactNode
  children: (data: T) => ReactNode
}

/**
 * Shows the right state of a query. Data wins, even if old: on a display screen, 20-minute-old
 * data is better than an error (Freshness tells its age). Then the error, then loading.
 * @param props Query, loading placeholder, compact error variant, custom error and data renderer.
 * @returns The content for the current state.
 */
export function QueryContent<T>({ query, loading, compact, renderError, children }: Props<T>) {
  if (query.data !== undefined) return <>{children(query.data)}</>
  if (!query.isError) return <>{loading}</>
  /**
   * Runs the request again.
   */
  function retry() {
    void query.refetch()
  }
  return (
    <>
      {renderError ? (
        renderError(query.error, retry)
      ) : (
        <ErrorState error={query.error} onRetry={retry} compact={compact} />
      )}
    </>
  )
}
