export type NotificationPermissionState = NotificationPermission | 'unsupported'

export interface SystemNotificationPayload {
  title: string
  body: string
  tag: string
  habitId?: string
  kind?: 'reminder' | 'timer' | 'test'
  url?: string
}

export function getNotificationPermission(): NotificationPermissionState {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported'
  }
  return Notification.permission
}

export async function requestBrowserNotificationPermission(): Promise<NotificationPermissionState> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported'
  }
  if (Notification.permission !== 'default') {
    return Notification.permission
  }
  try {
    return await Notification.requestPermission()
  } catch {
    return getNotificationPermission()
  }
}

async function getReadyRegistration(timeoutMs = 700): Promise<ServiceWorkerRegistration | null> {
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) {
    return null
  }
  try {
    const existing = await navigator.serviceWorker.getRegistration()
    if (existing?.active) return existing
    const race = await Promise.race<ServiceWorkerRegistration | null>([
      navigator.serviceWorker.ready,
      new Promise<null>(resolve => window.setTimeout(() => resolve(null), timeoutMs)),
    ])
    return race
  } catch {
    return null
  }
}

export async function showSystemNotification(payload: SystemNotificationPayload): Promise<boolean> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return false
  }
  if (Notification.permission !== 'granted') {
    return false
  }

  const kind = payload.kind ?? 'reminder'
  const reg = await getReadyRegistration()

  if (reg && 'showNotification' in reg) {
    try {
      const actions = payload.habitId
        ? [
            { action: 'complete', title: 'Mark Done' },
            { action: 'dismiss', title: 'Dismiss' },
          ]
        : [{ action: 'open', title: 'Open Maloxie' }]

      const options: NotificationOptions & {
        actions?: Array<{ action: string; title: string }>
        renotify?: boolean
        vibrate?: number[]
      } = {
        body: payload.body,
        icon: '/pwa-192x192.png',
        badge: '/pwa-192x192.png',
        tag: payload.tag,
        renotify: true,
        requireInteraction: kind === 'timer',
        vibrate: kind === 'timer' ? [180, 70, 180, 70, 220] : [140, 60, 140],
        data: {
          url: payload.url ?? '/#habits',
          habitId: payload.habitId ?? '',
          kind,
        },
        actions,
      }

      await reg.showNotification(payload.title, options)
      return true
    } catch {
      // Fall back to standard Notification constructor below
    }
  }

  try {
    const n = new Notification(payload.title, {
      body: payload.body,
      icon: '/pwa-192x192.png',
      tag: payload.tag,
    })
    n.onclick = () => {
      window.focus()
      n.close()
    }
    return true
  } catch {
    return false
  }
}

export function scheduleSwTimerNotification(payload: {
  timerId: string
  endTimeMs: number
  title: string
  body: string
  habitId: string
  tag: string
}) {
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return
  navigator.serviceWorker.controller?.postMessage({
    type: 'SCHEDULE_TIMER_NOTIFICATION',
    payload,
  })
}

export function cancelSwTimerNotification(timerId: string) {
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return
  navigator.serviceWorker.controller?.postMessage({
    type: 'CANCEL_TIMER_NOTIFICATION',
    payload: { timerId },
  })
}

export function subscribeToNotificationActions(onCompleteHabit: (habitId: string) => void): () => void {
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) {
    return () => {}
  }

  const handler = (event: MessageEvent) => {
    const data = event.data as { type?: string; habitId?: string } | null
    if (data?.type === 'COMPLETE_HABIT_FROM_NOTIFICATION' && data.habitId) {
      onCompleteHabit(data.habitId)
    }
  }

  navigator.serviceWorker.addEventListener('message', handler)
  return () => {
    navigator.serviceWorker.removeEventListener('message', handler)
  }
}

export function playTimerChime() {
  if (typeof window === 'undefined') return
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!AudioCtx) return

    const ctx = new AudioCtx()
    const now = ctx.currentTime

    const notes = [587.33, 880, 1174.66] // D5 -> A5 -> D6 soft chord
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.setValueAtTime(freq, now + i * 0.11)
      gain.gain.setValueAtTime(0.0001, now + i * 0.11)
      gain.gain.exponentialRampToValueAtTime(0.08, now + i * 0.11 + 0.03)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.11 + 0.55)
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(now + i * 0.11)
      osc.stop(now + i * 0.11 + 0.6)
    })

    window.setTimeout(() => {
      void ctx.close().catch(() => {})
    }, 1200)
  } catch {
    // Audio playback blocked or unavailable
  }
}
