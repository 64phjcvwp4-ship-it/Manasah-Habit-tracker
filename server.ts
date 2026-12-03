import crypto from 'node:crypto'
import fs from 'node:fs'
import { createRequire } from 'node:module'
import net from 'node:net'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import express, { type Request, type Response } from 'express'
import { getApp, getApps, initializeApp } from 'firebase-admin/app'
import { getAuth } from 'firebase-admin/auth'
import type webpushType from 'web-push'

const require = createRequire(import.meta.url)
const webpush = require('web-push') as typeof webpushType

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const PORT = Number(process.env.PORT) || 3000

const firebaseConfigPath = path.resolve(__dirname, 'firebase-applet-config.json')
let firebaseProjectId = ''
try {
  const parsed = JSON.parse(fs.readFileSync(firebaseConfigPath, 'utf8')) as { projectId?: string }
  if (parsed.projectId && parsed.projectId !== 'remixed-project-id') {
    firebaseProjectId = parsed.projectId
  }
} catch {
  // ignore missing config
}

const adminApp = firebaseProjectId
  ? getApps().length > 0
    ? getApp()
    : initializeApp({ projectId: firebaseProjectId })
  : null

function resolveVapidKeys() {
  const envPublic = process.env.VAPID_PUBLIC_KEY?.trim()
  const envPrivate = process.env.VAPID_PRIVATE_KEY?.trim()
  const subject = process.env.VAPID_SUBJECT?.trim() || 'mailto:notifications@maloxie.app'

  if (envPublic && envPrivate) {
    return { publicKey: envPublic, privateKey: envPrivate, subject }
  }
  const generated = webpush.generateVAPIDKeys()
  return {
    publicKey: generated.publicKey,
    privateKey: generated.privateKey,
    subject,
  }
}

const vapid = resolveVapidKeys()
webpush.setVapidDetails(vapid.subject, vapid.publicKey, vapid.privateKey)

// Ephemeral HMAC key for verifying non-signed-in subscription device tokens in this process
const hmacSecret = crypto.randomBytes(32)

function signSubscriptionToken(subscriptionId: string, ownerKey: string): string {
  return crypto.createHmac('sha256', hmacSecret).update(`${subscriptionId}:${ownerKey}`).digest('base64url')
}

function verifySubscriptionToken(subscriptionId: string, ownerKey: string, token: string): boolean {
  if (!token || typeof token !== 'string') return false
  const expected = signSubscriptionToken(subscriptionId, ownerKey)
  const a = Buffer.from(expected)
  const b = Buffer.from(token)
  if (a.length !== b.length) return false
  return crypto.timingSafeEqual(a, b)
}

interface PushSubscriptionPayload {
  endpoint: string
  keys: {
    p256dh: string
    auth: string
  }
}

interface ReminderScheduleItem {
  id: string
  name: string
  category: string
  reminderTime: string
  completedToday: boolean
  frozenToday: boolean
  streak: number
}

interface StoredPushRecord {
  id: string
  ownerKey: string
  subscription: PushSubscriptionPayload
  tzOffsetMinutes: number
  reminders: ReminderScheduleItem[]
  firedKeys: Set<string>
  updatedAt: number
}

const pushStore = new Map<string, StoredPushRecord>()
const REMINDER_TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/
const HABIT_ID_RE = /^[a-zA-Z0-9_-]{1,128}$/
const BASE64URL_RE = /^[A-Za-z0-9_-]+={0,2}$/

function isSafePushEndpoint(raw: unknown): raw is string {
  if (typeof raw !== 'string' || raw.length < 16 || raw.length > 1024) return false
  let parsed: URL
  try {
    parsed = new URL(raw)
  } catch {
    return false
  }
  if (parsed.protocol !== 'https:') return false
  const host = parsed.hostname.toLowerCase()
  if (!host || net.isIP(host) !== 0) return false
  if (
    host === 'localhost' ||
    host.endsWith('.local') ||
    host.endsWith('.internal') ||
    host.endsWith('.localhost')
  ) {
    return false
  }
  return host.includes('.')
}

function parsePushSubscription(raw: unknown): PushSubscriptionPayload | null {
  if (!raw || typeof raw !== 'object') return null
  const candidate = raw as { endpoint?: unknown; keys?: { p256dh?: unknown; auth?: unknown } }
  if (!isSafePushEndpoint(candidate.endpoint)) return null
  const p256dh = candidate.keys?.p256dh
  const auth = candidate.keys?.auth
  if (
    typeof p256dh !== 'string' ||
    p256dh.length < 16 ||
    p256dh.length > 256 ||
    !BASE64URL_RE.test(p256dh)
  ) {
    return null
  }
  if (
    typeof auth !== 'string' ||
    auth.length < 8 ||
    auth.length > 128 ||
    !BASE64URL_RE.test(auth)
  ) {
    return null
  }
  return {
    endpoint: candidate.endpoint,
    keys: { p256dh, auth },
  }
}

function sanitizeReminders(raw: unknown): ReminderScheduleItem[] {
  if (!Array.isArray(raw)) return []
  const items: ReminderScheduleItem[] = []
  for (const entry of raw.slice(0, 50)) {
    if (!entry || typeof entry !== 'object') continue
    const r = entry as Record<string, unknown>
    if (typeof r.id !== 'string' || !HABIT_ID_RE.test(r.id)) continue
    if (typeof r.name !== 'string') continue
    const cleanName = r.name.trim().slice(0, 80)
    if (!cleanName) continue
    if (typeof r.reminderTime !== 'string' || !REMINDER_TIME_RE.test(r.reminderTime.trim())) continue
    const cleanCategory =
      typeof r.category === 'string' && r.category.trim().length > 0
        ? r.category.trim().slice(0, 32)
        : 'Habit'
    const streak =
      typeof r.streak === 'number' && Number.isFinite(r.streak)
        ? Math.min(10000, Math.max(0, Math.round(r.streak)))
        : 0

    items.push({
      id: r.id,
      name: cleanName,
      category: cleanCategory,
      reminderTime: r.reminderTime.trim(),
      completedToday: Boolean(r.completedToday),
      frozenToday: Boolean(r.frozenToday),
      streak,
    })
  }
  return items
}

function sanitizeTzOffsetMinutes(raw: unknown): number {
  if (typeof raw !== 'number' || !Number.isFinite(raw)) return 0
  return Math.min(840, Math.max(-840, Math.round(raw)))
}

function hashEndpoint(endpoint: string): string {
  return crypto.createHash('sha256').update(endpoint).digest('hex').slice(0, 32)
}

async function resolveCallerAuth(req: Request): Promise<{ ok: true; uid: string | null } | { ok: false }> {
  const authHeader = req.headers.authorization
  if (!authHeader) return { ok: true, uid: null }
  if (!authHeader.startsWith('Bearer ')) return { ok: false }
  const token = authHeader.slice(7).trim()
  if (!token || !adminApp) return { ok: false }
  try {
    const decoded = await getAuth(adminApp).verifyIdToken(token)
    if (!decoded.uid) return { ok: false }
    return { ok: true, uid: decoded.uid }
  } catch {
    return { ok: false }
  }
}

function authorizeRecordAccess(
  req: Request,
  record: StoredPushRecord,
  callerUid: string | null
): boolean {
  if (callerUid) {
    return record.ownerKey === `uid:${callerUid}`
  }
  const deviceToken = req.header('x-push-token') ?? ''
  return verifySubscriptionToken(record.id, record.ownerKey, deviceToken)
}

function getLocalClockForOffset(tzOffsetMinutes: number): { dateKey: string; minutesOfDay: number } {
  // Date.getTimezoneOffset() returns UTC minus local time in minutes
  const localMs = Date.now() - tzOffsetMinutes * 60_000
  const d = new Date(localMs)
  const y = d.getUTCFullYear()
  const m = String(d.getUTCMonth() + 1).padStart(2, '0')
  const day = String(d.getUTCDate()).padStart(2, '0')
  return {
    dateKey: `${y}-${m}-${day}`,
    minutesOfDay: d.getUTCHours() * 60 + d.getUTCMinutes(),
  }
}

function formatTime12(hhmm: string): string {
  const [hhStr, mmStr] = hhmm.split(':')
  const hh = Number(hhStr)
  const period = hh >= 12 ? 'PM' : 'AM'
  const hour12 = hh % 12 === 0 ? 12 : hh % 12
  return `${hour12}:${mmStr} ${period}`
}

async function dispatchDuePushReminders() {
  if (pushStore.size === 0) return

  for (const [subId, record] of pushStore.entries()) {
    if (record.reminders.length === 0) continue
    const { dateKey, minutesOfDay } = getLocalClockForOffset(record.tzOffsetMinutes)

    // Keep firedKeys scoped to today's local date to prevent unbounded growth
    for (const oldKey of record.firedKeys) {
      if (!oldKey.startsWith(`${dateKey}|`)) {
        record.firedKeys.delete(oldKey)
      }
    }

    for (const habit of record.reminders) {
      if (habit.completedToday || habit.frozenToday) continue
      const [hh, mm] = habit.reminderTime.split(':').map(Number)
      const targetMinutes = hh * 60 + mm
      const delta = minutesOfDay - targetMinutes
      if (delta < 0 || delta > 1) continue

      const dedupKey = `${dateKey}|${habit.id}|${habit.reminderTime}`
      if (record.firedKeys.has(dedupKey)) continue
      record.firedKeys.add(dedupKey)

      const timeLabel = formatTime12(habit.reminderTime)
      const streakCopy =
        habit.streak > 0
          ? `${habit.streak}-day streak · Scheduled for ${timeLabel}`
          : `Scheduled for ${timeLabel}`

      const payload = JSON.stringify({
        title: `Time for ${habit.name}`,
        body: `${habit.category} · ${streakCopy}`,
        habitId: habit.id,
        kind: 'reminder',
        tag: `maloxie-${habit.id}-${dateKey}`,
        url: '/#habits',
      })

      try {
        await webpush.sendNotification(record.subscription, payload, { TTL: 900 })
      } catch (err) {
        const statusCode =
          err && typeof err === 'object' && 'statusCode' in err
            ? Number((err as { statusCode?: unknown }).statusCode)
            : 0
        if (statusCode === 404 || statusCode === 410) {
          pushStore.delete(subId)
          break
        }
      }
    }
  }
}

async function startServer() {
  const app = express()
  app.use(express.json({ limit: '64kb' }))

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true })
  })

  app.get('/api/push/vapid-public-key', (_req: Request, res: Response) => {
    res.json({ publicKey: vapid.publicKey })
  })

  app.post('/api/push/subscribe', async (req: Request, res: Response) => {
    const authResult = await resolveCallerAuth(req)
    if (!authResult.ok) {
      res.status(401).json({ error: 'Invalid authentication token.' })
      return
    }

    const body = req.body as {
      subscription?: unknown
      tzOffsetMinutes?: unknown
      reminders?: unknown
    }
    const parsedSub = parsePushSubscription(body?.subscription)
    if (!parsedSub) {
      res.status(400).json({ error: 'Invalid Web Push subscription payload.' })
      return
    }

    const subId = hashEndpoint(parsedSub.endpoint)
    const ownerKey = authResult.uid ? `uid:${authResult.uid}` : `device:${subId}`

    const existing = pushStore.get(subId)
    if (existing && existing.ownerKey !== ownerKey) {
      // Allow reclaiming device-owned endpoint by same verified user or rotating key for same endpoint
      if (authResult.uid && existing.ownerKey.startsWith('uid:')) {
        res.status(403).json({ error: 'Forbidden subscription endpoint.' })
        return
      }
    }

    const tzOffsetMinutes = sanitizeTzOffsetMinutes(body?.tzOffsetMinutes)
    const reminders = sanitizeReminders(body?.reminders)

    pushStore.set(subId, {
      id: subId,
      ownerKey,
      subscription: parsedSub,
      tzOffsetMinutes,
      reminders,
      firedKeys: existing?.firedKeys ?? new Set<string>(),
      updatedAt: Date.now(),
    })

    const deviceToken = signSubscriptionToken(subId, ownerKey)
    res.json({
      ok: true,
      subscriptionId: subId,
      deviceToken,
      scheduledCount: reminders.length,
    })
  })

  app.put('/api/push/schedule', async (req: Request, res: Response) => {
    const authResult = await resolveCallerAuth(req)
    if (!authResult.ok) {
      res.status(401).json({ error: 'Invalid authentication token.' })
      return
    }

    const body = req.body as {
      subscriptionId?: unknown
      tzOffsetMinutes?: unknown
      reminders?: unknown
    }
    if (typeof body?.subscriptionId !== 'string' || !/^[a-f0-9]{32}$/.test(body.subscriptionId)) {
      res.status(400).json({ error: 'Invalid subscriptionId.' })
      return
    }

    const record = pushStore.get(body.subscriptionId)
    if (!record) {
      res.status(404).json({ error: 'Push subscription not found.' })
      return
    }

    if (!authorizeRecordAccess(req, record, authResult.uid)) {
      res.status(403).json({ error: 'Forbidden.' })
      return
    }

    record.tzOffsetMinutes = sanitizeTzOffsetMinutes(body.tzOffsetMinutes)
    record.reminders = sanitizeReminders(body.reminders)
    record.updatedAt = Date.now()

    res.json({
      ok: true,
      scheduledCount: record.reminders.length,
    })
  })

  app.post('/api/push/test', async (req: Request, res: Response) => {
    const authResult = await resolveCallerAuth(req)
    if (!authResult.ok) {
      res.status(401).json({ error: 'Invalid authentication token.' })
      return
    }

    const body = req.body as {
      subscriptionId?: unknown
      habitId?: unknown
      habitName?: unknown
      category?: unknown
    }
    if (typeof body?.subscriptionId !== 'string' || !/^[a-f0-9]{32}$/.test(body.subscriptionId)) {
      res.status(400).json({ error: 'Invalid subscriptionId.' })
      return
    }

    const record = pushStore.get(body.subscriptionId)
    if (!record) {
      res.status(404).json({ error: 'Push subscription not found.' })
      return
    }

    if (!authorizeRecordAccess(req, record, authResult.uid)) {
      res.status(403).json({ error: 'Forbidden.' })
      return
    }

    const habitName =
      typeof body.habitName === 'string' && body.habitName.trim()
        ? body.habitName.trim().slice(0, 80)
        : 'Daily habit'
    const category =
      typeof body.category === 'string' && body.category.trim()
        ? body.category.trim().slice(0, 32)
        : 'Focus'
    const habitId =
      typeof body.habitId === 'string' && HABIT_ID_RE.test(body.habitId) ? body.habitId : ''

    const payload = JSON.stringify({
      title: `Push active: ${habitName}`,
      body: `${category} · Background reminders will fire even when this tab is closed.`,
      habitId,
      kind: 'test',
      tag: `maloxie-push-test-${Date.now()}`,
      url: '/#habits',
    })

    try {
      await webpush.sendNotification(record.subscription, payload, { TTL: 120 })
      res.json({ ok: true })
    } catch (err) {
      const statusCode =
        err && typeof err === 'object' && 'statusCode' in err
          ? Number((err as { statusCode?: unknown }).statusCode)
          : 0
      if (statusCode === 404 || statusCode === 410) {
        pushStore.delete(record.id)
        res.status(410).json({ error: 'Push subscription expired; please re-subscribe.' })
        return
      }
      res.status(502).json({ error: 'Push service rejected notification delivery.' })
    }
  })

  app.delete('/api/push/unsubscribe', async (req: Request, res: Response) => {
    const authResult = await resolveCallerAuth(req)
    if (!authResult.ok) {
      res.status(401).json({ error: 'Invalid authentication token.' })
      return
    }

    const body = req.body as { subscriptionId?: unknown }
    if (typeof body?.subscriptionId !== 'string' || !/^[a-f0-9]{32}$/.test(body.subscriptionId)) {
      res.status(400).json({ error: 'Invalid subscriptionId.' })
      return
    }

    const record = pushStore.get(body.subscriptionId)
    if (!record) {
      res.json({ ok: true })
      return
    }

    if (!authorizeRecordAccess(req, record, authResult.uid)) {
      res.status(403).json({ error: 'Forbidden.' })
      return
    }

    pushStore.delete(record.id)
    res.json({ ok: true })
  })

  const schedulerTimer = setInterval(() => {
    void dispatchDuePushReminders()
  }, 20_000)
  schedulerTimer.unref()

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite')
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    })
    app.use(vite.middlewares)
  } else {
    const distDir = path.resolve(__dirname, 'dist')
    app.use(express.static(distDir))
    app.use((_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'))
    })
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Maloxie server listening on http://0.0.0.0:${PORT}`)
  })
}

void startServer()
