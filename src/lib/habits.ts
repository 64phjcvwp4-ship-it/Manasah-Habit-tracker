import { VALIDATION_LIMITS } from '../firebase'

export const HABIT_CATEGORIES = ['Mindfulness', 'Focus', 'Fitness', 'Reflection', 'Other'] as const
export type HabitCategory = (typeof HABIT_CATEGORIES)[number]

export type Habit = {
  id: string
  name: string
  category: HabitCategory
  streak: number
  streakFreeze: number
  frozenToday?: boolean
  completedToday: boolean
  history: boolean[] // last 7 days
  completedDates?: string[] // sorted unique YYYY-MM-DD keys (up to 366 days)
  targetDaysPerWeek?: number // flexible weekly goal (1..7, default 7)
  notes: string[]
  tags: string[]
  lastActiveDate: string // YYYY-MM-DD
  reminderTime?: string // 24h HH:mm or empty string
  color: string
}

export const HABIT_PALETTE = ['#a78bfa', '#34d399', '#f472b6', '#fbbf24', '#60a5fa', '#fb923c']

export const WEEKLY_TARGET_OPTIONS = [
  { value: 7, label: 'Daily (7d/wk)' },
  { value: 6, label: '6 days / week' },
  { value: 5, label: '5 days / week' },
  { value: 4, label: '4 days / week' },
  { value: 3, label: '3 days / week' },
  { value: 2, label: '2 days / week' },
  { value: 1, label: '1 day / week' },
] as const

export function getTodayDateKey(date: Date = new Date()): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function parseDateKeyToUtcMs(dateKey: string): number | null {
  if (!VALIDATION_LIMITS.DATE_KEY_PATTERN.test(dateKey)) return null
  const [y, m, d] = dateKey.split('-').map(Number)
  return Date.UTC(y, m - 1, d)
}

export function addDaysToDateKey(dateKey: string, deltaDays: number): string {
  const baseMs = parseDateKeyToUtcMs(dateKey)
  if (baseMs === null) return getTodayDateKey()
  const dt = new Date(baseMs + deltaDays * 86_400_000)
  const y = dt.getUTCFullYear()
  const m = String(dt.getUTCMonth() + 1).padStart(2, '0')
  const d = String(dt.getUTCDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function diffCalendarDays(fromKey: string, toKey: string): number {
  const fromUtc = parseDateKeyToUtcMs(fromKey)
  const toUtc = parseDateKeyToUtcMs(toKey)
  if (fromUtc === null || toUtc === null) return 0
  return Math.round((toUtc - fromUtc) / 86_400_000)
}

/**
 * Returns the YYYY-MM-DD key for the Monday of the week containing `dateKey`.
 */
export function getWeekStartDateKey(dateKey: string): string {
  const ms = parseDateKeyToUtcMs(dateKey)
  if (ms === null) return getWeekStartDateKey(getTodayDateKey())
  const dt = new Date(ms)
  const day = dt.getUTCDay() // 0 = Sun, 1 = Mon, ...
  const diffToMonday = day === 0 ? -6 : 1 - day
  return addDaysToDateKey(dateKey, diffToMonday)
}

export function sanitizeWeeklyTarget(raw: unknown): number {
  if (typeof raw !== 'number' || !Number.isFinite(raw)) {
    return VALIDATION_LIMITS.MAX_WEEKLY_TARGET
  }
  return Math.min(
    VALIDATION_LIMITS.MAX_WEEKLY_TARGET,
    Math.max(VALIDATION_LIMITS.MIN_WEEKLY_TARGET, Math.round(raw))
  )
}

export function sanitizeCompletedDates(raw: unknown): string[] {
  if (!Array.isArray(raw)) return []
  const unique = new Set<string>()
  for (const item of raw) {
    if (typeof item === 'string' && VALIDATION_LIMITS.DATE_KEY_PATTERN.test(item)) {
      unique.add(item)
    }
  }
  const sorted = Array.from(unique).sort()
  if (sorted.length > VALIDATION_LIMITS.MAX_COMPLETED_DATES) {
    return sorted.slice(sorted.length - VALIDATION_LIMITS.MAX_COMPLETED_DATES)
  }
  return sorted
}

export function deriveCompletedDatesFromHistory(
  history: boolean[],
  anchorDateKey: string
): string[] {
  const dates: string[] = []
  for (let i = 0; i < history.length; i++) {
    if (history[i]) {
      const offset = i - (history.length - 1)
      dates.push(addDaysToDateKey(anchorDateKey, offset))
    }
  }
  return sanitizeCompletedDates(dates)
}

export function toggleDateInCompletedDates(
  dates: string[] | undefined,
  dateKey: string,
  completed: boolean
): string[] {
  const set = new Set(sanitizeCompletedDates(dates ?? []))
  if (completed) {
    set.add(dateKey)
  } else {
    set.delete(dateKey)
  }
  return sanitizeCompletedDates(Array.from(set))
}

export function getHabitWeeklyTarget(habit: Pick<Habit, 'targetDaysPerWeek'>): number {
  return sanitizeWeeklyTarget(habit.targetDaysPerWeek)
}

export function getHabitCompletedInWeek(
  habit: Pick<Habit, 'completedDates' | 'history' | 'lastActiveDate' | 'completedToday'>,
  referenceDateKey: string = getTodayDateKey()
): number {
  const weekStart = getWeekStartDateKey(referenceDateKey)
  const weekEnd = addDaysToDateKey(weekStart, 6)
  const dates = sanitizeCompletedDates(habit.completedDates)

  if (dates.length > 0) {
    let count = 0
    for (const d of dates) {
      if (d >= weekStart && d <= weekEnd) {
        count += 1
      }
    }
    return count
  }

  // Fallback for legacy records lacking completedDates
  const anchor = VALIDATION_LIMITS.DATE_KEY_PATTERN.test(habit.lastActiveDate)
    ? habit.lastActiveDate
    : referenceDateKey
  let count = 0
  for (let i = 0; i < habit.history.length; i++) {
    if (!habit.history[i]) continue
    const key = addDaysToDateKey(anchor, i - (habit.history.length - 1))
    if (key >= weekStart && key <= weekEnd) {
      count += 1
    }
  }
  return count
}

export function formatWeeklyTargetLabel(targetDaysPerWeek?: number): string {
  const target = sanitizeWeeklyTarget(targetDaysPerWeek)
  return target >= 7 ? 'Daily' : `${target}x/wk`
}

export function rolloverHabitToToday(
  habit: Habit,
  todayKey: string = getTodayDateKey()
): { habit: Habit; changed: boolean } {
  const lastDate = VALIDATION_LIMITS.DATE_KEY_PATTERN.test(habit.lastActiveDate)
    ? habit.lastActiveDate
    : todayKey

  const delta = diffCalendarDays(lastDate, todayKey)
  if (delta <= 0) {
    if (habit.lastActiveDate === lastDate) {
      return { habit, changed: false }
    }
    return { habit: { ...habit, lastActiveDate: lastDate }, changed: true }
  }

  const shift = Math.min(VALIDATION_LIMITS.HISTORY_DAYS, delta)
  const nextHistory = [
    ...habit.history.slice(shift),
    ...Array.from({ length: shift }, () => false),
  ]

  const target = getHabitWeeklyTarget(habit)
  let keptStreak = false

  if (target >= 7) {
    keptStreak = delta === 1 && (habit.completedToday || Boolean(habit.frozenToday))
  } else {
    // Flexible weekly schedule: keep streak within the same Mon-Sun week,
    // or across a single week boundary when the prior week met its weekly target
    // (or had a freeze / completion on the immediate prior day).
    const lastWeekStart = getWeekStartDateKey(lastDate)
    const todayWeekStart = getWeekStartDateKey(todayKey)
    const weekDiffDays = diffCalendarDays(lastWeekStart, todayWeekStart)

    if (weekDiffDays === 0) {
      keptStreak = habit.streak > 0
    } else if (weekDiffDays === 7) {
      const priorWeekDone = getHabitCompletedInWeek(habit, lastDate)
      const yesterdayProtected = delta === 1 && (habit.completedToday || Boolean(habit.frozenToday))
      keptStreak = habit.streak > 0 && (priorWeekDone >= target || yesterdayProtected)
    }
  }

  const nextStreak = keptStreak ? habit.streak : 0

  return {
    habit: {
      ...habit,
      completedToday: false,
      frozenToday: false,
      streak: nextStreak,
      history: nextHistory,
      lastActiveDate: todayKey,
    },
    changed: true,
  }
}

function buildDemoCompletedDates(
  todayKey: string,
  history: boolean[],
  patternSeed: number,
  targetDaysPerWeek: number
): string[] {
  const set = new Set<string>()
  // Populate historical 16-week (112-day) window prior to the last 7 days deterministically
  for (let daysAgo = 111; daysAgo >= 7; daysAgo--) {
    const hash = (daysAgo * 31 + patternSeed * 17) % 10
    const threshold = targetDaysPerWeek >= 7 ? 7 : targetDaysPerWeek >= 5 ? 6 : 5
    if (hash <= threshold) {
      set.add(addDaysToDateKey(todayKey, -daysAgo))
    }
  }
  // Ensure the last 7 days match `history` strictly
  for (let idx = 0; idx < history.length; idx++) {
    const offset = idx - (history.length - 1)
    const key = addDaysToDateKey(todayKey, offset)
    if (history[idx]) set.add(key)
    else set.delete(key)
  }
  return sanitizeCompletedDates(Array.from(set))
}

export function getDefaultHabits(todayKey: string = getTodayDateKey()): Habit[] {
  const h1History = [true, true, true, false, true, true, true]
  const h2History = [true, true, false, true, true, true, true]
  const h3History = [true, true, true, true, true, true, false]
  const h4History = [true, false, true, true, true, true, true]

  return [
    {
      id: '1',
      name: 'Morning meditation',
      category: 'Mindfulness',
      streak: 12,
      streakFreeze: 2,
      frozenToday: false,
      completedToday: false,
      history: h1History,
      completedDates: buildDemoCompletedDates(todayKey, h1History, 1, 7),
      targetDaysPerWeek: 7,
      notes: ['10 min breath focus before coffee'],
      tags: ['morning', 'calm'],
      lastActiveDate: todayKey,
      color: '#a78bfa',
    },
    {
      id: '2',
      name: 'Deep work block',
      category: 'Focus',
      streak: 5,
      streakFreeze: 1,
      frozenToday: false,
      completedToday: true,
      history: h2History,
      completedDates: buildDemoCompletedDates(todayKey, h2History, 2, 5),
      targetDaysPerWeek: 5,
      notes: [],
      tags: ['morning', 'deep-work'],
      lastActiveDate: todayKey,
      color: '#34d399',
    },
    {
      id: '3',
      name: 'Evening journal',
      category: 'Reflection',
      streak: 21,
      streakFreeze: 2,
      frozenToday: false,
      completedToday: false,
      history: h3History,
      completedDates: buildDemoCompletedDates(todayKey, h3History, 3, 7),
      targetDaysPerWeek: 7,
      notes: [],
      tags: ['evening', 'clarity'],
      lastActiveDate: todayKey,
      color: '#f472b6',
    },
    {
      id: '4',
      name: 'Move / train',
      category: 'Fitness',
      streak: 8,
      streakFreeze: 1,
      frozenToday: false,
      completedToday: false,
      history: h4History,
      completedDates: buildDemoCompletedDates(todayKey, h4History, 4, 4),
      targetDaysPerWeek: 4,
      notes: [],
      tags: ['energy', 'health'],
      lastActiveDate: todayKey,
      color: '#fbbf24',
    },
  ]
}

const DEFAULT_CATEGORY_BY_ID: Record<string, HabitCategory> = {
  '1': 'Mindfulness',
  '2': 'Focus',
  '3': 'Reflection',
  '4': 'Fitness',
}

export function normalizeTag(raw: string): string {
  return raw
    .trim()
    .replace(/^#+/, '')
    .replace(/\s+/g, ' ')
    .slice(0, VALIDATION_LIMITS.MAX_TAG_LENGTH)
    .trim()
}

export function sanitizeTags(rawTags: unknown): string[] {
  if (!Array.isArray(rawTags)) return []
  const seen = new Set<string>()
  const result: string[] = []
  for (const item of rawTags) {
    if (typeof item !== 'string') continue
    const normalized = normalizeTag(item)
    if (!normalized) continue
    const key = normalized.toLowerCase()
    if (seen.has(key)) continue
    seen.add(key)
    result.push(normalized)
    if (result.length >= VALIDATION_LIMITS.MAX_TAGS_COUNT) break
  }
  return result
}

export function normalizeReminderTime(raw: unknown): string {
  if (typeof raw !== 'string') return ''
  const trimmed = raw.trim()
  if (!trimmed) return ''
  return VALIDATION_LIMITS.REMINDER_TIME_PATTERN.test(trimmed) ? trimmed : ''
}

export function formatReminderTime(time24?: string): string {
  const normalized = normalizeReminderTime(time24)
  if (!normalized) return ''
  const [hhStr, mmStr] = normalized.split(':')
  const hh = Number(hhStr)
  const period = hh >= 12 ? 'PM' : 'AM'
  const hour12 = hh % 12 === 0 ? 12 : hh % 12
  return `${hour12}:${mmStr} ${period}`
}

export function sanitizeHabit(
  raw: Partial<Habit> & { id: string; name: string },
  index = 0,
  todayKey: string = getTodayDateKey()
): Habit {
  const safeId =
    typeof raw.id === 'string' &&
    raw.id.length >= 1 &&
    raw.id.length <= 128 &&
    VALIDATION_LIMITS.OWNER_ID_PATTERN.test(raw.id)
      ? raw.id
      : crypto.randomUUID()

  const safeName =
    (raw.name || 'Untitled habit')
      .trim()
      .slice(0, VALIDATION_LIMITS.MAX_HABIT_NAME_LENGTH) || 'Untitled habit'

  const safeCategory: HabitCategory =
    raw.category && HABIT_CATEGORIES.includes(raw.category as HabitCategory)
      ? (raw.category as HabitCategory)
      : DEFAULT_CATEGORY_BY_ID[safeId] ?? 'Other'

  const safeStreak =
    typeof raw.streak === 'number' && Number.isFinite(raw.streak)
      ? Math.min(10000, Math.max(0, Math.round(raw.streak)))
      : 0

  const safeFreeze =
    typeof raw.streakFreeze === 'number' && Number.isFinite(raw.streakFreeze)
      ? Math.min(10, Math.max(0, Math.round(raw.streakFreeze)))
      : 1

  const safeHistory =
    Array.isArray(raw.history) && raw.history.length === VALIDATION_LIMITS.HISTORY_DAYS
      ? raw.history.map(Boolean)
      : [false, false, false, false, false, false, false]

  const safeNotes = Array.isArray(raw.notes)
    ? raw.notes
        .filter((n): n is string => typeof n === 'string')
        .map(n => n.trim().slice(0, VALIDATION_LIMITS.MAX_NOTE_LENGTH))
        .filter(n => n.length > 0)
        .slice(0, VALIDATION_LIMITS.MAX_NOTES_COUNT)
    : []

  const safeTags = sanitizeTags(raw.tags)

  const safeDate =
    typeof raw.lastActiveDate === 'string' && VALIDATION_LIMITS.DATE_KEY_PATTERN.test(raw.lastActiveDate)
      ? raw.lastActiveDate
      : todayKey

  const safeTargetDaysPerWeek = sanitizeWeeklyTarget(raw.targetDaysPerWeek)

  const parsedCompletedDates = sanitizeCompletedDates(raw.completedDates)
  const completedSet = new Set(parsedCompletedDates)
  // Keep today's completion in sync with completedToday
  const derivedFromHistory = deriveCompletedDatesFromHistory(safeHistory, safeDate)
  if (parsedCompletedDates.length === 0) {
    for (const d of derivedFromHistory) completedSet.add(d)
  }
  if (raw.completedToday) {
    completedSet.add(safeDate)
  } else if (parsedCompletedDates.length > 0 && raw.completedToday === false) {
    completedSet.delete(safeDate)
  }
  const safeCompletedDates = sanitizeCompletedDates(Array.from(completedSet))

  const safeReminderTime = normalizeReminderTime(raw.reminderTime)

  const safeColor =
    typeof raw.color === 'string' && VALIDATION_LIMITS.HEX_COLOR_PATTERN.test(raw.color)
      ? raw.color
      : HABIT_PALETTE[index % HABIT_PALETTE.length]

  return {
    id: safeId,
    name: safeName,
    category: safeCategory,
    streak: safeStreak,
    streakFreeze: safeFreeze,
    frozenToday: Boolean(raw.frozenToday),
    completedToday: Boolean(raw.completedToday),
    history: safeHistory,
    completedDates: safeCompletedDates,
    targetDaysPerWeek: safeTargetDaysPerWeek,
    notes: safeNotes,
    tags: safeTags,
    lastActiveDate: safeDate,
    reminderTime: safeReminderTime,
    color: safeColor,
  }
}

export function loadLocalHabits(): Habit[] {
  const todayKey = getTodayDateKey()
  try {
    const raw = localStorage.getItem('moxie-habits')
    if (raw) {
      const parsed = JSON.parse(raw) as Array<Partial<Habit> & { id: string; name: string }>
      if (Array.isArray(parsed) && parsed.length > 0) {
        let anyChanged = false
        const rolled = parsed.map((h, i) => {
          const sanitized = sanitizeHabit(h, i, todayKey)
          const res = rolloverHabitToToday(sanitized, todayKey)
          if (res.changed) anyChanged = true
          return res.habit
        })
        if (anyChanged) {
          saveLocalHabits(rolled)
        }
        return rolled
      }
    }
  } catch {
    // ignore corrupted local storage
  }
  return getDefaultHabits(todayKey)
}

export function saveLocalHabits(habits: Habit[]) {
  try {
    localStorage.setItem('moxie-habits', JSON.stringify(habits))
  } catch {
    // ignore storage quota failures
  }
}
