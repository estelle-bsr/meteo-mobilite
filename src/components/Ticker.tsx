import { Megaphone } from 'lucide-react'
import { useEffect, useState } from 'react'
import { SECOND_MS } from '../lib/time'
import styles from './Ticker.module.css'

const MESSAGE_DURATION_MS = 8 * SECOND_MS

/**
 * Company announcements, one message at a time.
 * @param props Messages from the configuration.
 * @returns The ticker, or nothing without messages.
 */
export function Ticker({ messages }: { messages: string[] }) {
  const [index, setIndex] = useState(0)

  useEffect(() => {
    if (messages.length < 2) return
    const timer = setInterval(() => setIndex((current) => (current + 1) % messages.length), MESSAGE_DURATION_MS)
    return () => clearInterval(timer)
  }, [messages.length])

  if (messages.length === 0) return null
  const message = messages[index % messages.length]
  return (
    // Decorative rotation: screen readers are not interrupted every 8 seconds.
    <p aria-live="off" className={styles.ticker}>
      <Megaphone className={styles.icon} aria-hidden />
      <span key={message} className={styles.message}>
        {message}
      </span>
    </p>
  )
}
