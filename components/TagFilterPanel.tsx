'use client'

import { useState } from 'react'

const ALL_TAGS = ['Architecture', 'Interior', 'Exterior', 'Energy', 'Construction', 'Untagged']

const TAG_COLOURS: Record<string, string> = {
  Architecture: '#2980b9',
  Interior:     '#8e44ad',
  Exterior:     '#27ae60',
  Energy:       '#7dc840',
  Construction: '#888888',
  Untagged:     '#e0a040',
}

export default function TagFilterPanel() {
  const [open, setOpen] = useState(false)
  const [activeTags, setActiveTags] = useState<Set<string>>(new Set(ALL_TAGS))
  const hasFilter = activeTags.size < ALL_TAGS.length

  const toggle = (tag: string) => {
    setActiveTags((prev) => {
      const next = new Set(prev)
      if (next.has(tag)) next.delete(tag)
      else next.add(tag)
      return next
    })
  }

  const clearAll = () => setActiveTags(new Set())
  const selectAll = () => setActiveTags(new Set(ALL_TAGS))

  return (
    <>
      {/* ── FILTER BUTTON (in nav) ── */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        {hasFilter && (
          <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#e74c3c', display: 'block' }} />
        )}
        <button
          onClick={() => setOpen(true)}
          style={{
            display: 'flex', alignItems: 'center', gap: 6,
            background: open ? '#fff' : 'transparent',
            color: open ? '#0a0a0a' : '#fff',
            border: `1.5px solid ${open ? '#fff' : 'rgba(255,255,255,0.35)'}`,
            padding: '5px 12px', borderRadius: 4,
            cursor: 'pointer', fontFamily: 'var(--font-sans)',
            fontSize: '0.75rem', letterSpacing: '0.5px', textTransform: 'uppercase',
            transition: 'all 0.15s',
          }}
        >
          ⚙ Filters
        </button>
      </div>

      {/* ── BACKDROP ── */}
      <div
        className={`panel-backdrop${open ? ' open' : ''}`}
        onClick={() => setOpen(false)}
      />

      {/* ── PANEL ── */}
      <div className={`filter-panel${open ? ' open' : ''}`}>
        {/* Header */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '1.1rem 1.3rem', borderBottom: '1.5px solid var(--border)',
          position: 'sticky', top: 0, background: '#fff', zIndex: 1,
        }}>
          <h3 style={{ fontFamily: 'var(--font-sans)', fontSize: '0.85rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1 }}>
            ⚙ Filters
          </h3>
          <button
            onClick={() => setOpen(false)}
            style={{ background: 'none', border: '1.5px solid var(--border-mid)', borderRadius: 4, padding: '4px 9px', cursor: 'pointer', fontSize: '0.9rem' }}
          >
            ✕
          </button>
        </div>

        {/* Tag toggles */}
        <div style={{ padding: '1.1rem 1.3rem', flex: 1 }}>
          <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '1.2px', color: 'var(--text-muted)', marginBottom: '0.8rem' }}>
            Tags — multi-select
          </p>
          {ALL_TAGS.map((tag) => {
            const on = activeTags.has(tag)
            return (
              <div
                key={tag}
                onClick={() => toggle(tag)}
                style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  padding: '8px 0', borderBottom: '1px solid #f5f5f5',
                  cursor: 'pointer', fontFamily: 'var(--font-sans)', fontSize: '0.82rem',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ width: 8, height: 8, borderRadius: '50%', background: TAG_COLOURS[tag], flexShrink: 0, display: 'block' }} />
                  {tag === 'Untagged' ? '⚠ Untagged' : tag}
                </div>
                {/* Toggle pill */}
                <div style={{
                  width: 40, height: 22, borderRadius: 11,
                  background: on ? 'var(--accent)' : '#f4f4f4',
                  border: `1.5px solid ${on ? 'var(--accent)' : 'var(--border-mid)'}`,
                  position: 'relative', transition: 'all 0.2s', flexShrink: 0,
                }}>
                  <span style={{
                    position: 'absolute', top: 2,
                    left: on ? 20 : 2,
                    width: 14, height: 14, borderRadius: '50%',
                    background: on ? '#fff' : '#bbb',
                    transition: 'all 0.2s', display: 'block',
                  }} />
                </div>
              </div>
            )
          })}
        </div>

        {/* Footer */}
        <div style={{
          padding: '1rem 1.3rem', display: 'flex', gap: '0.6rem',
          position: 'sticky', bottom: 0, background: '#fff', borderTop: '1px solid var(--border)',
        }}>
          <button
            onClick={clearAll}
            style={{ flex: 1, padding: 8, border: '1.5px solid var(--border-mid)', background: '#fff', borderRadius: 4, fontFamily: 'var(--font-sans)', fontSize: '0.78rem', cursor: 'pointer' }}
          >
            Clear all
          </button>
          <button
            onClick={() => { selectAll(); setOpen(false) }}
            style={{ flex: 1, padding: 8, border: 'none', background: 'var(--accent)', color: '#fff', borderRadius: 4, fontFamily: 'var(--font-sans)', fontSize: '0.78rem', cursor: 'pointer' }}
          >
            Apply
          </button>
        </div>
      </div>
    </>
  )
}
