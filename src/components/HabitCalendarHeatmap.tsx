import { memo, useMemo, useState } from 'react'
import { CalendarDays, ChevronLeft, ChevronRight, Flame, Grid3X3 } from 'lucide-react'
import {
  addDaysToDateKey,
  getTodayDateKey,
  getWeekStartDateKey,
  parseDateKeyToUtcMs,
  type Habit,
} from '../lib/habits'
import { SoapBubbleButton, SoapBubbleIconButton } from './soap-bubble'

type CalendarMode = 'heatmap' | 'month'

const WEEKDAY_HEADERS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
]
const MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

function formatHumanDate(dateKey: string): string {
  const ms = parseDateKeyToUtcMs(dateKey)
  if (ms === null) return dateKey
  const d = new Date(ms)
  const weekday = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][d.getUTCDay()]
  return `${weekday}, ${MONTH_SHORT[d.getUTCMonth()]} ${d.getUTCDate()}, ${d.getUTCFullYear()}`
}

function getDateKeyForMonthDay(year: number, monthIndex: number, day: number): string {
  return `${year}-${String(monthIndex + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}

export const HabitCalendarHeatmap = memo(function HabitCalendarHeatmap({
  habits,
}: {
  habits: Habit[]
}) {
  const todayKey = getTodayDateKey()
  const [mode, setMode] = useState<CalendarMode>('heatmap')
  const [selectedHabitId, setSelectedHabitId] = useState<string>('all')
  const [selectedDate, setSelectedDate] = useState<string>(todayKey)

  const todayParts = useMemo(() => {
    const [y, m] = todayKey.split('-').map(Number)
    return { year: y, month: m - 1 }
  }, [todayKey])

  const [viewMonth, setViewMonth] = useState<{ year: number; month: number }>(todayParts)

  const activeScopeId =
    selectedHabitId === 'all' || habits.some(h => h.id === selectedHabitId)
      ? selectedHabitId
      : 'all'

  const scopedHabits = useMemo(
    () => (activeScopeId === 'all' ? habits : habits.filter(h => h.id === activeScopeId)),
    [activeScopeId, habits]
  )

  const accentColor =
    activeScopeId !== 'all' && scopedHabits[0]?.color ? scopedHabits[0].color : '#a78bfa'

  // Index completed dates -> list of matching habits for fast O(1) cell lookups
  const completionMap = useMemo(() => {
    const map = new Map<string, Habit[]>()
    for (const h of scopedHabits) {
      const dates = h.completedDates ?? []
      for (const dateKey of dates) {
        const list = map.get(dateKey)
        if (list) list.push(h)
        else map.set(dateKey, [h])
      }
    }
    return map
  }, [scopedHabits])

  // 16 weeks * 7 days = 112-day rolling calendar grid aligned Monday -> Sunday
  const heatmapWeeks = useMemo(() => {
    const currentWeekStart = getWeekStartDateKey(todayKey)
    const gridStart = addDaysToDateKey(currentWeekStart, -15 * 7)
    const weeks: Array<{
      weekKey: string
      monthLabel: string | null
      days: Array<{
        dateKey: string
        isFuture: boolean
        completedCount: number
        intensity: number
      }>
    }> = []

    const maxTotal = Math.max(1, scopedHabits.length)
    let prevMonth = -1

    for (let w = 0; w < 16; w++) {
      const weekStartKey = addDaysToDateKey(gridStart, w * 7)
      const ms = parseDateKeyToUtcMs(weekStartKey)
      const mIdx = ms !== null ? new Date(ms).getUTCMonth() : -1
      const monthLabel = mIdx !== prevMonth && mIdx >= 0 ? MONTH_SHORT[mIdx] : null
      if (mIdx >= 0) prevMonth = mIdx

      const days = Array.from({ length: 7 }, (_, dIdx) => {
        const dateKey = addDaysToDateKey(weekStartKey, dIdx)
        const isFuture = dateKey > todayKey
        const doneList = isFuture ? [] : (completionMap.get(dateKey) ?? [])
        const completedCount = doneList.length
        const ratio = completedCount / maxTotal
        const intensity =
          completedCount === 0
            ? 0
            : ratio <= 0.25
              ? 1
              : ratio <= 0.5
                ? 2
                : ratio < 1
                  ? 3
                  : 4
        return { dateKey, isFuture, completedCount, intensity }
      })

      weeks.push({ weekKey: weekStartKey, monthLabel, days })
    }

    return weeks
  }, [completionMap, scopedHabits.length, todayKey])

  // Monthly calendar cells (Monday-first grid)
  const monthGrid = useMemo(() => {
    const firstUtc = new Date(Date.UTC(viewMonth.year, viewMonth.month, 1))
    const daysInMonth = new Date(Date.UTC(viewMonth.year, viewMonth.month + 1, 0)).getUTCDate()
    const firstWeekday = firstUtc.getUTCDay() // 0 = Sun
    const leadingBlanks = firstWeekday === 0 ? 6 : firstWeekday - 1
    const maxTotal = Math.max(1, scopedHabits.length)

    const cells: Array<{
      key: string
      dayNumber: number | null
      dateKey: string | null
      isFuture: boolean
      completedCount: number
      intensity: number
    }> = []

    for (let i = 0; i < leadingBlanks; i++) {
      cells.push({
        key: `blank-${i}`,
        dayNumber: null,
        dateKey: null,
        isFuture: false,
        completedCount: 0,
        intensity: 0,
      })
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const dateKey = getDateKeyForMonthDay(viewMonth.year, viewMonth.month, day)
      const isFuture = dateKey > todayKey
      const doneList = isFuture ? [] : (completionMap.get(dateKey) ?? [])
      const completedCount = doneList.length
      const ratio = completedCount / maxTotal
      const intensity =
        completedCount === 0
          ? 0
          : ratio <= 0.25
            ? 1
            : ratio <= 0.5
              ? 2
              : ratio < 1
                ? 3
                : 4

      cells.push({
        key: dateKey,
        dayNumber: day,
        dateKey,
        isFuture,
        completedCount,
        intensity,
      })
    }

    return cells
  }, [completionMap, scopedHabits.length, todayKey, viewMonth.month, viewMonth.year])

  const windowStats = useMemo(() => {
    let activeDays = 0
    let totalCheckIns = 0
    for (const week of heatmapWeeks) {
      for (const day of week.days) {
        if (!day.isFuture && day.completedCount > 0) {
          activeDays += 1
          totalCheckIns += day.completedCount
        }
      }
    }
    return { activeDays, totalCheckIns }
  }, [heatmapWeeks])

  const selectedDayHabits = completionMap.get(selectedDate) ?? []

  const shiftMonth = (delta: number) => {
    setViewMonth(prev => {
      const next = new Date(Date.UTC(prev.year, prev.month + delta, 1))
      return { year: next.getUTCFullYear(), month: next.getUTCMonth() }
    })
  }

  if (habits.length === 0) return null

  return (
    <div
      className="calendar-heatmap-card glass"
      style={{ '--heatmap-accent': accentColor } as React.CSSProperties}
      aria-label="Long-term calendar consistency heatmap"
    >
      <div className="heatmap-top">
        <div className="heatmap-heading">
          <div className="heatmap-title-row">
            <h3>16-week &amp; monthly calendar</h3>
            <span className="heatmap-stat-badge">
              <Flame size={13} />
              <span>{windowStats.totalCheckIns} check-ins · {windowStats.activeDays} active days</span>
            </span>
          </div>
          <p className="heatmap-sub">
            Longer-term consistency history across weekly schedules and daily check-ins.
          </p>
        </div>

        <div className="heatmap-controls">
          <select
            className="heatmap-habit-select"
            value={activeScopeId}
            onChange={e => setSelectedHabitId(e.target.value)}
            aria-label="Filter calendar by habit"
          >
            <option value="all">All habits ({habits.length})</option>
            {habits.map(h => (
              <option key={h.id} value={h.id}>
                {h.name}
              </option>
            ))}
          </select>

          <div className="heatmap-mode-switch" role="group" aria-label="Calendar view mode">
            <SoapBubbleButton
              className="sb-btn-xs"
              radius={9}
              tint={mode === 'heatmap' ? 'rgba(167, 139, 250, 0.34)' : 'rgba(255, 255, 255, 0.04)'}
              oilOpacity={mode === 'heatmap' ? 0.85 : 0.4}
              aria-pressed={mode === 'heatmap'}
              onClick={() => setMode('heatmap')}
            >
              <Grid3X3 size={13} />
              <span>16 weeks</span>
            </SoapBubbleButton>
            <SoapBubbleButton
              className="sb-btn-xs"
              radius={9}
              tint={mode === 'month' ? 'rgba(167, 139, 250, 0.34)' : 'rgba(255, 255, 255, 0.04)'}
              oilOpacity={mode === 'month' ? 0.85 : 0.4}
              aria-pressed={mode === 'month'}
              onClick={() => setMode('month')}
            >
              <CalendarDays size={13} />
              <span>Month</span>
            </SoapBubbleButton>
          </div>
        </div>
      </div>

      {mode === 'heatmap' ? (
        <div className="heatmap-matrix-wrap">
          <div className="heatmap-months-row" aria-hidden="true">
            <span className="heatmap-weekday-spacer" />
            <div className="heatmap-months-track">
              {heatmapWeeks.map(w => (
                <span key={w.weekKey} className="heatmap-month-tick">
                  {w.monthLabel ?? ''}
                </span>
              ))}
            </div>
          </div>

          <div className="heatmap-body">
            <div className="heatmap-weekday-col" aria-hidden="true">
              <span>Mon</span>
              <span />
              <span>Wed</span>
              <span />
              <span>Fri</span>
              <span />
              <span>Sun</span>
            </div>

            <div className="heatmap-weeks-grid" role="grid" aria-label="16-week habit heatmap">
              {heatmapWeeks.map(week => (
                <div key={week.weekKey} className="heatmap-week-col">
                  {week.days.map(day => {
                    const isSelected = selectedDate === day.dateKey
                    const isToday = day.dateKey === todayKey
                    return (
                      <button
                        key={day.dateKey}
                        type="button"
                        disabled={day.isFuture}
                        onClick={() => setSelectedDate(day.dateKey)}
                        className={`heatmap-cell level-${day.intensity} ${day.isFuture ? 'future' : ''} ${isSelected ? 'selected' : ''} ${isToday ? 'today' : ''}`}
                        aria-label={`${formatHumanDate(day.dateKey)}: ${day.completedCount} of ${scopedHabits.length} completed`}
                        title={`${formatHumanDate(day.dateKey)} · ${day.completedCount}/${scopedHabits.length} completed`}
                      />
                    )
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="month-calendar-wrap">
          <div className="month-nav-bar">
            <div className="month-nav-buttons">
              <SoapBubbleIconButton
                className="sb-icon-sm"
                radius={8}
                tint="rgba(255, 255, 255, 0.06)"
                oilOpacity={0.45}
                onClick={() => shiftMonth(-1)}
                aria-label="Previous month"
              >
                <ChevronLeft size={15} />
              </SoapBubbleIconButton>
              <strong className="month-title">
                {MONTH_NAMES[viewMonth.month]} {viewMonth.year}
              </strong>
              <SoapBubbleIconButton
                className="sb-icon-sm"
                radius={8}
                tint="rgba(255, 255, 255, 0.06)"
                oilOpacity={0.45}
                onClick={() => shiftMonth(1)}
                aria-label="Next month"
              >
                <ChevronRight size={15} />
              </SoapBubbleIconButton>
            </div>
            {(viewMonth.year !== todayParts.year || viewMonth.month !== todayParts.month) && (
              <SoapBubbleButton
                className="sb-btn-xs"
                radius={8}
                tint="rgba(167, 139, 250, 0.22)"
                onClick={() => {
                  setViewMonth(todayParts)
                  setSelectedDate(todayKey)
                }}
              >
                Today
              </SoapBubbleButton>
            )}
          </div>

          <div className="month-weekdays" aria-hidden="true">
            {WEEKDAY_HEADERS.map(label => (
              <span key={label}>{label}</span>
            ))}
          </div>

          <div className="month-days-grid" role="grid" aria-label="Monthly habit calendar">
            {monthGrid.map(cell =>
              cell.dayNumber === null || !cell.dateKey ? (
                <div key={cell.key} className="month-cell blank" aria-hidden="true" />
              ) : (
                <button
                  key={cell.key}
                  type="button"
                  disabled={cell.isFuture}
                  onClick={() => setSelectedDate(cell.dateKey!)}
                  className={`month-cell level-${cell.intensity} ${cell.isFuture ? 'future' : ''} ${selectedDate === cell.dateKey ? 'selected' : ''} ${cell.dateKey === todayKey ? 'today' : ''}`}
                  aria-label={`${formatHumanDate(cell.dateKey)}: ${cell.completedCount} of ${scopedHabits.length} completed`}
                >
                  <span className="month-day-num">{cell.dayNumber}</span>
                  {!cell.isFuture && cell.completedCount > 0 && (
                    <span className="month-day-count">
                      {cell.completedCount}/{scopedHabits.length}
                    </span>
                  )}
                </button>
              )
            )}
          </div>
        </div>
      )}

      <div className="heatmap-footer">
        <div className="heatmap-selected-detail">
          <span className="selected-date-label">{formatHumanDate(selectedDate)}</span>
          {selectedDate > todayKey ? (
            <span className="selected-empty">Upcoming date</span>
          ) : selectedDayHabits.length === 0 ? (
            <span className="selected-empty">No check-ins logged on this date</span>
          ) : (
            <div className="selected-habit-chips">
              {selectedDayHabits.map(h => (
                <span
                  key={h.id}
                  className="selected-habit-chip"
                  style={{ '--chip-color': h.color } as React.CSSProperties}
                >
                  <span className="chip-dot" />
                  <span>{h.name}</span>
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="heatmap-legend" aria-hidden="true">
          <span>Less</span>
          <span className="legend-cell level-0" />
          <span className="legend-cell level-1" />
          <span className="legend-cell level-2" />
          <span className="legend-cell level-3" />
          <span className="legend-cell level-4" />
          <span>More</span>
        </div>
      </div>

      <style>{`
        .calendar-heatmap-card {
          padding: 1.25rem 1.3rem;
          border-radius: 20px;
          background: rgba(18, 15, 28, 0.72);
          border: 1px solid rgba(255, 255, 255, 0.08);
          display: flex;
          flex-direction: column;
          gap: 1rem;
          contain: layout style;
        }
        .heatmap-top {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 1rem;
          flex-wrap: wrap;
        }
        .heatmap-heading {
          display: flex;
          flex-direction: column;
          gap: 0.3rem;
        }
        .heatmap-title-row {
          display: flex;
          align-items: center;
          gap: 0.65rem;
          flex-wrap: wrap;
        }
        .heatmap-title-row h3 {
          font-size: 1.08rem;
          font-weight: 600;
          color: var(--text);
        }
        .heatmap-stat-badge {
          display: inline-flex;
          align-items: center;
          gap: 0.35rem;
          padding: 0.2rem 0.6rem;
          border-radius: 8px;
          background: color-mix(in srgb, var(--heatmap-accent) 16%, transparent);
          border: 1px solid color-mix(in srgb, var(--heatmap-accent) 34%, transparent);
          color: var(--text);
          font-size: 0.74rem;
          font-weight: 600;
          font-variant-numeric: tabular-nums;
        }
        .heatmap-stat-badge svg {
          color: var(--heatmap-accent);
        }
        .heatmap-sub {
          font-size: 0.8rem;
          color: var(--muted);
        }
        .heatmap-controls {
          display: flex;
          align-items: center;
          gap: 0.55rem;
          flex-wrap: wrap;
        }
        .heatmap-habit-select {
          background: rgba(12, 8, 22, 0.92);
          border: 1px solid rgba(255, 255, 255, 0.12);
          border-radius: 9px;
          padding: 0.38rem 0.68rem;
          color: var(--text);
          font-size: 0.78rem;
          outline: none;
          max-width: 210px;
        }
        .heatmap-habit-select:focus {
          border-color: rgba(167, 139, 250, 0.5);
        }
        .heatmap-mode-switch {
          display: inline-flex;
          align-items: center;
          gap: 0.4rem;
        }
        .heatmap-matrix-wrap {
          display: flex;
          flex-direction: column;
          gap: 0.35rem;
        }
        .heatmap-months-row {
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }
        .heatmap-weekday-spacer {
          width: 28px;
          flex-shrink: 0;
        }
        .heatmap-months-track {
          flex: 1;
          min-width: 0;
          display: grid;
          grid-template-columns: repeat(16, minmax(0, 1fr));
          gap: 4px;
        }
        .heatmap-month-tick {
          font-size: 0.68rem;
          color: var(--muted);
          white-space: nowrap;
        }
        .heatmap-body {
          display: flex;
          align-items: stretch;
          gap: 0.5rem;
        }
        .heatmap-weekday-col {
          width: 28px;
          flex-shrink: 0;
          display: grid;
          grid-template-rows: repeat(7, 1fr);
          gap: 4px;
          align-items: center;
          font-size: 0.66rem;
          color: var(--muted);
        }
        .heatmap-weeks-grid {
          flex: 1;
          min-width: 0;
          display: grid;
          grid-template-columns: repeat(16, minmax(0, 1fr));
          gap: 4px;
        }
        .heatmap-week-col {
          display: grid;
          grid-template-rows: repeat(7, 1fr);
          gap: 4px;
        }
        .heatmap-cell {
          width: 100%;
          aspect-ratio: 1 / 1;
          border-radius: 4px;
          border: 1px solid rgba(255, 255, 255, 0.05);
          background: rgba(255, 255, 255, 0.05);
          transition: transform 0.14s, border-color 0.14s;
        }
        .heatmap-cell:not(.future):hover {
          transform: scale(1.12);
          border-color: rgba(255, 255, 255, 0.45);
        }
        .heatmap-cell.future {
          opacity: 0.2;
          cursor: default;
        }
        .heatmap-cell.today {
          border-color: rgba(240, 171, 252, 0.65);
        }
        .heatmap-cell.selected {
          outline: 2px solid #ffffff;
          outline-offset: 1px;
        }
        .heatmap-cell.level-1,
        .month-cell.level-1,
        .legend-cell.level-1 {
          background: color-mix(in srgb, var(--heatmap-accent) 26%, rgba(255, 255, 255, 0.04));
        }
        .heatmap-cell.level-2,
        .month-cell.level-2,
        .legend-cell.level-2 {
          background: color-mix(in srgb, var(--heatmap-accent) 48%, rgba(255, 255, 255, 0.04));
        }
        .heatmap-cell.level-3,
        .month-cell.level-3,
        .legend-cell.level-3 {
          background: color-mix(in srgb, var(--heatmap-accent) 72%, transparent);
        }
        .heatmap-cell.level-4,
        .month-cell.level-4,
        .legend-cell.level-4 {
          background: var(--heatmap-accent);
          box-shadow: 0 0 10px color-mix(in srgb, var(--heatmap-accent) 45%, transparent);
        }
        .month-calendar-wrap {
          display: flex;
          flex-direction: column;
          gap: 0.65rem;
        }
        .month-nav-bar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 0.75rem;
        }
        .month-nav-buttons {
          display: inline-flex;
          align-items: center;
          gap: 0.65rem;
        }
        .month-title {
          font-family: 'Space Grotesk', sans-serif;
          font-size: 0.96rem;
          color: var(--text);
          min-width: 128px;
          text-align: center;
        }
        .month-weekdays {
          display: grid;
          grid-template-columns: repeat(7, minmax(0, 1fr));
          gap: 0.35rem;
          text-align: center;
          font-size: 0.7rem;
          color: var(--muted);
          font-weight: 600;
        }
        .month-days-grid {
          display: grid;
          grid-template-columns: repeat(7, minmax(0, 1fr));
          gap: 0.35rem;
        }
        .month-cell {
          min-height: 44px;
          border-radius: 10px;
          padding: 0.3rem 0.35rem;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 0.12rem;
          border: 1px solid rgba(255, 255, 255, 0.07);
          background: rgba(255, 255, 255, 0.04);
          color: var(--text);
          transition: transform 0.15s, border-color 0.15s;
        }
        .month-cell.blank {
          background: transparent;
          border-color: transparent;
          cursor: default;
        }
        .month-cell.future {
          opacity: 0.32;
          cursor: default;
        }
        .month-cell.today {
          border-color: rgba(240, 171, 252, 0.7);
        }
        .month-cell.selected {
          outline: 2px solid #ffffff;
          outline-offset: 1px;
        }
        .month-day-num {
          font-size: 0.76rem;
          font-weight: 600;
          font-variant-numeric: tabular-nums;
        }
        .month-day-count {
          font-size: 0.65rem;
          color: rgba(255, 255, 255, 0.9);
          font-variant-numeric: tabular-nums;
        }
        .heatmap-footer {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 0.85rem;
          flex-wrap: wrap;
          padding-top: 0.75rem;
          border-top: 1px solid rgba(255, 255, 255, 0.07);
        }
        .heatmap-selected-detail {
          display: flex;
          align-items: center;
          gap: 0.65rem;
          flex-wrap: wrap;
          min-width: 0;
        }
        .selected-date-label {
          font-size: 0.78rem;
          font-weight: 600;
          color: var(--text);
        }
        .selected-empty {
          font-size: 0.76rem;
          color: var(--muted);
        }
        .selected-habit-chips {
          display: flex;
          align-items: center;
          gap: 0.35rem;
          flex-wrap: wrap;
        }
        .selected-habit-chip {
          display: inline-flex;
          align-items: center;
          gap: 0.3rem;
          padding: 0.16rem 0.48rem;
          border-radius: 7px;
          background: color-mix(in srgb, var(--chip-color) 16%, rgba(255, 255, 255, 0.04));
          border: 1px solid color-mix(in srgb, var(--chip-color) 36%, transparent);
          font-size: 0.72rem;
          color: var(--text);
        }
        .chip-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: var(--chip-color);
          flex-shrink: 0;
        }
        .heatmap-legend {
          display: inline-flex;
          align-items: center;
          gap: 0.3rem;
          font-size: 0.7rem;
          color: var(--muted);
          margin-left: auto;
        }
        .legend-cell {
          width: 11px;
          height: 11px;
          border-radius: 3px;
          border: 1px solid rgba(255, 255, 255, 0.08);
          background: rgba(255, 255, 255, 0.05);
        }
        @media (max-width: 640px) {
          .calendar-heatmap-card {
            padding: 1rem;
          }
          .heatmap-months-track,
          .heatmap-weeks-grid {
            gap: 2.5px;
          }
          .heatmap-week-col,
          .heatmap-weekday-col {
            gap: 2.5px;
          }
          .heatmap-weekday-col,
          .heatmap-weekday-spacer {
            width: 24px;
            font-size: 0.6rem;
          }
          .month-cell {
            min-height: 38px;
          }
        }
      `}</style>
    </div>
  )
})
