/*
 * Single entry point for every HTTP call: applies the demo-mode simulations, aborts after a
 * timeout and turns technical failures into ApiError objects with a message for the viewer.
 */
import { getDemoSettings, SLOW_DELAY_MS } from '../demo/demoStore'
import { SECOND_MS } from '../lib/time'

const TIMEOUT_MS = 10 * SECOND_MS
const MAX_RETRIES = 2
const HTTP_SERVER_ERROR = 500
const HTTP_SERVICE_UNAVAILABLE = 503

type ApiErrorKind = 'network' | 'timeout' | 'http'

/** Error with a message that can be shown to the viewer. */
export class ApiError extends Error {
  readonly kind: ApiErrorKind
  readonly status?: number
  readonly simulated: boolean

  /**
   * @param message Message for the viewer, in French.
   * @param kind Network failure, timeout or HTTP error.
   * @param options HTTP status, and whether the error comes from the demo mode.
   */
  constructor(message: string, kind: ApiErrorKind, options: { status?: number; simulated?: boolean } = {}) {
    super(message)
    this.name = 'ApiError'
    this.kind = kind
    this.status = options.status
    this.simulated = options.simulated ?? false
  }
}

/**
 * Waits, unless the request is cancelled meanwhile.
 * @param ms Delay in milliseconds.
 * @param signal Cancellation signal.
 * @returns A promise resolved after the delay.
 */
function wait(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(resolve, ms)
    signal?.addEventListener('abort', () => (clearTimeout(timer), reject(signal.reason)), { once: true })
  })
}

/**
 * Applies the demo-mode simulations before a request.
 * @param signal Cancellation signal.
 * @throws ApiError when an offline or server error is simulated.
 */
async function simulateDemo(signal?: AbortSignal): Promise<void> {
  const demo = getDemoSettings()
  if (demo.slow) await wait(SLOW_DELAY_MS, signal)
  if (demo.offline) throw new ApiError('Pas de connexion internet.', 'network', { simulated: true })
  if (demo.serverError) {
    throw new ApiError('Le service ne répond pas (erreur 503).', 'http', {
      status: HTTP_SERVICE_UNAVAILABLE,
      simulated: true,
    })
  }
}

/**
 * Sends a GET request with a timeout and readable errors.
 * @param url Address to call.
 * @param signal Cancellation signal provided by TanStack Query.
 * @returns The successful response.
 * @throws ApiError on network failure, timeout or HTTP error.
 */
async function request(url: string, signal?: AbortSignal): Promise<Response> {
  await simulateDemo(signal)
  const timeoutSignal = AbortSignal.timeout(TIMEOUT_MS)
  let response: Response
  try {
    response = await fetch(url, { signal: signal ? AbortSignal.any([signal, timeoutSignal]) : timeoutSignal })
  } catch (error) {
    if (signal?.aborted) throw error
    if (timeoutSignal.aborted) throw new ApiError('Le service met trop de temps à répondre.', 'timeout')
    throw new ApiError('Impossible de joindre le service. Vérifiez votre connexion.', 'network')
  }
  if (!response.ok) {
    throw new ApiError(`Le service a répondu avec une erreur (${response.status}).`, 'http', {
      status: response.status,
    })
  }
  return response
}

/**
 * Fetches and parses a JSON resource.
 * @param url Address to call.
 * @param signal Cancellation signal.
 * @returns The parsed body.
 */
export async function fetchJson<T>(url: string, signal?: AbortSignal): Promise<T> {
  const response = await request(url, signal)
  return (await response.json()) as T
}

/**
 * Fetches a text resource (for example an RSS feed).
 * @param url Address to call.
 * @param signal Cancellation signal.
 * @returns The raw body.
 */
export async function fetchText(url: string, signal?: AbortSignal): Promise<string> {
  const response = await request(url, signal)
  return response.text()
}

/**
 * Retry rule used by TanStack Query: never for simulated or client errors, twice otherwise.
 * @param failureCount Number of failures so far.
 * @param error Last error.
 * @returns True to try again.
 */
export function shouldRetry(failureCount: number, error: Error): boolean {
  if (
    error instanceof ApiError &&
    (error.simulated || (error.status !== undefined && error.status < HTTP_SERVER_ERROR))
  ) {
    return false
  }
  return failureCount < MAX_RETRIES
}

/**
 * Gives a message for any error.
 * @param error Caught error.
 * @returns Its viewer message, or a generic one.
 */
export function getErrorMessage(error: unknown): string {
  return error instanceof ApiError ? error.message : 'Une erreur inattendue est survenue.'
}
