import { LoaderCircle, MapPinOff, Search, X } from 'lucide-react'
import { useId, useState, type KeyboardEvent, type ReactNode } from 'react'
import { getErrorMessage } from '../api/http'
import { cx } from '../lib/style'
import styles from './Combobox.module.css'

type ComboboxSearch<T> = { results: T[]; isLoading: boolean; isFetching: boolean; error: unknown }

type Props<T> = {
  label: string
  placeholder: string
  value: string
  onValueChange: (value: string) => void
  query: string
  minLength: number
  search: ComboboxSearch<T>
  getKey: (item: T) => string | number
  renderItem: (item: T) => ReactNode
  onSelect: (item: T) => void
  autoFocus?: boolean
}

/**
 * Computes the next highlighted suggestion for an arrow key.
 * @param key Pressed key.
 * @param index Current highlighted index (−1 for none).
 * @param count Number of suggestions.
 * @returns The new index, or null if the key does not move the highlight.
 */
function moveHighlight(key: string, index: number, count: number): number | null {
  if (count === 0 || (key !== 'ArrowDown' && key !== 'ArrowUp')) return null
  return key === 'ArrowDown' ? (index + 1) % count : (index - 1 + count) % count
}

/**
 * Keyboard and open/closed state of a combobox.
 * @param results Current suggestions.
 * @param onSelect Called with the chosen suggestion.
 * @param onValueChange Called with the new text of the field.
 * @returns Open state, highlighted index, selection, text change and key handlers.
 */
function useComboboxState<T>(results: T[], onSelect: (item: T) => void, onValueChange: (value: string) => void) {
  const [isOpen, setIsOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)

  /**
   * Chooses a suggestion and closes the list.
   * @param item Chosen suggestion.
   */
  function select(item: T) {
    onSelect(item)
    setIsOpen(false)
    setActiveIndex(-1)
  }

  /**
   * Handles arrows, Enter and Escape.
   * @param event Keyboard event of the input.
   */
  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    const next = moveHighlight(event.key, activeIndex, results.length)
    const item = results[activeIndex] ?? results[0]
    if (next !== null) {
      event.preventDefault()
      setIsOpen(true)
      setActiveIndex(next)
    } else if (event.key === 'Enter' && isOpen && item) {
      event.preventDefault()
      select(item)
    } else if (event.key === 'Escape' && isOpen) {
      event.stopPropagation() // closes the list without closing the parent dialog
      setIsOpen(false)
    }
  }

  /**
   * Updates the text, opens the list and clears the highlight.
   * @param value New text of the field.
   */
  function onTextChange(value: string) {
    onValueChange(value)
    setIsOpen(true)
    setActiveIndex(-1)
  }

  return { isOpen, setIsOpen, activeIndex, setActiveIndex, select, onKeyDown, onTextChange }
}

/**
 * Status line of the suggestion list: error, loading or no result.
 * @param props Search state and searched text.
 * @returns The status line, or nothing when results are shown.
 */
function SuggestionStatus<T>({ search, query }: { search: ComboboxSearch<T>; query: string }) {
  if (search.error) {
    return (
      <p role="alert" className={styles.statusError}>
        {getErrorMessage(search.error)}
      </p>
    )
  }
  if (search.isLoading) {
    return (
      <p role="status" className={styles.status}>
        <LoaderCircle className={styles.spinning} aria-hidden /> Recherche en cours…
      </p>
    )
  }
  if (search.results.length > 0) return null
  return (
    <p role="status" className={styles.status}>
      <MapPinOff aria-hidden />
      <span>
        Aucun résultat pour « <strong>{query}</strong> ».
        <span className={styles.hint}>Vérifiez l'orthographe ou essayez un lieu plus connu à proximité.</span>
      </span>
    </p>
  )
}

type ListProps<T> = Pick<Props<T>, 'label' | 'query' | 'search' | 'getKey' | 'renderItem'> & {
  listboxId: string
  state: ReturnType<typeof useComboboxState<T>>
}

/**
 * Suggestion list, with its status line.
 * @param props Search state, rendering functions, list id and combobox state.
 * @returns The floating panel.
 */
function SuggestionList<T>({ label, query, search, getKey, renderItem, listboxId, state }: ListProps<T>) {
  return (
    <div className={styles.panel}>
      <SuggestionStatus search={search} query={query} />
      <ul id={listboxId} role="listbox" aria-label={label}>
        {!search.error &&
          search.results.map((item, index) => (
            <li
              key={getKey(item)}
              id={`${listboxId}-${index}`}
              role="option"
              aria-selected={index === state.activeIndex}
              className={styles.option}
              onMouseDown={(event) => event.preventDefault()} // keeps the focus in the field
              onClick={() => state.select(item)}
              onMouseEnter={() => state.setActiveIndex(index)}
            >
              {renderItem(item)}
            </li>
          ))}
      </ul>
    </div>
  )
}

type FieldProps<T> = Pick<Props<T>, 'placeholder' | 'value' | 'onValueChange' | 'search' | 'autoFocus'> & {
  listboxId: string
  expanded: boolean
  activeId?: string
  state: ReturnType<typeof useComboboxState<T>>
}

/**
 * Text input and its icons (search, loading, clear).
 * @param props Field texts, search state, accessibility ids and combobox state.
 * @returns The field.
 */
function ComboboxField<T>({
  placeholder,
  value,
  onValueChange,
  search,
  autoFocus,
  listboxId,
  expanded,
  activeId,
  state,
}: FieldProps<T>) {
  return (
    <div className={styles.field}>
      <Search className={styles.searchIcon} aria-hidden />
      <input
        id={`${listboxId}-input`}
        type="text"
        role="combobox"
        aria-expanded={expanded}
        aria-controls={listboxId}
        aria-autocomplete="list"
        aria-activedescendant={activeId}
        autoComplete="off"
        autoFocus={autoFocus}
        placeholder={placeholder}
        value={value}
        onChange={(event) => state.onTextChange(event.target.value)}
        onFocus={() => state.setIsOpen(true)}
        onBlur={() => state.setIsOpen(false)}
        onKeyDown={state.onKeyDown}
        className={styles.input}
      />
      {search.isFetching && <LoaderCircle className={cx(styles.loader, styles.spinning)} aria-hidden />}
      <ClearButton visible={Boolean(value)} onClear={() => onValueChange('')} />
    </div>
  )
}

/**
 * Accessible search field with suggestions (ARIA combobox pattern). Used for cities and addresses.
 * @param props Label, text, debounced query, search state, item rendering and selection callback.
 * @returns The field and its suggestion list.
 */
export function Combobox<T>(props: Props<T>) {
  const state = useComboboxState(props.search.results, props.onSelect, props.onValueChange)
  const listboxId = useId()
  const showPanel = state.isOpen && props.query.length >= props.minLength
  const activeId = showPanel && state.activeIndex >= 0 ? `${listboxId}-${state.activeIndex}` : undefined
  return (
    <div className={styles.root}>
      <label htmlFor={`${listboxId}-input`} className={styles.label}>
        {props.label}
      </label>
      <ComboboxField {...props} listboxId={listboxId} expanded={showPanel} activeId={activeId} state={state} />
      {showPanel && <SuggestionList {...props} listboxId={listboxId} state={state} />}
    </div>
  )
}

/**
 * Button that empties the field, without taking the focus away from it.
 * @param props Whether the button is shown, and the clearing callback.
 * @returns The button, or nothing.
 */
function ClearButton({ visible, onClear }: { visible: boolean; onClear: () => void }) {
  if (!visible) return null
  return (
    <button
      type="button"
      onMouseDown={(event) => event.preventDefault()}
      onClick={onClear}
      aria-label="Effacer la recherche"
      className={styles.clear}
    >
      <X aria-hidden />
    </button>
  )
}
