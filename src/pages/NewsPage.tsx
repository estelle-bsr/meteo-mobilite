import { Clock, ExternalLink, Newspaper } from 'lucide-react'
import { useEffect, useState } from 'react'
import { NEWS_CATEGORIES, type Headline, type NewsCategory } from '../api/news'
import { ErrorState, LoadingArea } from '../components/Feedback'
import { QueryFreshness } from '../components/Freshness'
import { Panel } from '../components/Panel'
import { QrCode } from '../components/QrCode'
import { useHeadlines } from '../hooks/queries'
import { useClock } from '../hooks/useClock'
import { formatRelative } from '../lib/format'
import { MINUTE_MS, SECOND_MS } from '../lib/time'
import styles from './NewsPage.module.css'

/** On a display screen, the featured headline changes every 7 seconds. */
const FEATURE_INTERVAL_MS = 7 * SECOND_MS
const MAX_HEADLINES = 8

/**
 * Cycles through the headlines until the viewer picks one.
 * @param count Number of headlines.
 * @returns Featured index, and functions to pick one or restart the cycle.
 */
function useFeaturedHeadline(count: number) {
  const [index, setIndex] = useState(0)
  const [autoCycle, setAutoCycle] = useState(true)
  useEffect(() => {
    if (!autoCycle || count < 2) return
    const timer = setInterval(() => setIndex((current) => (current + 1) % count), FEATURE_INTERVAL_MS)
    return () => clearInterval(timer)
  }, [autoCycle, count])

  /**
   * Features a headline chosen by the viewer and stops the cycle.
   * @param next Index of the chosen headline.
   */
  function pick(next: number) {
    setIndex(next)
    setAutoCycle(false)
  }

  /**
   * Goes back to the first headline and restarts the cycle.
   */
  function restart() {
    setIndex(0)
    setAutoCycle(true)
  }

  return { index: Math.min(index, Math.max(0, count - 1)), pick, restart }
}

/**
 * Category tabs.
 * @param props Current category and change callback.
 * @returns The tab list.
 */
function CategoryTabs({ value, onChange }: { value: NewsCategory; onChange: (category: NewsCategory) => void }) {
  return (
    <div role="tablist" aria-label="Rubriques" className={styles.tabs}>
      {NEWS_CATEGORIES.map((item) => (
        <button
          key={item.id}
          type="button"
          role="tab"
          aria-selected={value === item.id}
          onClick={() => onChange(item.id)}
          className={styles.tab}
        >
          {item.label}
        </button>
      ))}
    </div>
  )
}

/**
 * Featured headline, with a QR code to read the article on a phone.
 * @param props Headline and current time.
 * @returns The card.
 */
function FeaturedHeadline({ headline, now }: { headline: Headline; now: Date }) {
  return (
    <article key={headline.id} className={styles.featured}>
      <div>
        <p className={styles.meta}>
          <Clock aria-hidden /> {formatRelative(headline.publishedAt, now)} · franceinfo
        </p>
        <h1 className={styles.headline}>{headline.title}</h1>
      </div>
      <div className={styles.readMore}>
        <QrCode value={headline.url} label="QR code vers l'article" className={styles.qr} />
        <div className={styles.readText}>
          <p>Scannez pour lire l'article sur votre téléphone.</p>
          <a href={headline.url} target="_blank" rel="noopener noreferrer" className={styles.link}>
            Lire sur franceinfo.fr <ExternalLink aria-hidden />
            <span className={styles.visuallyHidden}>(nouvel onglet)</span>
          </a>
        </div>
      </div>
    </article>
  )
}

/**
 * One headline of the list.
 * @param props Headline, whether it is featured, current time and selection callback.
 * @returns The list item.
 */
function HeadlineItem({
  headline,
  active,
  now,
  onPick,
}: {
  headline: Headline
  active: boolean
  now: Date
  onPick: () => void
}) {
  return (
    <li>
      <button
        type="button"
        onClick={onPick}
        aria-current={active ? 'true' : undefined}
        className={styles.headlineButton}
      >
        <span className={styles.age}>{formatRelative(headline.publishedAt, now).replace('il y a ', '')}</span>
        <span className={styles.title}>{headline.title}</span>
      </button>
    </li>
  )
}

type ListProps = {
  headlines: Headline[]
  featured: number
  now: Date
  onPick: (index: number) => void
  query: ReturnType<typeof useHeadlines>
}

/**
 * List of the latest headlines.
 * @param props Headlines, featured index, current time, selection callback and the query (freshness).
 * @returns The panel.
 */
function HeadlineList({ headlines, featured, now, onPick, query }: ListProps) {
  return (
    <Panel
      title="Les derniers titres"
      icon={<Newspaper aria-hidden />}
      action={<QueryFreshness query={query} />}
      className={styles.list}
    >
      <ol className={styles.headlines}>
        {headlines.map((headline, index) => (
          <HeadlineItem
            key={headline.id}
            headline={headline}
            active={index === featured}
            now={now}
            onPick={() => onPick(index)}
          />
        ))}
      </ol>
      <p className={styles.copyright}>
        Titres © franceinfo / France Télévisions, issus du flux RSS public. Les articles restent la propriété de leurs
        auteurs.
      </p>
    </Panel>
  )
}

type ContentProps = {
  query: ReturnType<typeof useHeadlines>
  headlines: Headline[]
  featured: ReturnType<typeof useFeaturedHeadline>
  now: Date
}

/**
 * Body of the page: loading, error, empty category or headlines.
 * @param props Query, headlines kept, featured headline state and current time.
 * @returns The body.
 */
function NewsContent({ query, headlines, featured, now }: ContentProps) {
  if (!query.data && query.isError) {
    return (
      <Panel className={styles.loading}>
        <ErrorState error={query.error} onRetry={() => query.refetch()} />
      </Panel>
    )
  }
  if (!query.data) return <LoadingArea label="Chargement des actualités…" className={styles.loading} />
  if (headlines.length === 0) {
    return (
      <Panel className={styles.loading}>
        <p className={styles.empty}>Aucun article dans cette rubrique pour le moment.</p>
      </Panel>
    )
  }
  return (
    <div className={styles.body}>
      <FeaturedHeadline headline={headlines[featured.index]} now={now} />
      <HeadlineList headlines={headlines} featured={featured.index} now={now} onPick={featured.pick} query={query} />
    </div>
  )
}

/**
 * News page: franceinfo headlines by category; the featured one changes on its own.
 * @returns The page.
 */
export function NewsPage() {
  const [category, setCategory] = useState<NewsCategory>('titres')
  const query = useHeadlines(category)
  const now = useClock(MINUTE_MS)
  const headlines = (query.data ?? []).slice(0, MAX_HEADLINES)
  const featured = useFeaturedHeadline(headlines.length)

  /**
   * Shows another category, starting again from its first headline.
   * @param next Chosen category.
   */
  function changeCategory(next: NewsCategory) {
    setCategory(next)
    featured.restart()
  }

  return (
    <div className={styles.page}>
      <CategoryTabs value={category} onChange={changeCategory} />
      <NewsContent query={query} headlines={headlines} featured={featured} now={now} />
    </div>
  )
}
