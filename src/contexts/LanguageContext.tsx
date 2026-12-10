import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import {
  detectInitialLanguage,
  getLanguageOption,
  LANGUAGE_STORAGE_KEY,
  TRANSLATIONS,
  type LanguageOption,
  type SupportedLanguage,
  type TranslationDictionary,
} from '../i18n/translations'
import {
  normalizeReminderTime,
  parseDateKeyToUtcMs,
  sanitizeWeeklyTarget,
} from '../lib/habits'

interface LanguageContextValue {
  lang: SupportedLanguage
  languageOption: LanguageOption
  locale: string
  t: TranslationDictionary
  setLang: (next: SupportedLanguage) => void
  translateCategory: (category: string) => string
  formatWeeklyTarget: (targetDaysPerWeek?: number) => string
  formatWeeklyTargetOption: (targetDaysPerWeek: number) => string
  formatTime: (time24?: string) => string
  formatMonthDay: (date: Date) => string
  formatMonthShort: (dateUtc: Date) => string
  formatMonthYear: (year: number, monthIndex: number) => string
  formatHumanDateKey: (dateKey: string) => string
  formatWeekdayShort: (date: Date) => string
  getMondayFirstWeekdayHeaders: () => string[]
}

const LanguageContext = createContext<LanguageContextValue | null>(null)

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<SupportedLanguage>(() => detectInitialLanguage())

  const setLang = useCallback((next: SupportedLanguage) => {
    setLangState(next)
    try {
      localStorage.setItem(LANGUAGE_STORAGE_KEY, next)
    } catch {
      // ignore storage errors
    }
  }, [])

  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])

  const languageOption = useMemo(() => getLanguageOption(lang), [lang])
  const locale = languageOption.locale
  const t = TRANSLATIONS[lang]

  const translateCategory = useCallback(
    (category: string): string => {
      const cats = t.categories as Record<string, string>
      return cats[category] ?? category
    },
    [t]
  )

  const formatWeeklyTarget = useCallback(
    (targetDaysPerWeek?: number): string => {
      const target = sanitizeWeeklyTarget(targetDaysPerWeek)
      return target >= 7 ? t.weeklyTargets.dailyShort : t.weeklyTargets.perWeekShort(target)
    },
    [t]
  )

  const formatWeeklyTargetOption = useCallback(
    (targetDaysPerWeek: number): string => {
      const target = sanitizeWeeklyTarget(targetDaysPerWeek)
      return target >= 7 ? t.weeklyTargets.dailyOption : t.weeklyTargets.perWeekOption(target)
    },
    [t]
  )

  const formatTime = useCallback(
    (time24?: string): string => {
      const normalized = normalizeReminderTime(time24)
      if (!normalized) return ''
      const [hhStr, mmStr] = normalized.split(':')
      const hh = Number(hhStr)
      const mm = Number(mmStr)
      try {
        const d = new Date(Date.UTC(2024, 0, 1, hh, mm))
        return new Intl.DateTimeFormat(locale, {
          hour: 'numeric',
          minute: '2-digit',
          timeZone: 'UTC',
        }).format(d)
      } catch {
        return normalized
      }
    },
    [locale]
  )

  const formatMonthDay = useCallback(
    (date: Date): string => {
      try {
        return new Intl.DateTimeFormat(locale, {
          month: 'short',
          day: 'numeric',
        }).format(date)
      } catch {
        return date.toLocaleDateString()
      }
    },
    [locale]
  )

  const formatMonthShort = useCallback(
    (dateUtc: Date): string => {
      try {
        return new Intl.DateTimeFormat(locale, {
          month: 'short',
          timeZone: 'UTC',
        }).format(dateUtc)
      } catch {
        return String(dateUtc.getUTCMonth() + 1)
      }
    },
    [locale]
  )

  const formatMonthYear = useCallback(
    (year: number, monthIndex: number): string => {
      try {
        return new Intl.DateTimeFormat(locale, {
          month: 'long',
          year: 'numeric',
          timeZone: 'UTC',
        }).format(new Date(Date.UTC(year, monthIndex, 1)))
      } catch {
        return `${year}-${monthIndex + 1}`
      }
    },
    [locale]
  )

  const formatHumanDateKey = useCallback(
    (dateKey: string): string => {
      const ms = parseDateKeyToUtcMs(dateKey)
      if (ms === null) return dateKey
      try {
        return new Intl.DateTimeFormat(locale, {
          weekday: 'short',
          month: 'short',
          day: 'numeric',
          year: 'numeric',
          timeZone: 'UTC',
        }).format(new Date(ms))
      } catch {
        return dateKey
      }
    },
    [locale]
  )

  const formatWeekdayShort = useCallback(
    (date: Date): string => {
      try {
        return new Intl.DateTimeFormat(locale, { weekday: 'short' }).format(date)
      } catch {
        return ''
      }
    },
    [locale]
  )

  const getMondayFirstWeekdayHeaders = useCallback((): string[] => {
    try {
      const fmt = new Intl.DateTimeFormat(locale, { weekday: 'short', timeZone: 'UTC' })
      // 2024-01-01 was a Monday
      return Array.from({ length: 7 }, (_, i) => fmt.format(new Date(Date.UTC(2024, 0, 1 + i))))
    } catch {
      return ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
    }
  }, [locale])

  const value = useMemo<LanguageContextValue>(
    () => ({
      lang,
      languageOption,
      locale,
      t,
      setLang,
      translateCategory,
      formatWeeklyTarget,
      formatWeeklyTargetOption,
      formatTime,
      formatMonthDay,
      formatMonthShort,
      formatMonthYear,
      formatHumanDateKey,
      formatWeekdayShort,
      getMondayFirstWeekdayHeaders,
    }),
    [
      lang,
      languageOption,
      locale,
      t,
      setLang,
      translateCategory,
      formatWeeklyTarget,
      formatWeeklyTargetOption,
      formatTime,
      formatMonthDay,
      formatMonthShort,
      formatMonthYear,
      formatHumanDateKey,
      formatWeekdayShort,
      getMondayFirstWeekdayHeaders,
    ]
  )

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext)
  if (!ctx) {
    throw new Error('useLanguage must be used inside a LanguageProvider')
  }
  return ctx
}
