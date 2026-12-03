import { useCallback, useEffect, useState } from 'react'
import {
  cancelSwTimerNotification,
  playTimerChime,
  scheduleSwTimerNotification,
  showSystemNotification,
} from '../lib/notifications'
import type { Habit } from '../lib/habits'
import type { ReminderAlert } from './useHabitReminders'

export interface ActiveHabitTimer {
  timerId: string
  habitId: string
  habitName: string
  category: string
  color: string
  streak: number
  durationSec: number
  remainingSec: number
  status: 'running' | 'paused'
  endTimeMs: number | null
}

const TIMER_STORAGE_KEY = 'maloxie-active-timer'
const SOUND_STORAGE_KEY = 'maloxie-timer-sound'

function loadStoredTimer(): ActiveHabitTimer | null {
  try {
    const raw = localStorage.getItem(TIMER_STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<ActiveHabitTimer>
    if (!parsed || typeof parsed.habitId !== 'string' || typeof parsed.durationSec !== 'number') {
      return null
    }
    const status = parsed.status === 'running' ? 'running' : 'paused'
    let remainingSec =
      typeof parsed.remainingSec === 'number' && parsed.remainingSec > 0
        ? Math.round(parsed.remainingSec)
        : parsed.durationSec

    if (status === 'running' && typeof parsed.endTimeMs === 'number') {
      remainingSec = Math.max(0, Math.ceil((parsed.endTimeMs - Date.now()) / 1000))
    }

    return {
      timerId: parsed.timerId || `timer-${parsed.habitId}`,
      habitId: parsed.habitId,
      habitName: parsed.habitName || 'Focus session',
      category: parsed.category || 'Focus',
      color: parsed.color || '#a78bfa',
      streak: typeof parsed.streak === 'number' ? parsed.streak : 0,
      durationSec: Math.max(60, Math.round(parsed.durationSec)),
      remainingSec,
      status,
      endTimeMs: status === 'running' && typeof parsed.endTimeMs === 'number' ? parsed.endTimeMs : null,
    }
  } catch {
    return null
  }
}

function saveStoredTimer(timer: ActiveHabitTimer | null) {
  try {
    if (!timer) {
      localStorage.removeItem(TIMER_STORAGE_KEY)
    } else {
      localStorage.setItem(TIMER_STORAGE_KEY, JSON.stringify(timer))
    }
  } catch {
    // ignore storage errors
  }
}

export function formatTimerClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds))
  const mins = Math.floor(safe / 60)
  const secs = safe % 60
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
}

export function useHabitTimer({
  habits,
  onTimerAlert,
}: {
  habits: Habit[]
  onTimerAlert: (alert: ReminderAlert) => void
}) {
  const [timer, setTimer] = useState<ActiveHabitTimer | null>(() => loadStoredTimer())
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => {
    try {
      return localStorage.getItem(SOUND_STORAGE_KEY) !== '0'
    } catch {
      return true
    }
  })

  useEffect(() => {
    saveStoredTimer(timer)
  }, [timer])

  const toggleSound = useCallback(() => {
    setSoundEnabled(prev => {
      const next = !prev
      try {
        localStorage.setItem(SOUND_STORAGE_KEY, next ? '1' : '0')
      } catch {
        // ignore
      }
      return next
    })
  }, [])

  const notifyCompletion = useCallback(
    (completed: ActiveHabitTimer) => {
      const mins = Math.max(1, Math.round(completed.durationSec / 60))
      const liveHabit = habits.find(h => h.id === completed.habitId)
      const streak = liveHabit?.streak ?? completed.streak
      const tag = `maloxie-timer-${completed.timerId}`

      if (soundEnabled) {
        playTimerChime()
      }

      void showSystemNotification({
        title: `Focus complete: ${completed.habitName}`,
        body: `${mins} min ${completed.category} timer finished. Tap Mark Done to extend your streak.`,
        tag,
        habitId: completed.habitId,
        kind: 'timer',
      })

      onTimerAlert({
        key: `timer|${completed.timerId}`,
        habitId: completed.habitId,
        habitName: completed.habitName,
        category: completed.category,
        color: completed.color,
        streak,
        reminderLabel: `${mins}m focus`,
        kind: 'timer',
      })
    },
    [habits, onTimerAlert, soundEnabled]
  )

  useEffect(() => {
    if (!timer || timer.status !== 'running' || !timer.endTimeMs) return

    const tick = () => {
      const msLeft = (timer.endTimeMs ?? 0) - Date.now()
      if (msLeft <= 0) {
        const finished = { ...timer, remainingSec: 0 }
        setTimer(null)
        notifyCompletion(finished)
        return
      }
      const nextRemaining = Math.ceil(msLeft / 1000)
      setTimer(prev => (prev && prev.remainingSec !== nextRemaining ? { ...prev, remainingSec: nextRemaining } : prev))
    }

    tick()
    const interval = window.setInterval(tick, 250)
    const handleVis = () => {
      if (document.visibilityState === 'visible') tick()
    }
    document.addEventListener('visibilitychange', handleVis)

    return () => {
      window.clearInterval(interval)
      document.removeEventListener('visibilitychange', handleVis)
    }
  }, [timer, notifyCompletion])

  const startTimer = useCallback((habit: Habit, minutes = 25) => {
    const clampedMinutes = Math.min(180, Math.max(1, Math.round(minutes)))
    const durationSec = clampedMinutes * 60
    const timerId = `${habit.id}-${Date.now()}`
    const endTimeMs = Date.now() + durationSec * 1000

    setTimer(prev => {
      if (prev) cancelSwTimerNotification(prev.timerId)
      return {
        timerId,
        habitId: habit.id,
        habitName: habit.name,
        category: habit.category,
        color: habit.color,
        streak: habit.streak,
        durationSec,
        remainingSec: durationSec,
        status: 'running',
        endTimeMs,
      }
    })

    scheduleSwTimerNotification({
      timerId,
      endTimeMs,
      title: `Focus complete: ${habit.name}`,
      body: `${clampedMinutes} min ${habit.category} timer finished. Tap Mark Done to extend your streak.`,
      habitId: habit.id,
      tag: `maloxie-timer-${timerId}`,
    })
  }, [])

  const pauseTimer = useCallback(() => {
    setTimer(prev => {
      if (!prev || prev.status !== 'running') return prev
      cancelSwTimerNotification(prev.timerId)
      const remainingSec = prev.endTimeMs
        ? Math.max(1, Math.ceil((prev.endTimeMs - Date.now()) / 1000))
        : prev.remainingSec
      return {
        ...prev,
        status: 'paused',
        remainingSec,
        endTimeMs: null,
      }
    })
  }, [])

  const resumeTimer = useCallback(() => {
    setTimer(prev => {
      if (!prev || prev.status !== 'paused') return prev
      const endTimeMs = Date.now() + prev.remainingSec * 1000
      const mins = Math.max(1, Math.round(prev.durationSec / 60))
      scheduleSwTimerNotification({
        timerId: prev.timerId,
        endTimeMs,
        title: `Focus complete: ${prev.habitName}`,
        body: `${mins} min ${prev.category} timer finished. Tap Mark Done to extend your streak.`,
        habitId: prev.habitId,
        tag: `maloxie-timer-${prev.timerId}`,
      })
      return {
        ...prev,
        status: 'running',
        endTimeMs,
      }
    })
  }, [])

  const addMinutes = useCallback((minutesToAdd: number) => {
    setTimer(prev => {
      if (!prev) return prev
      const deltaSec = Math.round(minutesToAdd * 60)
      const nextRemaining = Math.max(15, prev.remainingSec + deltaSec)
      const nextDuration = Math.max(prev.durationSec, nextRemaining)
      if (prev.status === 'running') {
        const nextEndTime = Date.now() + nextRemaining * 1000
        scheduleSwTimerNotification({
          timerId: prev.timerId,
          endTimeMs: nextEndTime,
          title: `Focus complete: ${prev.habitName}`,
          body: `${Math.max(1, Math.round(nextDuration / 60))} min ${prev.category} timer finished.`,
          habitId: prev.habitId,
          tag: `maloxie-timer-${prev.timerId}`,
        })
        return {
          ...prev,
          durationSec: nextDuration,
          remainingSec: nextRemaining,
          endTimeMs: nextEndTime,
        }
      }
      return {
        ...prev,
        durationSec: nextDuration,
        remainingSec: nextRemaining,
      }
    })
  }, [])

  const resetTimer = useCallback(() => {
    setTimer(prev => {
      if (!prev) return prev
      cancelSwTimerNotification(prev.timerId)
      return {
        ...prev,
        status: 'paused',
        remainingSec: prev.durationSec,
        endTimeMs: null,
      }
    })
  }, [])

  const stopTimer = useCallback(() => {
    setTimer(prev => {
      if (prev) cancelSwTimerNotification(prev.timerId)
      return null
    })
  }, [])

  return {
    timer,
    soundEnabled,
    toggleSound,
    startTimer,
    pauseTimer,
    resumeTimer,
    addMinutes,
    resetTimer,
    stopTimer,
  }
}
