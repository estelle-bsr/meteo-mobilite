/*
 * Official franceinfo RSS feeds. Only the headline, time and link are used: press publishers'
 * neighbouring rights (French Intellectual Property Code, art. L218-2) cover article summaries.
 */
import { fetchText } from './http'

const FEED_URL = 'https://www.franceinfo.fr'

export const NEWS_CATEGORIES = [
  { id: 'titres', label: 'À la une' },
  { id: 'environnement', label: 'Environnement' },
  { id: 'economie', label: 'Économie' },
  { id: 'monde', label: 'Monde' },
  { id: 'sciences', label: 'Sciences' },
  { id: 'culture', label: 'Culture' },
  { id: 'sports', label: 'Sport' },
] as const

export type NewsCategory = (typeof NEWS_CATEGORIES)[number]['id']
export type Headline = { id: string; title: string; url: string; publishedAt: Date }

/**
 * Fetches the latest headlines of a category.
 * @param category Feed identifier (franceinfo URL slug).
 * @param signal Cancellation signal.
 * @returns Headlines in feed order.
 */
export async function fetchHeadlines(category: NewsCategory, signal?: AbortSignal): Promise<Headline[]> {
  return parseRss(await fetchText(`${FEED_URL}/${category}.rss`, signal))
}

/**
 * Reads an RSS 2.0 feed. Only `textContent` is used (never `innerHTML`), so feed content
 * cannot run in the page; only https links are kept.
 * @param xml Raw feed.
 * @returns Headlines.
 * @throws Error when the feed cannot be parsed.
 */
export function parseRss(xml: string): Headline[] {
  const doc = new DOMParser().parseFromString(xml, 'application/xml')
  if (doc.querySelector('parsererror')) throw new Error('Flux RSS illisible')
  return Array.from(doc.querySelectorAll('item'))
    .map((item) => {
      /**
       * Text content of a child element of the item.
       * @param tag Element name.
       * @returns Trimmed text, or an empty string.
       */
      const text = (tag: string) => item.querySelector(tag)?.textContent?.trim() ?? ''
      const url = text('link').split('#')[0] // drops the "#xtor=" tracking fragment
      return { id: text('guid') || url, title: text('title'), url, publishedAt: new Date(text('pubDate')) }
    })
    .filter((headline) => headline.title && headline.url.startsWith('https://'))
}
