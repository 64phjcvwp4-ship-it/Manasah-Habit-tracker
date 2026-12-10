import { useState } from 'react'
import {
  Check,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Timer,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react'
import { useLanguage } from '../contexts/LanguageContext'
import type { Habit } from '../lib/habits'
import { formatTimerClock, type ActiveHabitTimer } from '../hooks/useHabitTimer'
import { SoapBubbleButton, SoapBubbleIconButton } from './soap-bubble'

const PRESET_MINUTES = [5, 15, 25, 45]

export function FocusTimerPanel({
  timer,
  habits,
  launcherOpen,
  soundEnabled,
  onCloseLauncher,
  onStartTimer,
  onPause,
  onResume,
  onAddMinutes,
  onReset,
  onStop,
  onCompleteHabit,
  onToggleSound,
}: {
  timer: ActiveHabitTimer | null
  habits: Habit[]
  launcherOpen: boolean
  soundEnabled: boolean
  onCloseLauncher: () => void
  onStartTimer: (habit: Habit, minutes: number) => void
  onPause: () => void
  onResume: () => void
  onAddMinutes: (minutes: number) => void
  onReset: () => void
  onStop: () => void
  onCompleteHabit: (habitId: string) => void
  onToggleSound: () => void
}) {
  const { t, translateCategory } = useLanguage()
  const [selectedHabitId, setSelectedHabitId] = useState<string>(() => habits[0]?.id ?? '')
  const [selectedMinutes, setSelectedMinutes] = useState<number>(25)

  if (!timer && !launcherOpen) return null

  const activeSelectedHabit =
    habits.find(h => h.id === selectedHabitId) ??
    habits.find(h => !h.completedToday) ??
    habits[0]

  if (timer) {
    const progress =
      timer.durationSec > 0
        ? Math.min(100, Math.max(0, Math.round(((timer.durationSec - timer.remainingSec) / timer.durationSec) * 100)))
        : 0

    return (
      <div
        className="focus-timer-panel glass"
        style={{ '--timer-accent': timer.color } as React.CSSProperties}
        role="region"
        aria-label={t.timer.regionAria}
      >
        <div className="focus-timer-top">
          <div className="focus-timer-identity">
            <span className="focus-timer-dot" aria-hidden="true" />
            <div className="focus-timer-meta">
              <span className="focus-timer-kicker">
                <Timer size={12} />
                {timer.status === 'running' ? t.timer.running : t.timer.paused}
              </span>
              <strong>{timer.habitName}</strong>
            </div>
          </div>

          <div className="focus-timer-clock" aria-live="off">
            {formatTimerClock(timer.remainingSec)}
          </div>
        </div>

        <div className="focus-timer-progress" aria-hidden="true">
          <div className="focus-timer-progress-fill" style={{ width: `${progress}%` }} />
        </div>

        <div className="focus-timer-controls">
          <div className="focus-timer-btn-group">
            {timer.status === 'running' ? (
              <SoapBubbleButton
                className="sb-btn-xs"
                radius={9}
                tint="rgba(167, 139, 250, 0.3)"
                onClick={onPause}
              >
                <Pause size={13} />
                <span>{t.timer.pauseBtn}</span>
              </SoapBubbleButton>
            ) : (
              <SoapBubbleButton
                className="sb-btn-xs"
                radius={9}
                tint="rgba(52, 211, 153, 0.28)"
                soapColor="#6ee7b7"
                onClick={onResume}
              >
                <Play size={13} />
                <span>{t.timer.resumeBtn}</span>
              </SoapBubbleButton>
            )}

            <SoapBubbleButton
              className="sb-btn-xs"
              radius={9}
              tint="rgba(255, 255, 255, 0.06)"
              oilOpacity={0.45}
              style={{ color: 'var(--muted)' }}
              onClick={() => onAddMinutes(1)}
              title={t.timer.add1mTitle}
            >
              <Plus size={13} />
              <span>1m</span>
            </SoapBubbleButton>

            <SoapBubbleIconButton
              className="sb-icon-sm"
              radius={8}
              tint="rgba(255, 255, 255, 0.06)"
              oilOpacity={0.45}
              style={{ color: 'var(--muted)' }}
              onClick={onReset}
              aria-label={t.timer.resetAria}
              title={t.timer.resetAria}
            >
              <RotateCcw size={13} />
            </SoapBubbleIconButton>

            <SoapBubbleIconButton
              className="sb-icon-sm"
              radius={8}
              tint="rgba(255, 255, 255, 0.06)"
              oilOpacity={0.45}
              style={{ color: soundEnabled ? 'var(--accent-2)' : 'var(--muted)' }}
              onClick={onToggleSound}
              aria-label={soundEnabled ? t.timer.muteAria : t.timer.unmuteAria}
              title={soundEnabled ? t.timer.chimeEnabled : t.timer.chimeMuted}
            >
              {soundEnabled ? <Volume2 size={13} /> : <VolumeX size={13} />}
            </SoapBubbleIconButton>
          </div>

          <div className="focus-timer-btn-group">
            <SoapBubbleButton
              className="sb-btn-xs"
              radius={9}
              tint="rgba(52, 211, 153, 0.24)"
              soapColor="#6ee7b7"
              style={{ color: '#a7f3d0' }}
              onClick={() => {
                onCompleteHabit(timer.habitId)
                onStop()
              }}
            >
              <Check size={13} />
              <span>{t.timer.doneAndFinish}</span>
            </SoapBubbleButton>

            <SoapBubbleIconButton
              className="sb-icon-sm"
              radius={8}
              tint="rgba(248, 113, 113, 0.16)"
              style={{ color: '#fca5a5' }}
              onClick={onStop}
              aria-label={t.timer.cancelAria}
              title={t.timer.cancelAria}
            >
              <X size={13} />
            </SoapBubbleIconButton>
          </div>
        </div>

        <style>{focusTimerStyles}</style>
      </div>
    )
  }

  return (
    <form
      className="focus-timer-panel focus-timer-launcher glass"
      style={{ '--timer-accent': activeSelectedHabit?.color ?? '#a78bfa' } as React.CSSProperties}
      onSubmit={e => {
        e.preventDefault()
        if (!activeSelectedHabit) return
        onStartTimer(activeSelectedHabit, selectedMinutes)
        onCloseLauncher()
      }}
    >
      <div className="focus-launcher-head">
        <div className="focus-timer-kicker">
          <Timer size={13} />
          <span>{t.timer.launcherTitle}</span>
        </div>
        <button
          type="button"
          className="focus-launcher-close"
          onClick={onCloseLauncher}
          aria-label={t.timer.closeLauncher}
        >
          <X size={15} />
        </button>
      </div>

      <div className="focus-launcher-body">
        <select
          value={activeSelectedHabit?.id ?? ''}
          onChange={e => setSelectedHabitId(e.target.value)}
          aria-label={t.timer.selectHabitAria}
          disabled={habits.length === 0}
        >
          {habits.length === 0 ? (
            <option value="">{t.timer.createFirst}</option>
          ) : (
            habits.map(h => (
              <option key={h.id} value={h.id}>
                {h.name} ({translateCategory(h.category)})
              </option>
            ))
          )}
        </select>

        <div className="focus-preset-row" role="group" aria-label={t.timer.presetsAria}>
          {PRESET_MINUTES.map(mins => (
            <button
              key={mins}
              type="button"
              className={`focus-preset-chip ${selectedMinutes === mins ? 'active' : ''}`}
              onClick={() => setSelectedMinutes(mins)}
            >
              {mins}m
            </button>
          ))}
          <label className="focus-custom-mins">
            <input
              type="number"
              min={1}
              max={180}
              value={selectedMinutes}
              onChange={e => setSelectedMinutes(Math.min(180, Math.max(1, Number(e.target.value) || 1)))}
              aria-label={t.timer.customMinsAria}
            />
            <span>{t.common.minShort}</span>
          </label>
        </div>

        <SoapBubbleButton
          type="submit"
          className="sb-btn-sm"
          radius={10}
          tint="rgba(167, 139, 250, 0.34)"
          soapColor="#c4b5fd"
          disabled={!activeSelectedHabit}
        >
          <Play size={14} />
          <span>{t.timer.startMins(selectedMinutes)}</span>
        </SoapBubbleButton>
      </div>

      <style>{focusTimerStyles}</style>
    </form>
  )
}

const focusTimerStyles = `
  .focus-timer-panel {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
    padding: 0.9rem 1.05rem;
    margin-bottom: 1rem;
    border-radius: 16px;
    border: 1px solid color-mix(in srgb, var(--timer-accent) 40%, rgba(255, 255, 255, 0.1));
    background: rgba(16, 12, 28, 0.86);
  }
  .focus-timer-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    flex-wrap: wrap;
  }
  .focus-timer-identity {
    display: flex;
    align-items: center;
    gap: 0.65rem;
    min-width: 0;
  }
  .focus-timer-dot {
    width: 10px;
    height: 10px;
    border-radius: 50%;
    background: var(--timer-accent);
    box-shadow: 0 0 12px color-mix(in srgb, var(--timer-accent) 70%, transparent);
    flex-shrink: 0;
  }
  .focus-timer-meta {
    display: flex;
    flex-direction: column;
    gap: 0.12rem;
    min-width: 0;
  }
  .focus-timer-meta strong {
    font-size: 0.95rem;
    color: var(--text);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .focus-timer-kicker {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    font-size: 0.74rem;
    color: var(--muted);
  }
  .focus-timer-clock {
    font-family: 'Space Grotesk', sans-serif;
    font-size: 1.65rem;
    font-weight: 700;
    line-height: 1;
    color: var(--text);
    font-variant-numeric: tabular-nums;
  }
  .focus-timer-progress {
    width: 100%;
    height: 5px;
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.08);
    overflow: hidden;
  }
  .focus-timer-progress-fill {
    height: 100%;
    border-radius: 999px;
    background: linear-gradient(90deg, var(--timer-accent), #f0abfc);
    transition: width 0.25s linear;
  }
  .focus-timer-controls {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.6rem;
    flex-wrap: wrap;
  }
  .focus-timer-btn-group {
    display: flex;
    align-items: center;
    gap: 0.45rem;
    flex-wrap: wrap;
  }
  .focus-launcher-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
  }
  .focus-launcher-close {
    color: var(--muted);
    padding: 4px;
    border-radius: 7px;
  }
  .focus-launcher-close:hover {
    color: var(--text);
    background: rgba(255, 255, 255, 0.08);
  }
  .focus-launcher-body {
    display: flex;
    align-items: center;
    gap: 0.65rem;
    flex-wrap: wrap;
  }
  .focus-launcher-body select {
    flex: 1 1 200px;
    min-width: 0;
    background: rgba(12, 8, 22, 0.92);
    border: 1px solid rgba(255, 255, 255, 0.12);
    border-radius: 10px;
    padding: 0.48rem 0.75rem;
    color: var(--text);
    font-size: 0.84rem;
    outline: none;
  }
  .focus-preset-row {
    display: flex;
    align-items: center;
    gap: 0.35rem;
    flex-wrap: wrap;
  }
  .focus-preset-chip {
    padding: 0.34rem 0.62rem;
    border-radius: 8px;
    background: rgba(255, 255, 255, 0.05);
    border: 1px solid rgba(255, 255, 255, 0.1);
    color: var(--muted);
    font-size: 0.76rem;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
  }
  .focus-preset-chip.active {
    color: var(--text);
    background: rgba(167, 139, 250, 0.24);
    border-color: rgba(167, 139, 250, 0.5);
  }
  .focus-custom-mins {
    display: inline-flex;
    align-items: center;
    gap: 0.25rem;
    padding: 0.24rem 0.5rem;
    border-radius: 8px;
    background: rgba(0, 0, 0, 0.3);
    border: 1px solid rgba(255, 255, 255, 0.1);
    font-size: 0.74rem;
    color: var(--muted);
  }
  .focus-custom-mins input {
    width: 42px;
    background: transparent;
    border: none;
    outline: none;
    color: var(--text);
    font-size: 0.78rem;
    text-align: center;
    font-variant-numeric: tabular-nums;
  }
`
