import Parser from 'rss-parser'

const parser = new Parser({
  customFields: {
    item: [
      ['media:thumbnail', 'mediaThumbnail', { keepArray: false }],
      ['media:content', 'mediaContent', { keepArray: false }],
      ['enclosure', 'enclosure'],
    ],
  },
})

export type RssItem = {
  title: string
  link: string
  description: string
  pubDate: string | undefined
  thumbnailUrl: string | null
}

/**
 * Fetch and parse an RSS feed URL.
 * Returns the first item only (1 article per source per day rule).
 * Returns null if the feed is unreachable or malformed.
 */
export async function fetchFirstRssItem(rssUrl: string): Promise<RssItem | null> {
  try {
    const feed = await parser.parseURL(rssUrl)
    const item = feed.items?.[0]
    if (!item) return null

    return {
      title: item.title ?? 'Untitled',
      link: item.link ?? '',
      description: truncate(stripHtml(item.contentSnippet ?? item.content ?? item.summary ?? ''), 250),
      pubDate: item.pubDate ?? item.isoDate,
      thumbnailUrl: extractThumbnail(item),
    }
  } catch (err) {
    console.error(`[rss] Failed to fetch ${rssUrl}:`, err)
    return null
  }
}

/** Pull thumbnail URL from various RSS image fields */
function extractThumbnail(item: any): string | null {
  // media:thumbnail
  if (item.mediaThumbnail?.['$']?.url) return item.mediaThumbnail['$'].url
  if (item.mediaThumbnail?.url) return item.mediaThumbnail.url
  // media:content
  if (item.mediaContent?.['$']?.url) return item.mediaContent['$'].url
  // enclosure
  if (item.enclosure?.url) return item.enclosure.url
  // og:image embedded in content (basic regex)
  const match = (item.content ?? '').match(/src="(https?:\/\/[^"]+\.(jpg|jpeg|png|webp)[^"]*)"/i)
  if (match) return match[1]
  return null
}

/** Strip HTML tags from a string */
function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').trim()
}

/** Truncate to maxLen chars, ending at a word boundary */
function truncate(str: string, maxLen: number): string {
  if (str.length <= maxLen) return str
  return str.slice(0, maxLen).replace(/\s\S*$/, '') + '…'
}
