'use client'

import { useState } from 'react'

interface Source {
  id: string
  name: string
  badge_colour: string
}

interface Props {
  sources: Source[]
}

function initials(name: string) {
  const words = name.split(' ')
  if (words.length >= 2) return (words[0][0] + words[1][0]).toUpperCase()
  return name.slice(0, 2).toUpperCase()
}

export default function SourceFilterBar({ sources }: Props) {
  const [activeId, setActiveId] = useState<string | null>(null)

  const select = (id: string | null) => setActiveId(id)

  const chipStyle = (isActive: boolean): React.CSSProperties => ({
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    padding: '3px 11px',
    borderRadius: '16px',
    border: `1.5px solid ${isActive ? 'var(--text)' : 'var(--border-mid)'}`,
    background: isActive ? 'var(--accent)' : '#fff',
    color: isActive ? '#fff' : 'var(--text)',
    fontFamily: 'var(--font-sans)',
    fontSize: '0.73rem',
    letterSpacing: '0.3px',
    cursor: 'pointer',
    whiteSpace: 'nowrap',
    transition: 'all 0.15s',
  })

  return (
    <div className="source-bar">
      <span className="source-bar-label">Source:</span>

      {/* All Sources chip */}
      <button style={chipStyle(activeId === null)} onClick={() => select(null)}>
        All Sources
      </button>

      {sources.map((src) => (
        <button
          key={src.id}
          style={chipStyle(activeId === src.id)}
          onClick={() => select(activeId === src.id ? null : src.id)}
        >
          <span style={{
            width: 16, height: 16, borderRadius: '50%',
            background: activeId === src.id ? 'rgba(255,255,255,0.85)' : src.badge_colour,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '0.55rem', fontWeight: 800,
            color: activeId === src.id ? src.badge_colour : '#fff',
            fontFamily: 'var(--font-sans)', flexShrink: 0,
          }}>
            {initials(src.name)}
          </span>
          {src.name}
        </button>
      ))}
    </div>
  )
}
