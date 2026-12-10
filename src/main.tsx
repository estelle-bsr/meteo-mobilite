import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { shouldRetry } from './api/http'
import App from './App.tsx'
import { watchKioskLayout } from './lib/layout'
import { MINUTE_MS } from './lib/time'
import './styles/index.css'

/** Data stays "fresh" for 5 minutes, and in cache 30 minutes after its last display. */
const STALE_TIME_MS = 5 * MINUTE_MS
const CACHE_TIME_MS = 30 * MINUTE_MS

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: STALE_TIME_MS,
      gcTime: CACHE_TIME_MS,
      retry: shouldRetry,
      refetchOnWindowFocus: false,
      // Even offline, the request is attempted: failing shows a clear message instead of an endless
      // loading state, and data reloads when the network comes back.
      networkMode: 'always',
    },
  },
})

watchKioskLayout()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>
  </StrictMode>,
)
