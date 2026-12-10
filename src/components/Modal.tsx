import { X } from 'lucide-react'
import { useEffect, useId, type ReactNode } from 'react'
import { cx } from '../lib/style'
import styles from './Modal.module.css'

type Props = { title: string; onClose: () => void; children: ReactNode; wide?: boolean }

/**
 * Modal dialog, closed with Escape, the close button or a click outside.
 * @param props Title, close callback, content and wide variant.
 * @returns The dialog and its backdrop.
 */
export function Modal({ title, onClose, children, wide = false }: Props) {
  const titleId = useId()

  useEffect(() => {
    /**
     * Closes the dialog on Escape.
     * @param event Keyboard event.
     * @returns Nothing useful (short-circuit call).
     */
    const onKeyDown = (event: KeyboardEvent) => event.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  return (
    <div className={styles.backdrop} onClick={(event) => event.target === event.currentTarget && onClose()}>
      <div role="dialog" aria-modal="true" aria-labelledby={titleId} className={cx(styles.dialog, wide && styles.wide)}>
        <div className={styles.header}>
          <h2 id={titleId} className={styles.title}>
            {title}
          </h2>
          <button type="button" onClick={onClose} aria-label="Fermer" className={styles.close}>
            <X aria-hidden />
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}
