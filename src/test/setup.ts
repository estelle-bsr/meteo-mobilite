import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'

// Unmounts the components rendered by each test.
afterEach(() => {
  cleanup()
})
