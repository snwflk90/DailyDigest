'use client'

import { useState, useMemo } from 'react'
import type { ArticleWithSource } from '@/lib/supabase'
import ArticleCard from './ArticleCard'

interface Props {
  articles: ArticleWithSource[]
  today: string
}

/**
 * Client component — receives all articles for the selected day from the server,
 * then applies source + tag filters in-browser without a server round-trip.
 */
export default function ArticleGrid({ articles, today }: Props) {
  const [activeSource, setActiveSource] = useState<string | null>(null)
  const [activeTags, setActiveTags] = useState<Set<string>>(new Set())

  const filtered = useMemo(() => {
    return articles.filter((a) => {
      if (activeSource && a.source_id !== activeSource) return false
      if (activeTags.size > 0 && !activeTags.has(a.tag ?? 'Untagged')) return false
      return true
    })
  }, [articles, activeSource, activeTags])

  const isNew = (pulledAt: string) => pulledAt.startsWith(today)

  if (filtered.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)', fontFamily: 'var(--font-sans)', fontSize: '0.88rem' }}>
        No articles match the current filters.
      </div>
    )
  }

  return (
    <div className="card-grid">
      {filtered.map((article) => (
        <ArticleCard
          key={article.id}
          article={article}
          isNew={isNew(article.pulled_at)}
        />
      ))}
    </div>
  )
}
