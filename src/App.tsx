import { lazy, Suspense, useState, useRef, useEffect, useCallback, useMemo } from 'react'
import { PrismBackground } from './components/PrismBackground'
import { MoxieLogo } from './components/MoxieLogo'
import { MetallicLogo } from './components/MetallicLogo'
import { IntroPage } from './components/IntroPage'
import { HabitBoard } from './components/HabitBoard'
import { StarButton } from './components/StarButton'
import { AnimatedSection } from './components/AnimatedSection'
import { CrosshairOverlay } from './components/CrosshairOverlay'
import { GradualBlurFooter } from './components/GradualBlurFooter'
import type { MilestoneEvent } from './components/MilestoneModal'
import { ReminderToast } from './components/ReminderToast'
import { AccountMenu } from './components/AccountMenu'
import { FocusTimerPanel } from './components/FocusTimerPanel'
import { PWAInstallButton } from './components/PWAInstallButton'
import { LanguageSwitcher } from './components/LanguageSwitcher'
import { OfflineIndicator } from './components/OfflineIndicator'
import { useAuth } from './contexts/AuthContext'
import { useLanguage } from './contexts/LanguageContext'
import { useHabits } from './hooks/useHabits'
import { useHabitReminders } from './hooks/useHabitReminders'
import { useHabitTimer } from './hooks/useHabitTimer'
import { subscribeToNotificationActions } from './lib/notifications'
import { VALIDATION_LIMITS } from './firebase'
import {
  HABIT_CATEGORIES,
  normalizeReminderTime,
  WEEKLY_TARGET_OPTIONS,
  type Habit,
  type HabitCategory,
} from './lib/habits'
import { InfoModal } from './components/InfoModal'
import { Bell, ExternalLink, Info, Plus, Sparkles, Target, Flame, MessageCircle, Cloud, Timer, X } from 'lucide-react'
import { SoapBubbleButton, SoapBubbleIconButton } from './components/soap-bubble'
import './App.css'

const WeeklyCompletionSection = lazy(() =>
  import('./components/WeeklyCompletionSection').then(m => ({ default: m.WeeklyCompletionSection }))
)
const ProgressGallery = lazy(() =>
  import('./components/ProgressGallery').then(m => ({ default: m.ProgressGallery }))
)
const CrystalBall = lazy(() =>
  import('./components/CrystalBall').then(m => ({ default: m.CrystalBall }))
)
const MilestoneModal = lazy(() =>
  import('./components/MilestoneModal').then(m => ({ default: m.MilestoneModal }))
)

export { HABIT_CATEGORIES, type Habit, type HabitCategory }

const STREAK_MILESTONES = new Set([3, 7, 14, 21, 30, 50, 66, 100, 365])

export default function App() {
  const { t, translateCategory, formatWeeklyTargetOption } = useLanguage()
  const {
    user,
    authReady,
    signingIn,
    authError,
    suggestNewTab,
    openedInNewTab,
    newTabSignInUrl,
    clearAuthError,
    signInWithGoogle,
  } = useAuth()
  const {
    habits,
    isCloudMode,
    cloudLoading,
    toggleHabit,
    useStreakFreeze,
    addHabitNote,
    addHabitTag,
    removeHabitTag,
    setHabitReminder,
    editHabit,
    createHabit,
    deleteHabit,
  } = useHabits()

  const {
    permission: notificationPermission,
    alerts: reminderAlerts,
    pushSupported,
    pushSubscribed,
    pushBusy,
    pushNote,
    requestPermission: requestNotificationPermission,
    enableBackgroundPush,
    disableBackgroundPush,
    pushAlert,
    dismissAlert: dismissReminderAlert,
    sendTestNotification,
  } = useHabitReminders(habits)

  const {
    timer: activeTimer,
    soundEnabled: timerSoundEnabled,
    toggleSound: toggleTimerSound,
    startTimer,
    pauseTimer,
    resumeTimer,
    addMinutes: addTimerMinutes,
    resetTimer,
    stopTimer,
  } = useHabitTimer({
    habits,
    onTimerAlert: pushAlert,
  })

  const [demoMode, setDemoMode] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem('maloxie-demo-mode') === '1'
    } catch {
      return false
    }
  })
  const [showAI, setShowAI] = useState(false)
  const [infoOpen, setInfoOpen] = useState(false)
  const [addingHabit, setAddingHabit] = useState(false)
  const [timerLauncherOpen, setTimerLauncherOpen] = useState(false)
  const [newHabitName, setNewHabitName] = useState('')
  const [newHabitCategory, setNewHabitCategory] = useState<HabitCategory>('Focus')
  const [newHabitWeeklyTarget, setNewHabitWeeklyTarget] = useState<number>(7)
  const [newHabitTags, setNewHabitTags] = useState('')
  const [newHabitReminder, setNewHabitReminder] = useState('')
  const [celebration, setCelebration] = useState<MilestoneEvent | null>(null)
  const [bannerDismissed, setBannerDismissed] = useState(false)
  const celebratedRef = useRef<Set<string>>(new Set())
  const containerRef = useRef<HTMLDivElement>(null)

  const isSignedIn = Boolean(user && user.emailVerified)

  useEffect(() => {
    if (isSignedIn && demoMode) {
      setDemoMode(false)
      try {
        sessionStorage.removeItem('maloxie-demo-mode')
      } catch {
        // ignore storage errors
      }
    }
  }, [isSignedIn, demoMode])

  const enterDemoMode = useCallback(() => {
    setDemoMode(true)
    setBannerDismissed(false)
    try {
      sessionStorage.setItem('maloxie-demo-mode', '1')
    } catch {
      // ignore storage errors
    }
  }, [])

  const exitDemoMode = useCallback(() => {
    setDemoMode(false)
    try {
      sessionStorage.removeItem('maloxie-demo-mode')
    } catch {
      // ignore storage errors
    }
  }, [])

  const handleToggleHabit = useCallback(
    async (id: string) => {
      const updatedHabit = await toggleHabit(id)
      if (!updatedHabit) return

      const milestoneKey = `${id}:${updatedHabit.streak}`
      if (
        updatedHabit.completedToday &&
        STREAK_MILESTONES.has(updatedHabit.streak) &&
        !celebratedRef.current.has(milestoneKey)
      ) {
        celebratedRef.current.add(milestoneKey)
        setCelebration({ habit: updatedHabit, milestone: updatedHabit.streak })
      }
    },
    [toggleHabit]
  )

  const handleSetHabitReminder = useCallback(
    async (id: string, reminderTime: string) => {
      if (reminderTime && notificationPermission === 'default') {
        void requestNotificationPermission()
      }
      await setHabitReminder(id, reminderTime)
    },
    [notificationPermission, requestNotificationPermission, setHabitReminder]
  )

  const handleEditHabit = useCallback(
    async (
      id: string,
      updates: {
        name: string
        category: HabitCategory
        color: string
        reminderTime?: string
        targetDaysPerWeek?: number
      }
    ) => {
      if (updates.reminderTime && notificationPermission === 'default') {
        void requestNotificationPermission()
      }
      await editHabit(id, updates)
    },
    [editHabit, notificationPermission, requestNotificationPermission]
  )

  const handleCreateHabit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault()
      if (!newHabitName.trim()) return
      const parsedTags = newHabitTags
        .split(',')
        .map(t => t.trim())
        .filter(Boolean)
      if (newHabitReminder && notificationPermission === 'default') {
        void requestNotificationPermission()
      }
      await createHabit(
        newHabitName,
        newHabitCategory,
        parsedTags,
        newHabitReminder,
        newHabitWeeklyTarget
      )
      setNewHabitName('')
      setNewHabitWeeklyTarget(7)
      setNewHabitTags('')
      setNewHabitReminder('')
      setAddingHabit(false)
    },
    [
      createHabit,
      newHabitCategory,
      newHabitName,
      newHabitReminder,
      newHabitTags,
      newHabitWeeklyTarget,
      notificationPermission,
      requestNotificationPermission,
    ]
  )

  const handleStartHabitTimer = useCallback(
    (habit: Habit, minutes: number) => {
      if (notificationPermission === 'default') {
        void requestNotificationPermission()
      }
      setTimerLauncherOpen(false)
      startTimer(habit, minutes)
    },
    [notificationPermission, requestNotificationPermission, startTimer]
  )

  const handleUseToken = useCallback((id: string) => { void useStreakFreeze(id) }, [useStreakFreeze])
  const handleAddNote = useCallback((id: string, note: string) => { void addHabitNote(id, note) }, [addHabitNote])
  const handleAddTag = useCallback((id: string, tag: string) => { void addHabitTag(id, tag) }, [addHabitTag])
  const handleRemoveTag = useCallback((id: string, tag: string) => { void removeHabitTag(id, tag) }, [removeHabitTag])
  const handleDeleteHabit = useCallback((id: string) => { void deleteHabit(id) }, [deleteHabit])
  const handleHabitToggleSync = useCallback((id: string) => { void handleToggleHabit(id) }, [handleToggleHabit])
  const handleHabitReminderSync = useCallback(
    (id: string, reminderTime: string) => { void handleSetHabitReminder(id, reminderTime) },
    [handleSetHabitReminder]
  )
  const handleHabitEditSync = useCallback(
    (
      id: string,
      updates: {
        name: string
        category: HabitCategory
        color: string
        reminderTime?: string
        targetDaysPerWeek?: number
      }
    ) => { void handleEditHabit(id, updates) },
    [handleEditHabit]
  )
  const handleOpenAddFirstHabit = useCallback(() => {
    setAddingHabit(true)
    document.getElementById('habits')?.scrollIntoView({ behavior: 'smooth' })
  }, [])
  const handlePickStarterHabit = useCallback(
    (starter: { name: string; category: HabitCategory; targetDaysPerWeek: number }) => {
      setNewHabitName(starter.name)
      setNewHabitCategory(starter.category)
      setNewHabitWeeklyTarget(starter.targetDaysPerWeek)
      setAddingHabit(true)
      document.getElementById('habits')?.scrollIntoView({ behavior: 'smooth' })
    },
    []
  )
  const handleOpenAI = useCallback(() => setShowAI(true), [])
  const handleCloseAI = useCallback(() => setShowAI(false), [])
  const handleSignIn = useCallback(() => { void signInWithGoogle() }, [signInWithGoogle])

  const habitsRef = useRef(habits)
  habitsRef.current = habits
  const toggleHandlerRef = useRef(handleToggleHabit)
  toggleHandlerRef.current = handleToggleHabit

  useEffect(() => {
    return subscribeToNotificationActions(habitId => {
      const target = habitsRef.current.find(h => h.id === habitId)
      if (target && !target.completedToday) {
        void toggleHandlerRef.current(habitId)
      }
    })
  }, [])

  const { totalStreak, doneToday, scheduledRemindersCount } = useMemo(() => {
    let streakSum = 0
    let doneCount = 0
    let reminders = 0
    for (const h of habits) {
      streakSum += h.streak
      if (h.completedToday) doneCount += 1
      if (normalizeReminderTime(h.reminderTime)) reminders += 1
    }
    return { totalStreak: streakSum, doneToday: doneCount, scheduledRemindersCount: reminders }
  }, [habits])

  if (!authReady) {
    return (
      <div className="auth-gate-loading">
        <PrismBackground />
        <div className="auth-gate-loading-inner">
          <MoxieLogo />
          <p>{t.nav.checkingSession}</p>
        </div>
        <style>{`
          .auth-gate-loading {
            position: relative;
            min-height: 100vh;
            display: grid;
            place-items: center;
            color: var(--text);
          }
          .auth-gate-loading-inner {
            position: relative;
            z-index: 2;
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 0.75rem;
            color: var(--muted);
            font-size: 0.9rem;
          }
        `}</style>
      </div>
    )
  }

  if (!isSignedIn && !demoMode) {
    return (
      <IntroPage
        signingIn={signingIn}
        authError={authError}
        suggestNewTab={suggestNewTab}
        openedInNewTab={openedInNewTab}
        newTabSignInUrl={newTabSignInUrl}
        onClearError={clearAuthError}
        onSignIn={handleSignIn}
        onUseDemo={enterDemoMode}
      />
    )
  }

  return (
    <div className="app" ref={containerRef}>
      <PrismBackground />
      <CrosshairOverlay containerRef={containerRef} />

      {/* NAV */}
      <header className="nav">
        <div className="nav-inner section">
          <MoxieLogo />
          <nav className="nav-links">
            <a href="#habits">{t.nav.habits}</a>
            <a href="#weekly-completion">{t.nav.weekly}</a>
            <a href="#progress">{t.nav.progress}</a>
            <a href="#ai">{t.nav.coach}</a>
          </nav>
          <div className="nav-actions">
            <LanguageSwitcher />
            <SoapBubbleIconButton
              className="sb-icon-sm"
              radius={11}
              tint="rgba(255, 255, 255, 0.08)"
              oilOpacity={0.55}
              style={{ color: 'var(--text)' }}
              onClick={() => setInfoOpen(true)}
              aria-label={t.nav.infoAria}
              title={t.nav.infoTitle}
            >
              <Info size={16} />
            </SoapBubbleIconButton>
            <PWAInstallButton />
            <AccountMenu
              habitCount={habits.length}
              totalStreak={totalStreak}
              isCloudMode={isCloudMode}
            />
            <StarButton onClick={() => setShowAI(true)}>
              <MessageCircle size={16} />
              <span className="ask-label">{t.nav.askMaloxie}</span>
            </StarButton>
          </div>
        </div>
      </header>

      {(authError || (suggestNewTab && !isSignedIn)) && (
        <div className="section">
          <div className="auth-error-banner" role="alert">
            <div className="auth-error-copy">
              <span>{authError || t.auth.loopingNotice}</span>
              {!isSignedIn && (
                <a
                  href={newTabSignInUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="auth-newtab-link"
                >
                  <span>{t.auth.signInNewTab}</span>
                  <ExternalLink size={13} aria-hidden="true" />
                </a>
              )}
            </div>
            {authError && (
              <button type="button" onClick={clearAuthError} aria-label={t.auth.dismissError}>
                <X size={15} />
              </button>
            )}
          </div>
        </div>
      )}

      {/* HERO */}
      <section className="hero section">
        <AnimatedSection>
          <div
            style={{
              width: 184,
              height: 184,
              margin: '0 auto 1.35rem',
              display: 'grid',
              placeItems: 'center',
            }}
          >
            <MetallicLogo size={180} ariaLabel={t.intro.badgeAria} />
          </div>
          <div className="hero-badge">
            <Sparkles size={14} />
            {t.hero.badge}
          </div>
          <h1>
            {t.hero.headingTop}<br />
            <span className="gradient-text">{t.hero.headingHighlight}</span>
          </h1>
          <p className="hero-sub">{t.hero.sub}</p>
          <div className="hero-stats">
            <div className="stat">
              <Flame size={18} />
              <div>
                <strong>{totalStreak}</strong>
                <span>{t.hero.totalStreakDays}</span>
              </div>
            </div>
            <div className="stat">
              <Target size={18} />
              <div>
                <strong>{doneToday}/{habits.length}</strong>
                <span>{t.hero.doneToday}</span>
              </div>
            </div>
          </div>
        </AnimatedSection>
      </section>

      {/* HABITS */}
      <section id="habits" className="section habits-section">
        <AnimatedSection>
          <div className="section-header">
            <div className="section-title-group">
              <h2>{t.habitsSection.title}</h2>
              {isCloudMode && (
                <span className="cloud-pill">
                  <Cloud size={12} />
                  {t.habitsSection.syncedBadge}
                </span>
              )}
            </div>
            <SoapBubbleButton
              className="sb-btn-sm"
              radius={12}
              tint="rgba(167, 139, 250, 0.24)"
              style={{ color: 'var(--accent-2)' }}
              onClick={() => setAddingHabit(v => !v)}
            >
              <Plus size={17} />
              <span>{addingHabit ? t.common.close : t.habitsSection.addHabit}</span>
            </SoapBubbleButton>
          </div>

          {authReady && !isSignedIn && !bannerDismissed && (
            <div className="sync-banner glass">
              <div className="sync-banner-copy">
                <Cloud size={17} />
                <div>
                  <strong>{t.habitsSection.demoBannerTitle}</strong>
                  <span>{t.habitsSection.demoBannerDesc}</span>
                </div>
              </div>
              <div className="sync-banner-actions">
                <SoapBubbleButton
                  className="sb-btn-sm"
                  radius={10}
                  tint="rgba(167, 139, 250, 0.3)"
                  onClick={() => void signInWithGoogle()}
                  disabled={signingIn}
                >
                  {signingIn ? t.auth.signingIn : t.auth.signInGoogle}
                </SoapBubbleButton>
                <a
                  href={newTabSignInUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="sync-newtab-link"
                  title={t.habitsSection.newTabTitle}
                >
                  <span>{t.habitsSection.newTabBtn}</span>
                  <ExternalLink size={12} aria-hidden="true" />
                </a>
                <SoapBubbleButton
                  className="sb-btn-sm"
                  radius={10}
                  tint="rgba(255, 255, 255, 0.05)"
                  oilOpacity={0.45}
                  style={{ color: 'var(--muted)' }}
                  onClick={exitDemoMode}
                >
                  {t.habitsSection.exitDemo}
                </SoapBubbleButton>
                <button
                  type="button"
                  className="sync-dismiss-btn"
                  onClick={() => setBannerDismissed(true)}
                  aria-label={t.habitsSection.dismissPrompt}
                >
                  <X size={15} />
                </button>
              </div>
            </div>
          )}

          {addingHabit && (
            <form className="add-habit-form glass" onSubmit={e => void handleCreateHabit(e)}>
              <input
                type="text"
                value={newHabitName}
                maxLength={VALIDATION_LIMITS.MAX_HABIT_NAME_LENGTH}
                onChange={e => setNewHabitName(e.target.value)}
                placeholder={t.habitsSection.namePlaceholder}
                aria-label={t.habitsSection.nameAria}
                autoFocus
              />
              <select
                value={newHabitCategory}
                onChange={e => setNewHabitCategory(e.target.value as HabitCategory)}
                aria-label={t.habitsSection.categoryAria}
              >
                {HABIT_CATEGORIES.map(cat => (
                  <option key={cat} value={cat}>
                    {translateCategory(cat)}
                  </option>
                ))}
              </select>
              <select
                value={newHabitWeeklyTarget}
                onChange={e => setNewHabitWeeklyTarget(Number(e.target.value) || 7)}
                aria-label={t.habitsSection.weeklyGoalAria}
              >
                {WEEKLY_TARGET_OPTIONS.map(opt => (
                  <option key={opt.value} value={opt.value}>
                    {formatWeeklyTargetOption(opt.value)}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={newHabitTags}
                maxLength={120}
                onChange={e => setNewHabitTags(e.target.value)}
                placeholder={t.habitsSection.tagsPlaceholder}
                aria-label={t.habitsSection.tagsAria}
              />
              <label className="add-reminder-field">
                <span>{t.habitsSection.reminderLabel}</span>
                <input
                  type="time"
                  value={newHabitReminder}
                  onChange={e => setNewHabitReminder(e.target.value)}
                  aria-label={t.habitsSection.reminderAria}
                />
              </label>
              <SoapBubbleButton
                type="submit"
                className="sb-btn-sm"
                radius={10}
                tint="rgba(167, 139, 250, 0.34)"
                soapColor="#c4b5fd"
                disabled={!newHabitName.trim()}
              >
                {t.common.create}
              </SoapBubbleButton>
            </form>
          )}

          <div className="reminders-bar glass" aria-label={t.remindersBar.aria}>
            <div className="reminders-bar-info">
              <Bell size={15} />
              <div className="reminders-bar-text">
                <span className="reminders-count">
                  {scheduledRemindersCount === 0
                    ? t.remindersBar.noneSet
                    : t.remindersBar.scheduledCount(scheduledRemindersCount)}
                </span>
                <span className="reminders-sep" aria-hidden="true">·</span>
                <span className="reminders-perm">
                  {pushNote
                    ? pushNote
                    : pushSubscribed
                      ? t.remindersBar.bgActive
                      : notificationPermission === 'granted'
                        ? t.remindersBar.browserEnabled
                        : notificationPermission === 'denied'
                          ? t.remindersBar.browserBlocked
                          : notificationPermission === 'unsupported'
                            ? t.remindersBar.inAppActive
                            : t.remindersBar.clickRemindHint}
                </span>
              </div>
            </div>
            <div className="reminders-bar-actions">
              {!activeTimer && (
                <SoapBubbleButton
                  className="sb-btn-xs"
                  radius={9}
                  tint={timerLauncherOpen ? 'rgba(167, 139, 250, 0.3)' : 'rgba(255, 255, 255, 0.05)'}
                  oilOpacity={timerLauncherOpen ? 0.8 : 0.45}
                  style={{ color: timerLauncherOpen ? 'var(--text)' : 'var(--muted)' }}
                  onClick={() => setTimerLauncherOpen(v => !v)}
                >
                  <Timer size={13} />
                  <span>{t.remindersBar.focusTimer}</span>
                </SoapBubbleButton>
              )}
              {notificationPermission === 'default' && (
                <SoapBubbleButton
                  className="sb-btn-xs"
                  radius={9}
                  tint="rgba(167, 139, 250, 0.26)"
                  disabled={pushBusy}
                  onClick={() => void requestNotificationPermission()}
                >
                  {t.remindersBar.enableAlerts}
                </SoapBubbleButton>
              )}
              {notificationPermission === 'granted' && pushSupported && !pushSubscribed && (
                <SoapBubbleButton
                  className="sb-btn-xs"
                  radius={9}
                  tint="rgba(52, 211, 153, 0.24)"
                  soapColor="#6ee7b7"
                  disabled={pushBusy}
                  onClick={() => void enableBackgroundPush()}
                >
                  {pushBusy ? t.remindersBar.enablingPush : t.remindersBar.enableBgPush}
                </SoapBubbleButton>
              )}
              {pushSubscribed && (
                <SoapBubbleButton
                  className="sb-btn-xs"
                  radius={9}
                  tint="rgba(52, 211, 153, 0.2)"
                  soapColor="#6ee7b7"
                  style={{ color: '#a7f3d0' }}
                  disabled={pushBusy}
                  onClick={() => void disableBackgroundPush()}
                  title={t.remindersBar.pushOffTitle}
                >
                  {pushBusy ? t.remindersBar.updating : t.remindersBar.pushOn}
                </SoapBubbleButton>
              )}
              <SoapBubbleButton
                className="sb-btn-xs"
                radius={9}
                tint="rgba(255, 255, 255, 0.05)"
                oilOpacity={0.45}
                style={{ color: 'var(--muted)' }}
                onClick={() => void sendTestNotification()}
              >
                {t.remindersBar.testAlert}
              </SoapBubbleButton>
            </div>
          </div>

          <FocusTimerPanel
            timer={activeTimer}
            habits={habits}
            launcherOpen={timerLauncherOpen}
            soundEnabled={timerSoundEnabled}
            onCloseLauncher={() => setTimerLauncherOpen(false)}
            onStartTimer={handleStartHabitTimer}
            onPause={pauseTimer}
            onResume={resumeTimer}
            onAddMinutes={addTimerMinutes}
            onReset={resetTimer}
            onStop={stopTimer}
            onCompleteHabit={habitId => {
              const target = habits.find(h => h.id === habitId)
              if (target && !target.completedToday) {
                void handleToggleHabit(habitId)
              }
            }}
            onToggleSound={toggleTimerSound}
          />

          {cloudLoading && habits.length === 0 ? (
            <div className="cloud-loading-state">{t.habitsSection.loadingCloud}</div>
          ) : (
            <HabitBoard
              habits={habits}
              activeTimer={activeTimer}
              onToggle={handleHabitToggleSync}
              onUseToken={handleUseToken}
              onAddNote={handleAddNote}
              onAddTag={handleAddTag}
              onRemoveTag={handleRemoveTag}
              onSetReminder={handleHabitReminderSync}
              onStartTimer={handleStartHabitTimer}
              onEdit={handleHabitEditSync}
              onDelete={handleDeleteHabit}
              onStartCreate={handleOpenAddFirstHabit}
              onPickStarter={handlePickStarterHabit}
            />
          )}
        </AnimatedSection>
      </section>

      {/* CURRENT WEEK COMPLETION */}
      <section id="weekly-completion" className="section weekly-completion-section">
        <AnimatedSection>
          <Suspense fallback={<div className="section-lazy-fallback glass" aria-hidden="true" />}>
            <WeeklyCompletionSection
              habits={habits}
              onAddFirstHabit={handleOpenAddFirstHabit}
            />
          </Suspense>
        </AnimatedSection>
      </section>

      {/* PROGRESS GALLERY */}
      <section id="progress" className="section progress-section">
        <AnimatedSection>
          <h2>{t.progress.title}</h2>
          <p className="section-desc">{t.progress.desc}</p>
          <Suspense fallback={<div className="section-lazy-fallback glass" aria-hidden="true" />}>
            <ProgressGallery habits={habits} />
          </Suspense>
        </AnimatedSection>
      </section>

      {/* AI CRYSTAL BALL */}
      <section id="ai" className="section ai-section">
        <AnimatedSection>
          <div className="ai-header">
            <h2>{t.coach.sectionTitle}</h2>
            <p className="section-desc">{t.coach.sectionDesc}</p>
          </div>
          <Suspense fallback={<div className="section-lazy-fallback glass" aria-hidden="true" />}>
            <CrystalBall open={showAI} onOpen={handleOpenAI} onClose={handleCloseAI} habits={habits} />
          </Suspense>
        </AnimatedSection>
      </section>

      {/* FOOTER */}
      <GradualBlurFooter />
      <footer className="footer section">
        <div className="footer-inner">
          <MoxieLogo small />
          <p>{t.footer.tagline(new Date().getFullYear())}</p>
          <p className="footer-credits">
            <span>{t.footer.credits}</span>
            <span aria-hidden="true"> · </span>
            <button
              type="button"
              className="footer-support-btn"
              onClick={() => setInfoOpen(true)}
            >
              {t.footer.infoSupport}
            </button>
          </p>
        </div>
      </footer>

      <OfflineIndicator />
      <InfoModal open={infoOpen} onClose={() => setInfoOpen(false)} />
      {celebration && (
        <Suspense fallback={null}>
          <MilestoneModal event={celebration} onClose={() => setCelebration(null)} />
        </Suspense>
      )}
      <ReminderToast
        alerts={reminderAlerts}
        onComplete={(habitId, alertKey) => {
          dismissReminderAlert(alertKey)
          const target = habits.find(h => h.id === habitId)
          if (target && !target.completedToday) {
            void handleToggleHabit(habitId)
          }
        }}
        onDismiss={dismissReminderAlert}
      />
    </div>
  )
}
