import { MapPin } from 'lucide-react'
import { useState } from 'react'
import type { Place } from '../api/addresses'
import { MIN_ADDRESS_QUERY, useAddressSearch } from '../hooks/queries'
import { SEARCH_DEBOUNCE_MS, useDebouncedValue } from '../hooks/useDebouncedValue'
import type { Point } from '../types'
import { Combobox } from './Combobox'
import styles from './SearchResult.module.css'

type Props = { label: string; near: Point; onSelect: (place: Place) => void; autoFocus?: boolean }

/**
 * One address in the suggestion list.
 * @param props Place to show.
 * @returns The row content.
 */
function PlaceResult({ place }: { place: Place }) {
  return (
    <span className={styles.result}>
      <MapPin className={styles.pin} aria-hidden />
      <span className={styles.texts}>
        <span className={styles.name}>{place.name}</span>
        <span className={styles.context}>{place.context}</span>
      </span>
    </span>
  )
}

/**
 * French address search field, nearby results first.
 * @param props Field label, point used to rank results, selection callback and autofocus.
 * @returns The combobox.
 */
export function AddressSearch({ label, near, onSelect, autoFocus }: Props) {
  const [input, setInput] = useState('')
  const query = useDebouncedValue(input.trim(), SEARCH_DEBOUNCE_MS)
  const search = useAddressSearch(query, near)
  return (
    <Combobox
      label={label}
      placeholder="Adresse, rue ou commune (France)"
      value={input}
      onValueChange={setInput}
      query={query}
      minLength={MIN_ADDRESS_QUERY}
      search={{
        results: search.data ?? [],
        isLoading: search.isPending,
        isFetching: search.isFetching,
        error: search.error,
      }}
      getKey={(place) => place.id}
      renderItem={(place) => <PlaceResult place={place} />}
      onSelect={(place) => {
        onSelect(place)
        setInput('')
      }}
      autoFocus={autoFocus}
    />
  )
}
