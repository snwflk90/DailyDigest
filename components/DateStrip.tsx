'use client'

import { useRouter } from 'next/navigation'

interface DayData {
  date: string   // YYYY-MM-DD
  count: number
}

interface Props {
  days: DayData[]
  selectedDate: string
  today: string
}

const DAY_ABBR = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

export default function DateStrip({ days, selectedDate, today }: Props) {
  const router = useRouter()

  return (
    <div className="date-strip">
      <span className="date-strip-label">Week:</span>
      <div className="day-chips">
        {days.map(({ date, count }) => {
          const d = new Date(date + 'T12:00:00')
          const dayOfWeek = d.getDay() // 0=Sun, 6=Sat
          const isWeekend = dayOfWeek === 0 || dayOfWeek === 6
          const isToday = date === today
          const isSelected = date === selectedDate
          const isEmpty = count === 0 || isWeekend

          return (
            <button
              key={date}
              onClick={() => !isEmpty && router.push(`/?date=${date}`)}
              title={isEmpty ? (isWeekend ? 'No pulls on weekends' : 'No articles') : `${count} article${count !== 1 ? 's' : ''}`}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                padding: '4px 10px',
                borderRadius: '5px',
                border: isSelected && !isEmpty
                  ? '1.5px solid var(--text)'
                  : '1px solid var(--border-mid)',
                cursor: isEmpty ? 'default' : 'pointer',
                minWidth: '54px',
                transition: 'all 0.15s',
                fontFamily: 'var(--font-sans)',
                background: isSelected && !isEmpty ? 'var(--accent)' : '#fff',
                color: isSelected && !isEmpty ? '#fff' : isEmpty ? '#ccc' : 'var(--text)',
                opacity: isEmpty ? 0.5 : 1,
              }}
            >
              <span style={{ fontSize: '0.6rem', textTransform: 'uppercase', letterSpacing: '0.8px', opacity: 0.65 }}>
                {isToday ? 'Today' : DAY_ABBR[dayOfWeek]}
              </span>
              <span style={{ fontSize: '0.95rem', fontWeight: 700, lineHeight: 1.1 }}>
                {d.getDate()}
              </span>
              <span style={{
                fontSize: '0.58rem',
                color: isSelected && !isEmpty ? 'rgba(255,255,255,0.65)' : isEmpty ? '#ccc' : 'var(--text-muted)',
                marginTop: '1px',
              }}>
                {isEmpty ? '—' : `${count} art.`}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
