import { NextRequest, NextResponse } from 'next/server'
import { createServerClient, type Source } from '@/lib/supabase'
import { fetchFirstRssItem } from '@/lib/rss'

export const maxDuration = 60 // seconds — allow time for multiple RSS fetches

export async function GET(req: NextRequest) {
  // ── Security: verify cron secret ──
  const authHeader = req.headers.get('authorization')
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const supabase = createServerClient()
  const today = new Date().toISOString().split('T')[0] // YYYY-MM-DD

  // ── 1. Fetch all active sources ──
  const { data: sources, error: srcErr } = await supabase
    .from('sources')
    .select('*')
    .eq('active', true)

  if (srcErr || !sources) {
    console.error('[cron] Failed to fetch sources:', srcErr)
    return NextResponse.json({ error: 'Failed to fetch sources' }, { status: 500 })
  }

  const results: { source: string; status: string; title?: string }[] = []

  for (const source of sources as Source[]) {
    // ── 2. Check if we already have an article from this source today ──
    const { count } = await supabase
      .from('articles')
      .select('id', { count: 'exact', head: true })
      .eq('source_id', source.id)
      .gte('pulled_at', `${today}T00:00:00`)
      .lte('pulled_at', `${today}T23:59:59`)

    if ((count ?? 0) > 0) {
      results.push({ source: source.name, status: 'skipped — already pulled today' })
      continue
    }

    // ── 3. Fetch RSS feed ──
    const item = await fetchFirstRssItem(source.rss_url)
    if (!item) {
      results.push({ source: source.name, status: 'error — feed unreachable or empty' })
      continue
    }

    // ── 4. Dedup: check if article_url already exists ──
    const { count: dupCount } = await supabase
      .from('articles')
      .select('id', { count: 'exact', head: true })
      .eq('article_url', item.link)

    if ((dupCount ?? 0) > 0) {
      results.push({ source: source.name, status: 'skipped — article already in db', title: item.title })
      continue
    }

    // ── 5. Insert new article ──
    const { error: insertErr } = await supabase.from('articles').insert({
      title: item.title,
      description: item.description || null,
      thumbnail_url: item.thumbnailUrl,
      article_url: item.link,
      source_id: source.id,
      tag: source.default_tag || null,
      published_at: item.pubDate ? new Date(item.pubDate).toISOString() : null,
      pulled_at: new Date().toISOString(),
    })

    if (insertErr) {
      console.error(`[cron] Failed to insert article from ${source.name}:`, insertErr)
      results.push({ source: source.name, status: 'error — insert failed', title: item.title })
    } else {
      results.push({ source: source.name, status: 'inserted', title: item.title })
    }
  }

  console.log('[cron] fetch-rss complete:', results)
  return NextResponse.json({ date: today, results })
}
