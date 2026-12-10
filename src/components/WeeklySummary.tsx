import { useMemo } from 'react'
import { Award, TrendingUp } from 'lucide-react'
import type { Habit } from '../App'
import { useLanguage } from '../contexts/LanguageContext'
import { getHabitCompletedInWeek, getHabitWeeklyTarget } from '../lib/habits'

export function WeeklySummary({ habits }: { habits: Habit[] }) {
  const { t } = useLanguage()

  const summary = useMemo(() => {
    if (habits.length === 0) {
      return {
        totalCompleted: 0,
        totalSlots: 0,
        completionPct: 0,
        topHabit: null as Habit | null,
        topCompleted: 0,
        topTarget: 7,
        topPct: 0,
      }
    }

    let totalCompleted = 0
    let totalSlots = 0
    let topHabit: Habit | null = null
    let topCompleted = -1
    let topTarget = 7
    let topRatio = -1

    for (const h of habits) {
      const done = Math.max(h.history.filter(Boolean).length, getHabitCompletedInWeek(h))
      const target = getHabitWeeklyTarget(h)
      const ratio = done / target
      totalCompleted += Math.min(done, target)
      totalSlots += target

      if (
        ratio > topRatio ||
        (ratio === topRatio && topHabit && h.streak > topHabit.streak)
      ) {
        topRatio = ratio
        topCompleted = done
        topTarget = target
        topHabit = h
      }
    }

    const completionPct = totalSlots > 0 ? Math.min(100, Math.round((totalCompleted / totalSlots) * 100)) : 0
    const topPct =
      topHabit && topTarget > 0
        ? Math.min(100, Math.round((topCompleted / topTarget) * 100))
        : 0

    return {
      totalCompleted,
      totalSlots,
      completionPct,
      topHabit,
      topCompleted: Math.max(0, topCompleted),
      topTarget,
      topPct,
    }
  }, [habits])

  if (habits.length === 0) return null

  return (
    <div className="weekly-summary-grid" aria-label={t.progress.summaryAria}>
      <div className="summary-card glass">
        <div className="summary-top">
          <span className="summary-label">
            <TrendingUp size={15} />
            {t.progress.weeklyGoalPace}
          </span>
          <span className="summary-meta">
            {t.progress.targetCheckIns(summary.totalCompleted, summary.totalSlots)}
          </span>
        </div>
        <div className="summary-value">{summary.completionPct}%</div>
        <div className="summary-bar" aria-hidden="true">
          <div
            className="summary-bar-fill"
            style={{ width: `${summary.completionPct}%` }}
          />
        </div>
      </div>

      <div
        className="summary-card glass"
        style={
          {
            '--top-accent': summary.topHabit?.color ?? '#a78bfa',
          } as React.CSSProperties
        }
      >
        <div className="summary-top">
          <span className="summary-label top-label">
            <Award size={15} />
            {t.progress.topHabit}
          </span>
          {summary.topHabit && (
            <span className="summary-meta">
              {t.progress.thisWeekMeta(summary.topCompleted, summary.topTarget, summary.topHabit.streak)}
            </span>
          )}
        </div>
        <div className="summary-top-habit">
          {summary.topHabit ? (
            <>
              <span className="top-dot" />
              <span className="top-name">{summary.topHabit.name}</span>
              <span className="top-pct">{summary.topPct}%</span>
            </>
          ) : (
            <span className="summary-meta">{t.progress.noActivity}</span>
          )}
        </div>
      </div>

      <style>{`
        .weekly-summary-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
          gap: 1rem;
        }
        .summary-card {
          padding: 1.15rem 1.3rem;
          border-radius: 18px;
          display: flex;
          flex-direction: column;
          gap: 0.55rem;
          background: rgba(18, 15, 28, 0.72);
          border: 1px solid var(--border);
        }
        .summary-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 0.75rem;
          flex-wrap: wrap;
        }
        .summary-label {
          display: inline-flex;
          align-items: center;
          gap: 0.4rem;
          font-size: 0.8rem;
          font-weight: 600;
          color: var(--accent-2);
          letter-spacing: 0.02em;
        }
        .summary-label.top-label {
          color: var(--top-accent);
        }
        .summary-meta {
          font-size: 0.78rem;
          color: var(--muted);
          font-variant-numeric: tabular-nums;
        }
        .summary-value {
          font-family: 'Space Grotesk', sans-serif;
          font-size: 2rem;
          font-weight: 700;
          line-height: 1.1;
          color: var(--text);
          font-variant-numeric: tabular-nums;
        }
        .summary-bar {
          width: 100%;
          height: 6px;
          border-radius: 999px;
          background: rgba(255, 255, 255, 0.08);
          overflow: hidden;
          margin-top: 0.15rem;
        }
        .summary-bar-fill {
          height: 100%;
          border-radius: 999px;
          background: linear-gradient(90deg, var(--accent), #ec4899);
          transition: width 0.35s cubic-bezier(0.22, 1, 0.36, 1);
        }
        .summary-top-habit {
          display: flex;
          align-items: center;
          gap: 0.55rem;
          min-height: 2.3rem;
        }
        .top-dot {
          width: 10px;
          height: 10px;
          border-radius: 50%;
          background: var(--top-accent);
          box-shadow: 0 0 12px color-mix(in srgb, var(--top-accent) 65%, transparent);
          flex-shrink: 0;
        }
        .top-name {
          font-family: 'Space Grotesk', sans-serif;
          font-size: 1.25rem;
          font-weight: 600;
          color: var(--text);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .top-pct {
          margin-left: auto;
          font-family: 'Space Grotesk', sans-serif;
          font-size: 1.1rem;
          font-weight: 700;
          color: var(--top-accent);
          flex-shrink: 0;
          font-variant-numeric: tabular-nums;
        }
      `}</style>
    </div>
  )
}
