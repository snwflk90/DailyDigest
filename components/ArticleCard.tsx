'use client'

import Image from 'next/image'
import type { ArticleWithSource } from '@/lib/supabase'

interface Props {
  article: ArticleWithSource
  isNew: boolean
}

// Initial letter(s) for the favicon circle
function initials(name: string) {
  const words = name.split(' ')
  if (words.length >= 2) return (words[0][0] + words[1][0]).toUpperCase()
  return name.slice(0, 2).toUpperCase()
}

export default function ArticleCard({ article, isNew }: Props) {
  const { title, description, thumbnail_url, article_url, tag, pulled_at } = article
  const sourceName = article.sources.name
  const badgeColour = article.sources.badge_colour

  const timeAgo = formatTimeAgo(pulled_at)

  return (
    <a
      href={article_url}
      target="_blank"
      rel="noopener noreferrer"
      style={{ textDecoration: 'none', color: 'inherit', display: 'flex', flexDirection: 'column' }}
    >
      <article style={{
        background: '#fff',
        border: '1px solid var(--border)',
        borderRadius: '6px',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        transition: 'transform 0.15s, box-shadow 0.15s, border-color 0.15s',
        cursor: 'pointer',
        height: '100%',
      }}
        onMouseEnter={(e) => {
          const el = e.currentTarget
          el.style.transform = 'translateY(-3px)'
          el.style.boxShadow = '0 10px 30px rgba(0,0,0,0.12)'
          el.style.borderColor = '#bbb'
        }}
        onMouseLeave={(e) => {
          const el = e.currentTarget
          el.style.transform = ''
          el.style.boxShadow = ''
          el.style.borderColor = 'var(--border)'
        }}
      >
        {/* ── THUMBNAIL ── */}
        <div style={{ position: 'relative', width: '100%', paddingBottom: '62.5%' /* 16:10 */ }}>
          {thumbnail_url ? (
            <Image
              src={thumbnail_url}
              alt={title}
              fill
              sizes="(max-width: 900px) 50vw, 33vw"
              style={{ objectFit: 'cover' }}
            />
          ) : (
            <div style={{
              position: 'absolute', inset: 0,
              background: 'linear-gradient(135deg, #d8d8d8, #b8b8b8)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <span style={{ color: 'rgba(255,255,255,0.4)', fontFamily: 'var(--font-sans)', fontSize: '0.75rem' }}>
                No image
              </span>
            </div>
          )}

          {/* Source badge */}
          <div style={{
            position: 'absolute', top: '0.55rem', left: '0.55rem',
            display: 'flex', alignItems: 'center', gap: '5px',
            background: 'rgba(10,10,10,0.72)', backdropFilter: 'blur(4px)',
            padding: '3px 8px 3px 4px', borderRadius: '12px',
          }}>
            <span style={{
              width: 18, height: 18, borderRadius: '50%',
              background: badgeColour,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '0.58rem', fontWeight: 800, color: '#fff',
              fontFamily: 'var(--font-sans)', flexShrink: 0,
            }}>
              {initials(sourceName)}
            </span>
            <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.62rem', color: 'rgba(255,255,255,0.95)', letterSpacing: '0.3px' }}>
              {sourceName}
            </span>
          </div>

          {/* NEW badge */}
          {isNew && (
            <div style={{
              position: 'absolute', top: '0.55rem', right: '0.55rem',
              background: 'var(--new-badge)', color: '#fff',
              fontSize: '0.58rem', padding: '2px 6px', borderRadius: '8px',
              fontFamily: 'var(--font-sans)', fontWeight: 700, letterSpacing: '0.5px',
            }}>
              NEW
            </div>
          )}
        </div>

        {/* ── BODY ── */}
        <div style={{ padding: '0.9rem 1rem 1.1rem', display: 'flex', flexDirection: 'column', gap: '0.35rem', flex: 1 }}>
          {tag && (
            <span style={{
              fontSize: '0.65rem', letterSpacing: '1.2px', textTransform: 'uppercase',
              fontFamily: 'var(--font-sans)', fontWeight: 700,
              color: tag === 'Untagged' ? 'var(--untagged)' : '#555',
            }}>
              {tag === 'Untagged' ? '⚠ Untagged' : tag}
            </span>
          )}
          <h4 style={{ fontSize: '0.94rem', lineHeight: 1.35, fontFamily: 'var(--font-serif)', color: 'var(--text)' }}>
            {title}
          </h4>
          {description && (
            <p style={{ fontSize: '0.78rem', color: '#666', lineHeight: 1.55, fontFamily: 'var(--font-sans)', margin: 0 }}>
              {description}
            </p>
          )}
          <div style={{ marginTop: 'auto', paddingTop: '0.5rem', fontSize: '0.68rem', color: 'var(--text-faint)', fontFamily: 'var(--font-sans)' }}>
            {sourceName} · {timeAgo}
          </div>
        </div>
      </article>
    </a>
  )
}

function formatTimeAgo(isoStr: string): string {
  const diff = Date.now() - new Date(isoStr).getTime()
  const h = Math.floor(diff / 3600000)
  if (h < 1) return 'just now'
  if (h < 24) return `${h}h ago`
  const d = Math.floor(h / 24)
  if (d === 1) return 'yesterday'
  return `${d} days ago`
}
