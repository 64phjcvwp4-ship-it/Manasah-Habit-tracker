import { memo, useMemo } from 'react'
import {
  BarChart,
  Bar,
  Cell,
  XAxis,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'
import type { Habit } from '../App'
import { useLanguage } from '../contexts/LanguageContext'
import { getHabitCompletedInWeek, getHabitWeeklyTarget } from '../lib/habits'
import AccordionGallery from './AccordionGallery.jsx'
import { HabitCalendarHeatmap } from './HabitCalendarHeatmap'
import { WeeklySummary } from './WeeklySummary'

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

function buildHabitCardSvg(
  habit: Habit,
  days: { short: string; full: string }[],
  headerText: string,
  subTextFn: (pct: number) => string
): string {
  const doneCount = habit.history.filter(Boolean).length
  const pct = Math.round((doneCount / habit.history.length) * 100)

  const bars = habit.history
    .map((done, idx) => {
      const x = 60 + idx * 54
      const h = done ? 110 : 32
      const y = 410 - h
      const fill = done ? habit.color : 'rgba(255,255,255,0.14)'
      const opacity = done ? '0.95' : '0.55'
      return `
        <rect x="${x}" y="${y}" width="32" height="${h}" rx="8" fill="${fill}" opacity="${opacity}" />
        <text x="${x + 16}" y="442" text-anchor="middle" fill="#a89bbf" font-family="Inter, system-ui, sans-serif" font-size="12" font-weight="600">${escapeXml(days[idx].short)}</text>
      `
    })
    .join('')

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 600" width="480" height="600">
    <defs>
      <radialGradient id="glow" cx="50%" cy="28%" r="65%">
        <stop offset="0%" stop-color="${habit.color}" stop-opacity="0.38" />
        <stop offset="55%" stop-color="${habit.color}" stop-opacity="0.06" />
        <stop offset="100%" stop-color="#070311" stop-opacity="0" />
      </radialGradient>
      <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#140f24" />
        <stop offset="100%" stop-color="#070311" />
      </linearGradient>
    </defs>
    <rect width="480" height="600" fill="url(#bg)" />
    <rect width="480" height="600" fill="url(#glow)" />
    <text x="60" y="96" fill="${habit.color}" font-family="Inter, system-ui, sans-serif" font-size="15" font-weight="600" letter-spacing="2">${escapeXml(headerText)}</text>
    <text x="60" y="196" fill="#f4f0ff" font-family="Space Grotesk, system-ui, sans-serif" font-size="96" font-weight="700">${habit.streak}</text>
    <text x="60" y="234" fill="#a89bbf" font-family="Inter, system-ui, sans-serif" font-size="22" font-weight="500">${escapeXml(subTextFn(pct))}</text>
    <line x1="60" y1="270" x2="420" y2="270" stroke="rgba(255,255,255,0.08)" stroke-width="1" />
    ${bars}
    <text x="60" y="510" fill="#f4f0ff" font-family="Space Grotesk, system-ui, sans-serif" font-size="22" font-weight="600">${escapeXml(habit.name)}</text>
  </svg>`

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`
}

type DayPoint = {
  day: string
  fullDay: string
  value: number
  completed: boolean
}

function HabitWeeklyChart({
  habit,
  dayLabels,
}: {
  habit: Habit
  dayLabels: { short: string; full: string }[]
}) {
  const { t, formatWeeklyTarget } = useLanguage()

  const data: DayPoint[] = useMemo(
    () =>
      habit.history.map((done, idx) => ({
        day: dayLabels[idx]?.short ?? `D${idx + 1}`,
        fullDay: dayLabels[idx]?.full ?? `Day ${idx + 1}`,
        value: done ? 1 : 0.16,
        completed: done,
      })),
    [habit.history, dayLabels]
  )

  const doneCount = Math.max(habit.history.filter(Boolean).length, getHabitCompletedInWeek(habit))
  const weeklyTarget = getHabitWeeklyTarget(habit)
  const consistency = Math.min(100, Math.round((doneCount / weeklyTarget) * 100))

  return (
    <div
      className="weekly-chart-card"
      style={{ '--habit-accent': habit.color } as React.CSSProperties}
    >
      <div className="weekly-chart-head">
        <div className="weekly-chart-title">
          <span className="weekly-dot" />
          <span>{habit.name}</span>
        </div>
        <span className="weekly-pct">{consistency}%</span>
      </div>

      <div className="weekly-chart-meta">
        <span>{doneCount}/{weeklyTarget} ({formatWeeklyTarget(weeklyTarget)})</span>
        <span>{t.progress.streakShort(habit.streak)}</span>
      </div>

      <div className="weekly-chart-canvas">
        <ResponsiveContainer width="100%" height={108}>
          <BarChart data={data} margin={{ top: 8, right: 2, left: 2, bottom: 0 }} barCategoryGap="24%">
            <XAxis
              dataKey="day"
              axisLine={false}
              tickLine={false}
              interval={0}
              tick={{ fill: '#a89bbf', fontSize: 11, fontWeight: 500 }}
            />
            <Tooltip
              cursor={{ fill: 'rgba(255, 255, 255, 0.04)', radius: 6 }}
              content={({ active, payload }) => {
                if (!active || !payload?.length) return null
                const point = payload[0].payload as DayPoint
                return (
                  <div className="weekly-tooltip">
                    <strong>{point.fullDay}</strong>
                    <span style={{ color: point.completed ? habit.color : '#a89bbf' }}>
                      {point.completed ? t.progress.completed : t.progress.missed}
                    </span>
                  </div>
                )
              }}
            />
            <Bar dataKey="value" radius={[6, 6, 4, 4]} maxBarSize={24} isAnimationActive={false}>
              {data.map((entry, idx) => (
                <Cell
                  key={idx}
                  fill={entry.completed ? habit.color : 'rgba(255, 255, 255, 0.12)'}
                  fillOpacity={entry.completed ? 0.92 : 1}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}

export const ProgressGallery = memo(function ProgressGallery({ habits }: { habits: Habit[] }) {
  const { t, formatWeekdayShort } = useLanguage()

  const dayLabels = useMemo(() => {
    const now = new Date()
    return Array.from({ length: 7 }, (_, idx) => {
      const offset = 6 - idx
      const d = new Date(now)
      d.setDate(now.getDate() - offset)
      const dayName = formatWeekdayShort(d)
      if (offset === 0) return { short: t.common.today, full: `${t.common.today} (${dayName})` }
      if (offset === 1) return { short: dayName.slice(0, 2), full: `${t.common.yesterday} (${dayName})` }
      return { short: dayName.slice(0, 2), full: dayName }
    })
  }, [formatWeekdayShort, t])

  const items = useMemo(
    () =>
      habits.map(h => ({
        image: buildHabitCardSvg(
          h,
          dayLabels,
          t.progress.svgConsistencyHeader,
          t.progress.svgDayStreakWeek
        ),
        label: `${h.name} · ${h.streak}d`,
        link: '',
        alt: `${h.name}: ${t.board.streakDays(h.streak)}`,
      })),
    [habits, dayLabels, t]
  )

  if (items.length === 0) {
    return (
      <div className="progress-empty-preview glass">
        <div className="progress-empty-visual" aria-hidden="true">
          <div className="progress-empty-grid">
            {Array.from({ length: 56 }, (_, idx) => (
              <span
                key={idx}
                className={`progress-empty-cell ${idx % 11 === 0 ? 'hint-1' : idx % 17 === 0 ? 'hint-2' : ''}`}
              />
            ))}
          </div>
        </div>
        <div className="progress-empty-copy">
          <h3>{t.progress.emptyTitle}</h3>
          <p>{t.progress.emptyDesc}</p>
        </div>

        <style>{`
          .progress-empty-preview {
            padding: 1.5rem;
            border-radius: 20px;
            display: grid;
            grid-template-columns: auto 1fr;
            align-items: center;
            gap: 1.5rem;
            background: rgba(18, 15, 28, 0.72);
            border: 1px solid rgba(255, 255, 255, 0.08);
          }
          .progress-empty-grid {
            display: grid;
            grid-template-columns: repeat(14, 12px);
            gap: 5px;
            padding: 0.85rem;
            border-radius: 14px;
            background: rgba(9, 6, 18, 0.75);
            border: 1px solid rgba(255, 255, 255, 0.07);
          }
          .progress-empty-cell {
            width: 12px;
            height: 12px;
            border-radius: 3px;
            background: rgba(255, 255, 255, 0.06);
          }
          .progress-empty-cell.hint-1 {
            background: rgba(167, 139, 250, 0.24);
          }
          .progress-empty-cell.hint-2 {
            background: rgba(52, 211, 153, 0.24);
          }
          .progress-empty-copy {
            display: flex;
            flex-direction: column;
            gap: 0.4rem;
          }
          .progress-empty-copy h3 {
            font-size: 1.08rem;
            font-weight: 600;
            color: var(--text);
          }
          .progress-empty-copy p {
            font-size: 0.88rem;
            line-height: 1.55;
            color: var(--muted);
            max-width: 520px;
          }
          @media (max-width: 720px) {
            .progress-empty-preview {
              grid-template-columns: 1fr;
            }
            .progress-empty-grid {
              width: fit-content;
            }
          }
        `}</style>
      </div>
    )
  }

  return (
    <div className="progress-gallery-wrap">
      <WeeklySummary habits={habits} />
      <AccordionGallery
        items={items}
        defaultIndex={0}
        accentColor="#a78bfa"
        overlayColor="#060010"
        textColor="#f4f0ff"
        height={320}
        gap={10}
        radius={18}
        expandRatio={0.52}
        trigger="hover"
        showLabels
        grayscale={false}
      />

      <HabitCalendarHeatmap habits={habits} />

      <div className="weekly-charts-block">
        <div className="weekly-charts-header">
          <h3>{t.progress.last7Title}</h3>
          <span>{t.progress.perHabitConsistency}</span>
        </div>
        <div className="weekly-charts-grid">
          {habits.map(habit => (
            <HabitWeeklyChart key={habit.id} habit={habit} dayLabels={dayLabels} />
          ))}
        </div>
      </div>

      <style>{`
        .progress-gallery-wrap {
          display: flex;
          flex-direction: column;
          gap: 1.75rem;
        }
        .weekly-charts-block {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }
        .weekly-charts-header {
          display: flex;
          align-items: baseline;
          justify-content: space-between;
          gap: 1rem;
        }
        .weekly-charts-header h3 {
          font-size: 1.1rem;
          font-weight: 600;
          color: var(--text);
        }
        .weekly-charts-header span {
          font-size: 0.8rem;
          color: var(--muted);
        }
        .weekly-charts-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
          gap: 1rem;
        }
        .weekly-chart-card {
          padding: 1.05rem 1.15rem 0.9rem;
          border-radius: 18px;
          background: rgba(18, 15, 28, 0.72);
          border: 1px solid rgba(255, 255, 255, 0.08);
          backdrop-filter: blur(8px);
          -webkit-backdrop-filter: blur(8px);
          contain: layout style;
          transition: border-color 0.2s, transform 0.2s;
        }
        .weekly-chart-card:hover {
          border-color: color-mix(in srgb, var(--habit-accent) 45%, transparent);
          transform: translateY(-2px);
        }
        .weekly-chart-head {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 0.75rem;
          margin-bottom: 0.25rem;
        }
        .weekly-chart-title {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-weight: 600;
          font-size: 0.95rem;
          min-width: 0;
        }
        .weekly-chart-title span:last-child {
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .weekly-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: var(--habit-accent);
          box-shadow: 0 0 10px color-mix(in srgb, var(--habit-accent) 60%, transparent);
          flex-shrink: 0;
        }
        .weekly-pct {
          font-family: 'Space Grotesk', sans-serif;
          font-size: 0.9rem;
          font-weight: 600;
          color: var(--habit-accent);
          flex-shrink: 0;
          font-variant-numeric: tabular-nums;
        }
        .weekly-chart-meta {
          display: flex;
          justify-content: space-between;
          font-size: 0.76rem;
          color: var(--muted);
          margin-bottom: 0.35rem;
          font-variant-numeric: tabular-nums;
        }
        .weekly-chart-canvas {
          width: 100%;
          height: 108px;
        }
        .weekly-tooltip {
          padding: 0.45rem 0.65rem;
          border-radius: 10px;
          background: rgba(12, 8, 22, 0.94);
          border: 1px solid rgba(255, 255, 255, 0.14);
          display: flex;
          flex-direction: column;
          gap: 0.15rem;
          font-size: 0.76rem;
          box-shadow: 0 8px 24px rgba(0, 0, 0, 0.45);
        }
        .weekly-tooltip strong {
          color: #f4f0ff;
          font-weight: 600;
        }
      `}</style>
    </div>
  )
})
