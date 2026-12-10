import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { CitySearch } from './CitySearch'

/**
 * Renders the city search with a fresh query client.
 * @returns The selection spy and the input.
 */
function renderSearch() {
  const onSelect = vi.fn()
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  render(
    <QueryClientProvider client={client}>
      <CitySearch label="Rechercher une ville" onSelect={onSelect} />
    </QueryClientProvider>,
  )
  return { onSelect, input: screen.getByRole('combobox', { name: 'Rechercher une ville' }) }
}

/**
 * Mocks the geocoding API.
 * @param body Response body.
 * @param status HTTP status.
 */
function mockGeocoding(body: unknown, status = 200) {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(JSON.stringify(body), { status })))
}

const LYON = {
  id: 2996944,
  name: 'Lyon',
  latitude: 45.76,
  longitude: 4.84,
  country: 'France',
  country_code: 'FR',
  admin1: 'Auvergne-Rhône-Alpes',
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('CitySearch', () => {
  it('shows suggestions and selects a city with the keyboard', async () => {
    mockGeocoding({ results: [LYON] })
    const user = userEvent.setup()
    const { onSelect, input } = renderSearch()
    await user.type(input, 'Lyo')
    expect(await screen.findByRole('option', { name: /Lyon/ })).toBeInTheDocument()
    await user.keyboard('{ArrowDown}{Enter}')
    expect(onSelect).toHaveBeenCalledWith(expect.objectContaining({ name: 'Lyon', countryCode: 'FR' }))
    expect(input).toHaveValue('')
  })

  it('says clearly when no city matches', async () => {
    mockGeocoding({}) // the API omits `results` when nothing matches
    const user = userEvent.setup()
    const { input } = renderSearch()
    await user.type(input, 'Xyzzy')
    expect(await screen.findByText(/Aucun résultat/)).toBeInTheDocument()
  })

  it('shows a message when the API fails', async () => {
    mockGeocoding({}, 500)
    const user = userEvent.setup()
    const { input } = renderSearch()
    await user.type(input, 'Paris')
    expect(await screen.findByRole('alert')).toHaveTextContent('erreur (500)')
  })

  it('does not search before two characters', async () => {
    mockGeocoding({ results: [LYON] })
    const user = userEvent.setup()
    const { input } = renderSearch()
    await user.type(input, 'L')
    await new Promise((resolve) => setTimeout(resolve, 400))
    expect(fetch).not.toHaveBeenCalled()
  })
})
