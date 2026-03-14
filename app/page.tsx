import { createServerClient, type ArticleWithSource } from '@/lib/supabase'
import DateStrip from '@/components/DateStrip'
import SourceFilterBar from '@/components/SourceFilterBar'
import TagFilterPanel from '@/components/TagFilterPanel'
import ArticleGrid from '@/components/ArticleGrid'

interface PageProps {
  searchParams: { date?: string }
}

function todayStr() {
  return new Date().toISOString().split('T')[0]
}

function last7Days() {
  const days: string[] = []
  const d = new Date()
  while (days.length < 7) {
    days.unshift(d.toISOString().split('T')[0])
    d.setDate(d.getDate() - 1)
  }
  return days
}

function formatDateLabel(dateStr: string) {
  const d = new Date(dateStr + 'T12:00:00')
  return d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })
}

export default async function DigestPage({ searchParams }: PageProps) {
  const supabase = createServerClient()
  const selectedDate = searchParams.date ?? todayStr()

  const { data: articles, error } = await supabase
    .from('articles')
    .select('*, sources(name, badge_colour)')
    .gte('pulled_at', `${selectedDate}T00:00:00`)
    .lte('pulled_at', `${selectedDate}T23:59:59`)
    .order('pulled_at', { ascending: false })

  if (error) console.error('[page] Supabase error:', error)

  const typedArticles = (articles ?? []) as ArticleWithSource[]

  const days = last7Days()
  const { data: countRows } = await supabase
    .from('articles')
    .select('pulled_at')
    .gte('pulled_at', `${days[0]}T00:00:00`)
    .lte('pulled_at', `${days[days.length - 1]}T23:59:59`)

  const countByDay: Record<string, number> = {}
  days.forEach((d) => (countByDay[d] = 0))
  ;(countRows ?? []).forEach((row: { pulled_at: string }) => {
    const d = row.pulled_at.split('T')[0]
    if (d in countByDay) countByDay[d]++
  })

  const dayData = days.map((d) => ({ date: d, count: countByDay[d] }))

  const sources = Array.from(
    new Map(
      typedArticles.map((a) => [
        a.source_id,
        { id: a.source_id, name: a.sources.name, badge_colour: a.sources.badge_colour },
      ])
    ).values()
  )

  const today = todayStr()
  const selectedLabel = selectedDate === today
    ? `Today · ${formatDateLabel(selectedDate)}`
    : formatDateLabel(selectedDate)

  return (
    <>
      <nav className="site-nav">
        <div className="site-name">
          ARCH <span className="dot">·</span> DAILY DIGEST
        </div>
        <TagFilterPanel />
      </nav>

      <SourceFilterBar sources={sources} />

      <DateStrip days={dayData} selectedDate={selectedDate} today={today} />

      <div className="toolbar">
        <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.78rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
          {selectedLabel}
        </span>
        <span className="toolbar-right">{typedArticles.length} article{typedArticles.length !== 1 ? 's' : ''}</span>
      </div>

      <main className="page">
        {typedArticles.length === 0 ? (
          <div className="empty-state">
            <h2 style={{ fontSize: '1.1rem', fontWeight: 700 }}>No articles for this day</h2>
            <p>The daily pull runs Mon–Fri at 7 AM. Check back then, or browse a different day above.</p>
          </div>
        ) : (
          <div className="day-section">
            <div className="day-header">
              <h2>{selectedLabel}</h2>
              <span className="day-meta">
                {typedArticles.length} article{typedArticles.length !== 1 ? 's' : ''} · {sources.length} source{sources.length !== 1 ? 's' : ''}
              </span>
            </div>
            <ArticleGrid articles={typedArticles} today={today} />
          </div>
        )}
      </main>
    </>
  )
}
