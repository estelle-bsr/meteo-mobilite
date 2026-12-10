import { useId, type ReactNode } from 'react'
import { cx } from '../lib/style'
import styles from './Panel.module.css'

type Props = { title?: string; icon?: ReactNode; action?: ReactNode; children: ReactNode; className?: string }

/**
 * Card frame shared by every section, with an optional title row.
 * @param props Title, title icon, element shown on the right of the title, content and extra class.
 * @returns The section.
 */
export function Panel({ title, icon, action, children, className }: Props) {
  const titleId = useId()
  return (
    <section aria-labelledby={title ? titleId : undefined} className={cx(styles.panel, className)}>
      {title && (
        <div className={styles.header}>
          <h2 id={titleId} className={styles.title}>
            {icon && <span className={styles.icon}>{icon}</span>}
            {title}
          </h2>
          {action}
        </div>
      )}
      {children}
    </section>
  )
}
