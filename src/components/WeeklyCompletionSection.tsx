import { memo, useMemo, useState } from 'react'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { useLanguage } from '../contexts/LanguageContext'
import type { Habit } from '../lib/habits'
import { SoapBubbleButton } from './soap-bubble'

type ChartView = 'area' | 'bar'

type DailyCompletionPoint = {
  shortDay: string
  fullLabel: string
  dateLabel: string
  completed: number
  total: number
  percentage: number
  isToday: boolean
}

export const WeeklyCompletionSection = memo(function WeeklyCompletionSection({
  habits,
  onAddFirstHabit,
}: {
  habits: Habit[]
  onAddFirstHabit?: () => void
}) {
  const { t, formatMonthDay, formatWeekdayShort } = useLanguage()
  const [chartView, setChartView] = useState<ChartView>('area')

  const { points, totalCompleted, totalPossible, overallPct, todayPct, todayDone, bestDay, rangeLabel } =
    useMemo(() => {
      const now = new Date()
      const totalHabits = habits.length

      const dailyPoints: DailyCompletionPoint[] = Array.from({ length: 7 }, (_, idx) => {
        const offset = 6 - idx
        const d = new Date(now)
        d.setDate(now.getDate() - offset)

        const completed = habits.reduce((sum, h) => sum + (h.history[idx] ? 1 : 0), 0)
        const percentage = totalHabits > 0 ? Math.round((completed / totalHabits) * 100) : 0
        const dayName = formatWeekdayShort(d)

        return {
          shortDay: offset === 0 ? t.common.today : dayName,
          fullLabel:
            offset === 0
              ? `${t.common.today} (${dayName})`
              : offset === 1
                ? `${t.common.yesterday} (${dayName})`
                : dayName,
          dateLabel: formatMonthDay(d),
          completed,
          total: totalHabits,
          percentage,
          isToday: offset === 0,
        }
      })

      const doneSum = dailyPoints.reduce((s, p) => s + p.completed, 0)
      const possibleSum = totalHabits * 7
      const avgPct = possibleSum > 0 ? Math.round((doneSum / possibleSum) * 100) : 0
      const todayPoint = dailyPoints[dailyPoints.length - 1]
      const best =
        dailyPoints.length > 0
          ? dailyPoints.reduce((prev, curr) => (curr.percentage >= prev.percentage ? curr : prev), dailyPoints[0])
          : null

      const startLabel = dailyPoints[0]?.dateLabel ?? ''
      const endLabel = dailyPoints[dailyPoints.length - 1]?.dateLabel ?? ''

      return {
        points: dailyPoints,
        totalCompleted: doneSum,
        totalPossible: possibleSum,
        overallPct: avgPct,
        todayPct: todayPoint?.percentage ?? 0,
        todayDone: todayPoint?.completed ?? 0,
        bestDay: best,
        rangeLabel: startLabel && endLabel ? `${startLabel} – ${endLabel}` : t.weeklySection.last7Days,
      }
    }, [habits, formatMonthDay, formatWeekdayShort, t])

  return (
    <div className="weekly-completion-inner">
      <div className="weekly-section-head">
        <div>
          <h2>{t.weeklySection.title}</h2>
          <p className="weekly-section-sub">
            <span>{rangeLabel}</span>
            <span aria-hidden="true">·</span>
            <span>{t.weeklySection.checkInsAcross(totalCompleted, totalPossible, habits.length)}</span>
          </p>
        </div>

        {habits.length > 0 && (
          <div className="weekly-view-switch" role="group" aria-label={t.weeklySection.chartStyleAria}>
            <SoapBubbleButton
              className="sb-btn-xs"
              tint={chartView === 'area' ? 'rgba(167, 139, 250, 0.34)' : 'rgba(255, 255, 255, 0.04)'}
              oilOpacity={chartView === 'area' ? 0.85 : 0.4}
              aria-pressed={chartView === 'area'}
              onClick={() => setChartView('area')}
            >
              {t.weeklySection.trend}
            </SoapBubbleButton>
            <SoapBubbleButton
              className="sb-btn-xs"
              tint={chartView === 'bar' ? 'rgba(167, 139, 250, 0.34)' : 'rgba(255, 255, 255, 0.04)'}
              oilOpacity={chartView === 'bar' ? 0.85 : 0.4}
              aria-pressed={chartView === 'bar'}
              onClick={() => setChartView('bar')}
            >
              {t.weeklySection.dailyBars}
            </SoapBubbleButton>
          </div>
        )}
      </div>

      {habits.length === 0 ? (
        <div className="weekly-empty glass">
          <div className="weekly-empty-visual" aria-hidden="true">
            <svg viewBox="0 0 360 110" fill="none" xmlns="http://www.w3.org/2000/svg">
              <line x1="20" y1="22" x2="340" y2="22" stroke="rgba(255,255,255,0.06)" strokeDasharray="4 4" />
              <line x1="20" y1="54" x2="340" y2="54" stroke="rgba(255,255,255,0.06)" strokeDasharray="4 4" />
              <line x1="20" y1="86" x2="340" y2="86" stroke="rgba(167,139,250,0.28)" />
              <path
                d="M36 86 C78 86, 98 62, 140 60 C182 58, 212 40, 254 34 C286 30, 308 24, 326 22"
                stroke="rgba(167,139,250,0.45)"
                strokeWidth="2.5"
                strokeDasharray="5 5"
                strokeLinecap="round"
              />
              {[36, 84, 132, 180, 228, 276, 324].map((x, idx) => (
                <circle
                  key={x}
                  cx={x}
                  cy={86}
                  r={idx === 6 ? 5 : 4}
                  fill="#0b0716"
                  stroke={idx === 6 ? '#f0abfc' : '#a78bfa'}
                  strokeWidth="2"
                  strokeOpacity={0.7}
                />
              ))}
            </svg>
          </div>
          <strong>{t.weeklySection.emptyTitle}</strong>
          <p>{t.weeklySection.emptyDesc}</p>
          {onAddFirstHabit && (
            <SoapBubbleButton
              className="sb-btn-sm"
              tint="rgba(167, 139, 250, 0.28)"
              onClick={onAddFirstHabit}
            >
              {t.weeklySection.addFirstHabit}
            </SoapBubbleButton>
          )}
        </div>
      ) : (
        <div className="weekly-panel glass">
          <div className="weekly-metrics-row">
            <div className="weekly-metric">
              <span className="weekly-metric-label">{t.weeklySection.weeklyAvg}</span>
              <strong className="weekly-metric-value accent">{overallPct}%</strong>
              <span className="weekly-metric-note">
                {t.weeklySection.totalCheckIns(totalCompleted, totalPossible)}
              </span>
            </div>

            <div className="weekly-metric">
              <span className="weekly-metric-label">{t.weeklySection.todayCompletion}</span>
              <strong className="weekly-metric-value">{todayPct}%</strong>
              <span className="weekly-metric-note">
                {t.weeklySection.habitsDoneToday(todayDone, habits.length)}
              </span>
            </div>

            <div className="weekly-metric">
              <span className="weekly-metric-label">{t.weeklySection.strongestDay}</span>
              <strong className="weekly-metric-value">
                {bestDay ? `${bestDay.percentage}%` : '0%'}
              </strong>
              <span className="weekly-metric-note">
                {bestDay ? `${bestDay.fullLabel} · ${bestDay.dateLabel}` : t.weeklySection.noDaysLogged}
              </span>
            </div>
          </div>

          <div className="weekly-chart-box" aria-label={t.weeklySection.chartAria}>
            <ResponsiveContainer width="100%" height={260}>
              {chartView === 'area' ? (
                <AreaChart data={points} margin={{ top: 14, right: 12, left: -12, bottom: 4 }}>
                  <defs>
                    <linearGradient id="weeklyCompletionFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#a78bfa" stopOpacity={0.42} />
                      <stop offset="100%" stopColor="#a78bfa" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="rgba(255, 255, 255, 0.06)" vertical={false} />
                  <XAxis
                    dataKey="shortDay"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#a89bbf', fontSize: 12, fontWeight: 500 }}
                    dy={6}
                  />
                  <YAxis
                    domain={[0, 100]}
                    ticks={[0, 25, 50, 75, 100]}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={value => `${value}%`}
                    tick={{ fill: '#a89bbf', fontSize: 12 }}
                  />
                  <ReferenceLine
                    y={overallPct}
                    stroke="rgba(196, 181, 253, 0.45)"
                    strokeDasharray="4 4"
                    label={{
                      value: t.weeklySection.avgLine(overallPct),
                      position: 'insideTopRight',
                      fill: '#c4b5fd',
                      fontSize: 11,
                    }}
                  />
                  <Tooltip
                    cursor={{ stroke: 'rgba(167, 139, 250, 0.35)', strokeWidth: 1 }}
                    content={({ active, payload }) => {
                      if (!active || !payload?.length) return null
                      const point = payload[0].payload as DailyCompletionPoint
                      return (
                        <div className="weekly-chart-tooltip">
                          <strong>
                            {point.fullLabel} · {point.dateLabel}
                          </strong>
                          <span>
                            {t.weeklySection.tooltipDone(point.percentage, point.completed, point.total)}
                          </span>
                        </div>
                      )
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="percentage"
                    stroke="#a78bfa"
                    strokeWidth={2.5}
                    fill="url(#weeklyCompletionFill)"
                    dot={{ r: 4, fill: '#060010', stroke: '#a78bfa', strokeWidth: 2 }}
                    activeDot={{ r: 6, fill: '#f0abfc', stroke: '#060010', strokeWidth: 2 }}
                    isAnimationActive={false}
                  />
                </AreaChart>
              ) : (
                <BarChart
                  data={points}
                  margin={{ top: 14, right: 12, left: -12, bottom: 4 }}
                  barCategoryGap="24%"
                >
                  <CartesianGrid stroke="rgba(255, 255, 255, 0.06)" vertical={false} />
                  <XAxis
                    dataKey="shortDay"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#a89bbf', fontSize: 12, fontWeight: 500 }}
                    dy={6}
                  />
                  <YAxis
                    domain={[0, 100]}
                    ticks={[0, 25, 50, 75, 100]}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={value => `${value}%`}
                    tick={{ fill: '#a89bbf', fontSize: 12 }}
                  />
                  <ReferenceLine
                    y={overallPct}
                    stroke="rgba(196, 181, 253, 0.45)"
                    strokeDasharray="4 4"
                    label={{
                      value: t.weeklySection.avgLine(overallPct),
                      position: 'insideTopRight',
                      fill: '#c4b5fd',
                      fontSize: 11,
                    }}
                  />
                  <Tooltip
                    cursor={{ fill: 'rgba(255, 255, 255, 0.04)', radius: 8 }}
                    content={({ active, payload }) => {
                      if (!active || !payload?.length) return null
                      const point = payload[0].payload as DailyCompletionPoint
                      return (
                        <div className="weekly-chart-tooltip">
                          <strong>
                            {point.fullLabel} · {point.dateLabel}
                          </strong>
                          <span>
                            {t.weeklySection.tooltipDone(point.percentage, point.completed, point.total)}
                          </span>
                        </div>
                      )
                    }}
                  />
                  <Bar dataKey="percentage" radius={[8, 8, 4, 4]} maxBarSize={44} isAnimationActive={false}>
                    {points.map((entry, idx) => (
                      <Cell
                        key={idx}
                        fill={
                          entry.isToday
                            ? '#f0abfc'
                            : entry.percentage > 0
                              ? '#a78bfa'
                              : 'rgba(255, 255, 255, 0.14)'
                        }
                        fillOpacity={entry.percentage > 0 ? 0.92 : 1}
                      />
                    ))}
                  </Bar>
                </BarChart>
              )}
            </ResponsiveContainer>
          </div>
        </div>
      )}

      <style>{`
        .weekly-completion-inner {
          display: flex;
          flex-direction: column;
        }
        .weekly-section-head {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          gap: 1rem;
          flex-wrap: wrap;
          margin-bottom: 1.25rem;
        }
        .weekly-section-head h2 {
          font-size: 1.65rem;
          text-wrap: balance;
          margin-bottom: 0.35rem;
        }
        .weekly-section-sub {
          display: flex;
          align-items: center;
          gap: 0.45rem;
          flex-wrap: wrap;
          font-size: 0.88rem;
          color: var(--muted);
          font-variant-numeric: tabular-nums;
        }
        .weekly-view-switch {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
        }
        .weekly-panel {
          padding: 1.5rem;
          border-radius: 20px;
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }
        .weekly-metrics-row {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 1.25rem;
          padding-bottom: 1.25rem;
          border-bottom: 1px solid var(--border);
        }
        .weekly-metric {
          display: flex;
          flex-direction: column;
          gap: 0.25rem;
        }
        .weekly-metric-label {
          font-size: 0.8rem;
          color: var(--muted);
          font-weight: 500;
        }
        .weekly-metric-value {
          font-family: 'Space Grotesk', sans-serif;
          font-size: 1.85rem;
          font-weight: 700;
          line-height: 1.15;
          color: var(--text);
          font-variant-numeric: tabular-nums;
        }
        .weekly-metric-value.accent {
          color: var(--accent-2);
        }
        .weekly-metric-note {
          font-size: 0.78rem;
          color: var(--muted);
          font-variant-numeric: tabular-nums;
        }
        .weekly-chart-box {
          width: 100%;
          height: 260px;
        }
        .weekly-chart-tooltip {
          padding: 0.55rem 0.8rem;
          border-radius: 10px;
          background: rgba(12, 8, 22, 0.95);
          border: 1px solid rgba(255, 255, 255, 0.14);
          display: flex;
          flex-direction: column;
          gap: 0.2rem;
          font-size: 0.78rem;
          color: var(--muted);
          box-shadow: 0 12px 28px rgba(0, 0, 0, 0.5);
          font-variant-numeric: tabular-nums;
        }
        .weekly-chart-tooltip strong {
          color: var(--text);
          font-weight: 600;
        }
        .weekly-empty {
          padding: 1.75rem 1.5rem;
          border-radius: 20px;
          text-align: center;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 0.75rem;
          color: var(--muted);
          font-size: 0.9rem;
        }
        .weekly-empty strong {
          color: var(--text);
          font-size: 1rem;
        }
        .weekly-empty p {
          max-width: 440px;
          line-height: 1.5;
        }
        .weekly-empty-visual {
          width: min(100%, 340px);
          margin-bottom: 0.25rem;
        }
        .weekly-empty-visual svg {
          width: 100%;
          height: auto;
          display: block;
        }
        .weekly-empty-btn {
          padding: 0.5rem 1rem;
          border-radius: 10px;
          background: rgba(167, 139, 250, 0.18);
          border: 1px solid rgba(167, 139, 250, 0.4);
          color: var(--text);
          font-size: 0.84rem;
          font-weight: 600;
          white-space: nowrap;
        }
        @media (max-width: 720px) {
          .weekly-metrics-row {
            grid-template-columns: 1fr;
            gap: 1rem;
          }
          .weekly-panel {
            padding: 1.15rem;
          }
        }
      `}</style>
    </div>
  )
})
