import { useCallback, useEffect, useRef, useState } from 'react'
import { formatReminderTime, getTodayDateKey, normalizeReminderTime, type Habit } from '../lib/habits'
import {
  getNotificationPermission,
  requestBrowserNotificationPermission,
  showSystemNotification,
  type NotificationPermissionState,
} from '../lib/notifications'
import {
  getActiveBrowserPushSubscription,
  isWebPushSupported,
  subscribeBrowserToWebPush,
  syncPushRemindersWithServer,
  triggerServerTestPush,
  unsubscribeBrowserFromWebPush,
} from '../lib/pushClient'

export type { NotificationPermissionState }

export interface ReminderAlert {
  key: string
  habitId: string
  habitName: string
  category: string
  color: string
  streak: number
  reminderLabel: string
  kind?: 'reminder' | 'timer' | 'test'
  isTest?: boolean
}

const FIRED_STORAGE_KEY = 'maloxie-fired-reminders'

function loadFiredKeys(todayKey: string): Set<string> {
  try {
    const raw = localStorage.getItem(FIRED_STORAGE_KEY)
    if (!raw) return new Set()
    const parsed = JSON.parse(raw) as unknown
    if (!Array.isArray(parsed)) return new Set()
    const prefix = `${todayKey}|`
    return new Set(parsed.filter((item): item is string => typeof item === 'string' && item.startsWith(prefix)))
  } catch {
    return new Set()
  }
}

function saveFiredKeys(keys: Set<string>, todayKey: string) {
  try {
    const prefix = `${todayKey}|`
    const filtered = Array.from(keys).filter(k => k.startsWith(prefix)).slice(-200)
    localStorage.setItem(FIRED_STORAGE_KEY, JSON.stringify(filtered))
  } catch {
    // ignore storage quota failures
  }
}

function toMinutesOfDay(hhmm: string): number {
  const [hh, mm] = hhmm.split(':').map(Number)
  return hh * 60 + mm
}

export function useHabitReminders(habits: Habit[]) {
  const [permission, setPermission] = useState<NotificationPermissionState>(() => getNotificationPermission())
  const [alerts, setAlerts] = useState<ReminderAlert[]>([])
  const [pushSupported] = useState<boolean>(() => isWebPushSupported())
  const [pushSubscribed, setPushSubscribed] = useState<boolean>(false)
  const [pushBusy, setPushBusy] = useState<boolean>(false)
  const [pushNote, setPushNote] = useState<string>('')
  const habitsRef = useRef(habits)
  habitsRef.current = habits

  const syncPermission = useCallback(() => {
    setPermission(getNotificationPermission())
  }, [])

  // Check if browser already holds an active PushManager subscription
  useEffect(() => {
    if (!pushSupported || permission !== 'granted') {
      setPushSubscribed(false)
      return
    }
    let active = true
    void getActiveBrowserPushSubscription().then(sub => {
      if (!active) return
      const isSub = Boolean(sub)
      setPushSubscribed(isSub)
      if (isSub) {
        void syncPushRemindersWithServer(habitsRef.current)
      }
    })
    return () => {
      active = false
    }
  }, [permission, pushSupported])

  // Sync updated habit schedules to background push server whenever habits change
  useEffect(() => {
    if (!pushSubscribed || permission !== 'granted') return
    const timer = window.setTimeout(() => {
      void syncPushRemindersWithServer(habits)
    }, 350)
    return () => window.clearTimeout(timer)
  }, [habits, permission, pushSubscribed])

  const enableBackgroundPush = useCallback(async (): Promise<boolean> => {
    if (!pushSupported) {
      setPushNote('Web Push unavailable on this browser')
      return false
    }
    setPushBusy(true)
    setPushNote('')
    try {
      const perm = permission === 'default' ? await requestBrowserNotificationPermission() : permission
      setPermission(perm)
      if (perm !== 'granted') {
        setPushSubscribed(false)
        setPushNote(perm === 'denied' ? 'Browser notifications blocked' : 'Permission not granted')
        return false
      }
      const res = await subscribeBrowserToWebPush(habitsRef.current)
      setPushSubscribed(res.subscribed)
      if (!res.subscribed && res.reason) {
        setPushNote(res.reason)
      }
      return res.subscribed
    } finally {
      setPushBusy(false)
    }
  }, [permission, pushSupported])

  const disableBackgroundPush = useCallback(async () => {
    setPushBusy(true)
    try {
      await unsubscribeBrowserFromWebPush()
      setPushSubscribed(false)
      setPushNote('Background push turned off')
    } finally {
      setPushBusy(false)
    }
  }, [])

  const requestPermission = useCallback(async (): Promise<NotificationPermissionState> => {
    const result = await requestBrowserNotificationPermission()
    setPermission(result)
    if (result === 'granted' && pushSupported) {
      const subRes = await subscribeBrowserToWebPush(habitsRef.current)
      setPushSubscribed(subRes.subscribed)
    }
    return result
  }, [pushSupported])

  const pushAlert = useCallback((alert: ReminderAlert) => {
    setAlerts(prev => {
      const deduped = prev.filter(a => a.key !== alert.key)
      return [...deduped, alert].slice(-4)
    })
  }, [])

  const dismissAlert = useCallback((key: string) => {
    setAlerts(prev => prev.filter(a => a.key !== key))
  }, [])

  const sendTestNotification = useCallback(async () => {
    const perm = permission === 'default' ? await requestPermission() : permission
    const sample = habits.find(h => Boolean(normalizeReminderTime(h.reminderTime))) ?? habits[0]
    const habitName = sample?.name ?? 'Daily habit'
    const category = sample?.category ?? 'Focus'
    const streak = sample?.streak ?? 0
    const timeLabel = formatReminderTime(sample?.reminderTime) || 'Now'

    let deliveredViaPush = false
    if (perm === 'granted' && pushSubscribed) {
      deliveredViaPush = await triggerServerTestPush(sample)
    }

    if (perm === 'granted' && !deliveredViaPush) {
      void showSystemNotification({
        title: `Reminder preview: ${habitName}`,
        body: `${category} · Maloxie push & timer notifications are active.`,
        tag: `maloxie-test-${Date.now()}`,
        habitId: sample?.id,
        kind: 'test',
      })
    }

    pushAlert({
      key: `test|${Date.now()}`,
      habitId: sample?.id ?? '',
      habitName,
      category,
      color: sample?.color ?? '#a78bfa',
      streak,
      reminderLabel: timeLabel,
      kind: 'test',
      isTest: true,
    })
  }, [habits, permission, pushAlert, pushSubscribed, requestPermission])

  // Auto-dismiss alerts for habits completed or frozen after the alert fired
  useEffect(() => {
    setAlerts(prev =>
      prev.filter(alert => {
        if (alert.isTest || !alert.habitId) return true
        const habit = habits.find(h => h.id === alert.habitId)
        return Boolean(habit && !habit.completedToday && !habit.frozenToday)
      })
    )
  }, [habits])

  // Poll every 10s & on tab focus to fire due local reminders
  useEffect(() => {
    const checkReminders = () => {
      syncPermission()
      const now = new Date()
      const todayKey = getTodayDateKey(now)
      const nowMinutes = now.getHours() * 60 + now.getMinutes()
      const fired = loadFiredKeys(todayKey)
      let firedChanged = false
      const newlyDue: ReminderAlert[] = []

      for (const habit of habits) {
        if (habit.completedToday || habit.frozenToday) continue
        const time24 = normalizeReminderTime(habit.reminderTime)
        if (!time24) continue

        const targetMinutes = toMinutesOfDay(time24)
        const delta = nowMinutes - targetMinutes
        if (delta < 0 || delta > 1) continue

        const key = `${todayKey}|${habit.id}|${time24}`
        if (fired.has(key)) continue

        fired.add(key)
        firedChanged = true

        const reminderLabel = formatReminderTime(time24)
        const streakCopy =
          habit.streak > 0
            ? `${habit.streak}-day streak · Scheduled for ${reminderLabel}`
            : `Scheduled for ${reminderLabel}`

        void showSystemNotification({
          title: `Time for ${habit.name}`,
          body: `${habit.category} · ${streakCopy}`,
          tag: `maloxie-${habit.id}-${todayKey}`,
          habitId: habit.id,
          kind: 'reminder',
        })

        newlyDue.push({
          key,
          habitId: habit.id,
          habitName: habit.name,
          category: habit.category,
          color: habit.color,
          streak: habit.streak,
          reminderLabel,
          kind: 'reminder',
        })
      }

      if (firedChanged) {
        saveFiredKeys(fired, todayKey)
      }

      if (newlyDue.length > 0) {
        setAlerts(prev => {
          const existingKeys = new Set(prev.map(a => a.key))
          const additions = newlyDue.filter(a => !existingKeys.has(a.key))
          return additions.length > 0 ? [...prev, ...additions].slice(-4) : prev
        })
      }
    }

    checkReminders()
    const interval = window.setInterval(checkReminders, 10_000)
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        checkReminders()
      }
    }
    document.addEventListener('visibilitychange', handleVisibility)

    return () => {
      window.clearInterval(interval)
      document.removeEventListener('visibilitychange', handleVisibility)
    }
  }, [habits, syncPermission])

  return {
    permission,
    alerts,
    pushSupported,
    pushSubscribed,
    pushBusy,
    pushNote,
    requestPermission,
    enableBackgroundPush,
    disableBackgroundPush,
    pushAlert,
    dismissAlert,
    sendTestNotification,
  }
}
