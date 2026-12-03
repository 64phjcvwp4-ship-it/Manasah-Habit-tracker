import { auth } from '../firebase'
import { normalizeReminderTime, type Habit } from './habits'

const PUSH_SESSION_STORAGE_KEY = 'maloxie-push-session'

interface StoredPushSession {
  subscriptionId: string
  deviceToken: string
  publicKey: string
}

function loadPushSession(): StoredPushSession | null {
  try {
    const raw = localStorage.getItem(PUSH_SESSION_STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<StoredPushSession>
    if (
      typeof parsed.subscriptionId === 'string' &&
      typeof parsed.deviceToken === 'string' &&
      typeof parsed.publicKey === 'string'
    ) {
      return parsed as StoredPushSession
    }
  } catch {
    // ignore corrupted session
  }
  return null
}

function savePushSession(session: StoredPushSession | null) {
  try {
    if (!session) {
      localStorage.removeItem(PUSH_SESSION_STORAGE_KEY)
    } else {
      localStorage.setItem(PUSH_SESSION_STORAGE_KEY, JSON.stringify(session))
    }
  } catch {
    // ignore storage errors
  }
}

export function isWebPushSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    'serviceWorker' in navigator &&
    'PushManager' in window &&
    'Notification' in window
  )
}

function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4)
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/')
  const rawData = window.atob(base64)
  const outputArray = new Uint8Array(new ArrayBuffer(rawData.length))
  for (let i = 0; i < rawData.length; i++) {
    outputArray[i] = rawData.charCodeAt(i)
  }
  return outputArray
}

function arrayBufferToBase64Url(buf: ArrayBuffer | null): string {
  if (!buf) return ''
  const bytes = new Uint8Array(buf)
  let binary = ''
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i])
  }
  return window.btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

async function getAuthHeaders(): Promise<Record<string, string>> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  }
  try {
    const current = auth.currentUser
    if (current && current.emailVerified) {
      const idToken = await current.getIdToken()
      headers.Authorization = `Bearer ${idToken}`
    }
  } catch {
    // fall back to device token auth
  }
  return headers
}

async function getReadySwRegistration(timeoutMs = 1500): Promise<ServiceWorkerRegistration | null> {
  if (!isWebPushSupported()) return null
  try {
    const existing = await navigator.serviceWorker.getRegistration()
    if (existing?.active) return existing
    return await Promise.race<ServiceWorkerRegistration | null>([
      navigator.serviceWorker.ready,
      new Promise<null>(resolve => window.setTimeout(() => resolve(null), timeoutMs)),
    ])
  } catch {
    return null
  }
}

function serializeReminders(habits: Habit[]) {
  return habits
    .filter(h => Boolean(normalizeReminderTime(h.reminderTime)))
    .map(h => ({
      id: h.id,
      name: h.name,
      category: h.category,
      reminderTime: normalizeReminderTime(h.reminderTime),
      completedToday: Boolean(h.completedToday),
      frozenToday: Boolean(h.frozenToday),
      streak: h.streak,
    }))
}

export async function fetchVapidPublicKey(): Promise<string | null> {
  try {
    const res = await fetch('/api/push/vapid-public-key', { cache: 'no-store' })
    if (!res.ok) return null
    const data = (await res.json()) as { publicKey?: unknown }
    return typeof data.publicKey === 'string' && data.publicKey.length > 16 ? data.publicKey : null
  } catch {
    return null
  }
}

export async function getActiveBrowserPushSubscription(): Promise<PushSubscription | null> {
  const reg = await getReadySwRegistration()
  if (!reg?.pushManager) return null
  try {
    return await reg.pushManager.getSubscription()
  } catch {
    return null
  }
}

export async function subscribeBrowserToWebPush(habits: Habit[]): Promise<{
  subscribed: boolean
  reason?: string
}> {
  if (!isWebPushSupported()) {
    return { subscribed: false, reason: 'Push messaging is not supported in this browser.' }
  }
  if (Notification.permission !== 'granted') {
    return { subscribed: false, reason: 'Notification permission is required.' }
  }

  const reg = await getReadySwRegistration(3000)
  if (!reg?.pushManager) {
    return { subscribed: false, reason: 'Service worker is still initializing.' }
  }

  const publicKey = await fetchVapidPublicKey()
  if (!publicKey) {
    return { subscribed: false, reason: 'Could not reach push server.' }
  }

  try {
    let sub = await reg.pushManager.getSubscription()
    if (sub) {
      const existingKey = arrayBufferToBase64Url(sub.options?.applicationServerKey ?? null)
      if (existingKey && existingKey !== publicKey) {
        await sub.unsubscribe().catch(() => {})
        sub = null
      }
    }

    if (!sub) {
      sub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(publicKey),
      })
    }

    const headers = await getAuthHeaders()
    const res = await fetch('/api/push/subscribe', {
      method: 'POST',
      headers,
      body: JSON.stringify({
        subscription: sub.toJSON(),
        tzOffsetMinutes: new Date().getTimezoneOffset(),
        reminders: serializeReminders(habits),
      }),
    })

    if (!res.ok) {
      return { subscribed: false, reason: 'Failed to register push subscription.' }
    }

    const data = (await res.json()) as { subscriptionId?: string; deviceToken?: string }
    if (data.subscriptionId && data.deviceToken) {
      savePushSession({
        subscriptionId: data.subscriptionId,
        deviceToken: data.deviceToken,
        publicKey,
      })
    }

    return { subscribed: true }
  } catch {
    return { subscribed: false, reason: 'Browser push subscription was blocked or unavailable.' }
  }
}

export async function syncPushRemindersWithServer(habits: Habit[]): Promise<boolean> {
  if (!isWebPushSupported() || Notification.permission !== 'granted') return false
  const session = loadPushSession()
  if (!session) {
    const existing = await getActiveBrowserPushSubscription()
    if (!existing) return false
    const res = await subscribeBrowserToWebPush(habits)
    return res.subscribed
  }

  try {
    const headers = await getAuthHeaders()
    headers['X-Push-Token'] = session.deviceToken
    const res = await fetch('/api/push/schedule', {
      method: 'PUT',
      headers,
      body: JSON.stringify({
        subscriptionId: session.subscriptionId,
        tzOffsetMinutes: new Date().getTimezoneOffset(),
        reminders: serializeReminders(habits),
      }),
    })

    if (res.status === 404 || res.status === 403) {
      // Server restarted or session rotated — re-register seamlessly using active browser sub
      const reSub = await subscribeBrowserToWebPush(habits)
      return reSub.subscribed
    }

    return res.ok
  } catch {
    return false
  }
}

export async function triggerServerTestPush(habit?: Habit): Promise<boolean> {
  const session = loadPushSession()
  if (!session) return false
  try {
    const headers = await getAuthHeaders()
    headers['X-Push-Token'] = session.deviceToken
    const res = await fetch('/api/push/test', {
      method: 'POST',
      headers,
      body: JSON.stringify({
        subscriptionId: session.subscriptionId,
        habitId: habit?.id,
        habitName: habit?.name,
        category: habit?.category,
      }),
    })
    return res.ok
  } catch {
    return false
  }
}

export async function unsubscribeBrowserFromWebPush(): Promise<void> {
  const session = loadPushSession()
  const sub = await getActiveBrowserPushSubscription()
  if (sub) {
    await sub.unsubscribe().catch(() => {})
  }
  if (session) {
    try {
      const headers = await getAuthHeaders()
      headers['X-Push-Token'] = session.deviceToken
      await fetch('/api/push/unsubscribe', {
        method: 'DELETE',
        headers,
        body: JSON.stringify({ subscriptionId: session.subscriptionId }),
      })
    } catch {
      // ignore network failure on unsubscribe
    }
  }
  savePushSession(null)
}
