import { describe, expect, it } from 'vitest'
import { parseRss } from './news'

const FEED = `<?xml version="1.0"?>
<rss version="2.0"><channel><title>franceinfo</title>
  <item>
    <title>Le co&#xFB;t des catastrophes naturelles atteint un record</title>
    <description>&lt;p&gt;Résumé protégé par le droit voisin.&lt;/p&gt;</description>
    <pubDate>Wed, 09 Dec 2026 16:31:09 +0100</pubDate>
    <link>https://www.franceinfo.fr/environnement/article_1.html#xtor=RSS-3</link>
    <guid>https://www.franceinfo.fr/environnement/article_1.html</guid>
  </item>
  <item>
    <title>Suspicious link</title>
    <link>javascript:alert(1)</link>
  </item>
</channel></rss>`

describe('parseRss', () => {
  it('keeps the title, date and a clean link, never the summary', () => {
    const [headline] = parseRss(FEED)
    expect(headline).toEqual({
      id: 'https://www.franceinfo.fr/environnement/article_1.html',
      title: 'Le coût des catastrophes naturelles atteint un record',
      url: 'https://www.franceinfo.fr/environnement/article_1.html',
      publishedAt: new Date('2026-12-09T15:31:09.000Z'),
    })
  })

  it('drops links that are not https', () => {
    expect(parseRss(FEED)).toHaveLength(1)
  })

  it('reports an unreadable feed', () => {
    expect(() => parseRss('<rss><oops')).toThrow('Flux RSS illisible')
  })
})
