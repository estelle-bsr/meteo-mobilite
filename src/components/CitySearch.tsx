import { useState } from 'react'
import { MIN_CITY_QUERY, useCitySearch } from '../hooks/queries'
import { SEARCH_DEBOUNCE_MS, useDebouncedValue } from '../hooks/useDebouncedValue'
import { countryFlag } from '../lib/format'
import type { City } from '../types'
import { Combobox } from './Combobox'
import styles from './SearchResult.module.css'

/**
 * One city in the suggestion list.
 * @param props City to show.
 * @returns The row content.
 */
function CityResult({ city }: { city: City }) {
  return (
    <span className={styles.result}>
      <span className={styles.flag} aria-hidden>
        {countryFlag(city.countryCode)}
      </span>
      <span className={styles.texts}>
        <span className={styles.name}>{city.name}</span>
        <span className={styles.context}>{[city.region, city.country].filter(Boolean).join(', ')}</span>
      </span>
    </span>
  )
}

/**
 * City search field.
 * @param props Field label, selection callback and autofocus.
 * @returns The combobox.
 */
export function CitySearch({
  label,
  onSelect,
  autoFocus,
}: {
  label: string
  onSelect: (city: City) => void
  autoFocus?: boolean
}) {
  const [input, setInput] = useState('')
  const query = useDebouncedValue(input.trim(), SEARCH_DEBOUNCE_MS)
  const search = useCitySearch(query)
  return (
    <Combobox
      label={label}
      placeholder="Ex. Nantes, Montréal, Tokyo…"
      value={input}
      onValueChange={setInput}
      query={query}
      minLength={MIN_CITY_QUERY}
      search={{
        results: search.data ?? [],
        isLoading: search.isPending,
        isFetching: search.isFetching,
        error: search.error,
      }}
      getKey={(city) => city.id}
      renderItem={(city) => <CityResult city={city} />}
      onSelect={(city) => {
        onSelect(city)
        setInput('')
      }}
      autoFocus={autoFocus}
    />
  )
}
