export type SupportedLanguage = 'en' | 'es' | 'pt' | 'it' | 'ja' | 'fr'

export interface LanguageOption {
  code: SupportedLanguage
  shortCode: string
  nativeName: string
  englishName: string
  locale: string
}

export const LANGUAGE_STORAGE_KEY = 'maloxie-language'

export const LANGUAGE_OPTIONS: readonly LanguageOption[] = [
  { code: 'en', shortCode: 'EN', nativeName: 'English', englishName: 'English', locale: 'en-US' },
  { code: 'es', shortCode: 'ES', nativeName: 'Español', englishName: 'Spanish', locale: 'es-ES' },
  { code: 'pt', shortCode: 'PT', nativeName: 'Português', englishName: 'Portuguese', locale: 'pt-BR' },
  { code: 'it', shortCode: 'IT', nativeName: 'Italiano', englishName: 'Italian', locale: 'it-IT' },
  { code: 'ja', shortCode: 'JA', nativeName: '日本語', englishName: 'Japanese', locale: 'ja-JP' },
  { code: 'fr', shortCode: 'FR', nativeName: 'Français', englishName: 'French', locale: 'fr-FR' },
] as const

export function isSupportedLanguage(val: unknown): val is SupportedLanguage {
  return typeof val === 'string' && LANGUAGE_OPTIONS.some(opt => opt.code === val)
}

export function detectInitialLanguage(): SupportedLanguage {
  try {
    const saved = localStorage.getItem(LANGUAGE_STORAGE_KEY)
    if (isSupportedLanguage(saved)) return saved
  } catch {
    // ignore storage access errors
  }
  try {
    const candidates = navigator.languages?.length ? navigator.languages : [navigator.language]
    for (const raw of candidates) {
      if (!raw) continue
      const prefix = raw.toLowerCase().split(/[-_]/)[0]
      if (isSupportedLanguage(prefix)) return prefix
    }
  } catch {
    // ignore navigator errors
  }
  return 'en'
}

export function getLanguageOption(lang: SupportedLanguage): LanguageOption {
  return LANGUAGE_OPTIONS.find(o => o.code === lang) ?? LANGUAGE_OPTIONS[0]
}

export interface TranslationDictionary {
  langSwitcher: {
    ariaLabel: string
    menuTitle: string
  }
  common: {
    close: string
    cancel: string
    save: string
    clear: string
    create: string
    done: string
    gotIt: string
    today: string
    yesterday: string
    days: string
    minShort: string
  }
  categories: {
    All: string
    Mindfulness: string
    Focus: string
    Fitness: string
    Reflection: string
    Other: string
  }
  weeklyTargets: {
    dailyShort: string
    dailyOption: string
    perWeekShort: (n: number) => string
    perWeekOption: (n: number) => string
  }
  nav: {
    habits: string
    weekly: string
    progress: string
    coach: string
    askMaloxie: string
    infoAria: string
    infoTitle: string
    checkingSession: string
  }
  auth: {
    signIn: string
    signingIn: string
    signInGoogle: string
    switchAccount: string
    switching: string
    signOut: string
    account: string
    cloudSyncActive: string
    connectingAccount: string
    syncedToCloud: string
    syncing: string
    habitsLabel: string
    streakDaysLabel: string
    loopingNotice: string
    openInNewTab: string
    signInNewTab: string
    dismissError: string
    newTabOpenedPrefix: string
    newTabOpenedSuffix: string
  }
  intro: {
    badgeAria: string
    headingPrefix: string
    headingHighlight: string
    lead: string
    useDemo: string
    metaSync: string
    metaDemo: string
    loopingQuestion: string
    pillarsAria: string
    p1Title: string
    p1Desc: string
    p2Title: string
    p2Desc: string
    p3Title: string
    p3Desc: string
  }
  hero: {
    badge: string
    headingTop: string
    headingHighlight: string
    sub: string
    totalStreakDays: string
    doneToday: string
  }
  habitsSection: {
    title: string
    syncedBadge: string
    addHabit: string
    demoBannerTitle: string
    demoBannerDesc: string
    newTabBtn: string
    newTabTitle: string
    exitDemo: string
    dismissPrompt: string
    namePlaceholder: string
    nameAria: string
    categoryAria: string
    weeklyGoalAria: string
    tagsPlaceholder: string
    tagsAria: string
    reminderLabel: string
    reminderAria: string
    loadingCloud: string
  }
  remindersBar: {
    aria: string
    noneSet: string
    scheduledCount: (n: number) => string
    bgActive: string
    browserEnabled: string
    browserBlocked: string
    inAppActive: string
    clickRemindHint: string
    focusTimer: string
    enableAlerts: string
    enablingPush: string
    enableBgPush: string
    updating: string
    pushOn: string
    pushOffTitle: string
    testAlert: string
  }
  board: {
    filterCategoryAria: string
    searchPlaceholder: string
    searchAria: string
    clearSearch: string
    grouped: string
    grid: string
    switchToGrid: string
    groupByCategory: string
    filterTagAria: string
    tagsHeading: string
    allTags: string
    noMatch: string
    resetFilters: string
    doneCount: (done: number, total: number) => string
    editHabit: string
    cancelEdit: string
    habitNamePlaceholder: string
    editNameAria: string
    editCategoryAria: string
    editGoalAria: string
    accentColorAria: string
    selectColor: (color: string) => string
    dailyReminder: string
    editReminderAria: string
    clearReminder: string
    streakDays: (n: number) => string
    last7DaysAria: string
    tokenCount: (n: number) => string
    tokensTooltip: string
    frozenToday: string
    useToken: string
    alreadyDoneTitle: string
    noTokensTitle: string
    useTokenTitle: string
    timerBtn: string
    startTimerAria: (name: string) => string
    startTimerTitle: string
    remindBtn: string
    reminderAtAria: (time: string, name: string) => string
    setReminderAria: (name: string) => string
    reminderAtTitle: (time: string) => string
    setReminderTitle: string
    editTitle: string
    deleteConfirm: string
    deleteConfirmTitle: string
    deleteTitle: string
    dailyAt: string
    turnOffReminder: string
    closeReminderPicker: string
    focusFor: string
    closeTimerPicker: string
    tagLimitReached: string
    addTagPlaceholder: string
    addTagAria: (name: string) => string
    saveTagAria: (name: string) => string
    addTagTitle: string
    clearTagFilter: (tag: string) => string
    filterByTag: (tag: string) => string
    removeTagTitle: (tag: string) => string
    removeTagAria: (tag: string, name: string) => string
    showFewerLogs: string
    showAllLogs: (n: number) => string
    noteLimitReached: string
    addNotePlaceholder: string
    addNoteAria: (name: string) => string
    saveNoteAria: (name: string) => string
    addNoteTitle: string
  }
  guide: {
    aria: string
    title: string
    subtitle: string
    cta: string
    s1Title: string
    s1Desc: string
    s2Title: string
    s2Desc: string
    s3Title: string
    s3Desc: string
    startersLabel: string
    starters: {
      meditation: string
      deepWork: string
      fitness: string
      reflection: string
    }
  }
  timer: {
    regionAria: string
    running: string
    paused: string
    pauseBtn: string
    resumeBtn: string
    add1mTitle: string
    resetAria: string
    muteAria: string
    unmuteAria: string
    chimeEnabled: string
    chimeMuted: string
    doneAndFinish: string
    cancelAria: string
    launcherTitle: string
    closeLauncher: string
    selectHabitAria: string
    createFirst: string
    presetsAria: string
    customMinsAria: string
    startMins: (m: number) => string
  }
  weeklySection: {
    title: string
    last7Days: string
    checkInsAcross: (done: number, possible: number, count: number) => string
    chartStyleAria: string
    trend: string
    dailyBars: string
    emptyTitle: string
    emptyDesc: string
    addFirstHabit: string
    weeklyAvg: string
    totalCheckIns: (done: number, possible: number) => string
    todayCompletion: string
    habitsDoneToday: (done: number, total: number) => string
    strongestDay: string
    noDaysLogged: string
    chartAria: string
    avgLine: (pct: number) => string
    tooltipDone: (pct: number, done: number, total: number) => string
  }
  progress: {
    title: string
    desc: string
    emptyTitle: string
    emptyDesc: string
    last7Title: string
    perHabitConsistency: string
    completed: string
    missed: string
    streakShort: (n: number) => string
    svgConsistencyHeader: string
    svgDayStreakWeek: (pct: number) => string
    summaryAria: string
    weeklyGoalPace: string
    targetCheckIns: (done: number, slots: number) => string
    topHabit: string
    thisWeekMeta: (done: number, target: number, streak: number) => string
    noActivity: string
  }
  calendar: {
    aria: string
    title: string
    statsBadge: (checkIns: number, activeDays: number) => string
    subtitle: string
    filterAria: string
    allHabits: (n: number) => string
    modeAria: string
    weeks16: string
    month: string
    heatmapAria: string
    monthAria: string
    prevMonth: string
    nextMonth: string
    upcomingDate: string
    noCheckIns: string
    less: string
    more: string
    cellAria: (date: string, done: number, total: number) => string
  }
  coach: {
    sectionTitle: string
    sectionDesc: string
    orbLabel: string
    panelTitle: string
    openAria: string
    closeAria: string
    resetAria: string
    welcome: string
    quickPrompts: [string, string, string, string]
    placeholder: string
    sendAria: string
    hint: string
  }
  pwa: {
    installBtn: string
    installAria: string
    installTitle: string
    modalTitle: string
    closeGuide: string
    deviceTabsAria: string
    iosStep1Pre: string
    iosStep1Btn: string
    iosStep1Post: string
    iosStep2: string
    androidStep1Pre: string
    androidStep1Btn: string
    androidStep1Post: string
    androidStep2: string
  }
  info: {
    title: string
    subtitle: string
    closeAria: string
    howItWorks: string
    tip1: string
    tip2: string
    tip3: string
    tip4: string
    contactTitle: string
    contactDescPre: string
    contactDescPost: string
    emailCta: (email: string) => string
    copiedEmail: string
    copyAddress: string
  }
  milestone: {
    unlocked: string
    closeAria: string
    daysSuffix: (n: number) => string
    keepGoing: string
    fallbackTitle: (n: number) => string
    fallbackSub: (n: number) => string
    entries: Record<number, { title: string; subtitle: string }>
  }
  toast: {
    regionAria: string
    preview: string
    timerComplete: (label: string) => string
    reminder: (label: string) => string
    timerSub: string
    streakActive: (n: number) => string
    readyToday: string
    dismissAria: (name: string) => string
  }
  offline: {
    online: string
    offline: string
  }
  footer: {
    tagline: (year: number) => string
    credits: string
    infoSupport: string
  }
  error: {
    title: string
    unexpected: string
    quota: string
    tryAgain: string
  }
}

export const TRANSLATIONS: Record<SupportedLanguage, TranslationDictionary> = {
  en: {
    langSwitcher: { ariaLabel: 'Change language', menuTitle: 'Language' },
    common: {
      close: 'Close',
      cancel: 'Cancel',
      save: 'Save',
      clear: 'Clear',
      create: 'Create',
      done: 'Done',
      gotIt: 'Got it',
      today: 'Today',
      yesterday: 'Yesterday',
      days: 'days',
      minShort: 'min',
    },
    categories: {
      All: 'All',
      Mindfulness: 'Mindfulness',
      Focus: 'Focus',
      Fitness: 'Fitness',
      Reflection: 'Reflection',
      Other: 'Other',
    },
    weeklyTargets: {
      dailyShort: 'Daily',
      dailyOption: 'Daily (7d/wk)',
      perWeekShort: n => `${n}x/wk`,
      perWeekOption: n => (n === 1 ? '1 day / week' : `${n} days / week`),
    },
    nav: {
      habits: 'Habits',
      weekly: 'Weekly',
      progress: 'Progress',
      coach: 'Coach',
      askMaloxie: 'Ask Maloxie',
      infoAria: 'App information and support contact',
      infoTitle: 'Info & support',
      checkingSession: 'Checking session…',
    },
    auth: {
      signIn: 'Sign in',
      signingIn: 'Signing in…',
      signInGoogle: 'Sign in with Google',
      switchAccount: 'Switch account',
      switching: 'Switching…',
      signOut: 'Sign out',
      account: 'Account',
      cloudSyncActive: 'Cloud sync active',
      connectingAccount: 'Connecting account…',
      syncedToCloud: 'Synced to cloud',
      syncing: 'Syncing…',
      habitsLabel: 'Habits',
      streakDaysLabel: 'Streak days',
      loopingNotice: 'Sign-in taking a while or stuck in a loop? Open sign-in in a new browser tab instead.',
      openInNewTab: 'Open in new tab',
      signInNewTab: 'Sign in in new tab',
      dismissError: 'Dismiss error',
      newTabOpenedPrefix: 'Opened in a full browser tab — tap',
      newTabOpenedSuffix: 'below to finish signing in.',
    },
    intro: {
      badgeAria: 'Maloxie metallic emblem',
      headingPrefix: 'Build daily habits that',
      headingHighlight: 'actually stick',
      lead: 'Track daily check-ins, protect streaks with freeze tokens, inspect 7-day completion trends, and sync your routine across every device.',
      useDemo: 'Use demo',
      metaSync: 'Sign in required for cloud sync',
      metaDemo: 'Demo mode previews locally in your browser',
      loopingQuestion: 'Sign-in looping or blocked?',
      pillarsAria: 'Core capabilities',
      p1Title: 'Daily check-ins and streak freezes',
      p1Desc: 'Organize routines by category and custom tags, log daily notes, and shield streaks with freeze tokens when life gets busy.',
      p2Title: '7-day completion analytics',
      p2Desc: 'See your current week completion percentage at a glance with daily trend and bar charts plus per-habit consistency breakdowns.',
      p3Title: 'Reminders and habit coach',
      p3Desc: 'Schedule daily browser reminders per habit and ask Maloxie Coach for feedback based directly on your live tracker history.',
    },
    hero: {
      badge: 'Smart habit coach',
      headingTop: 'Build habits that',
      headingHighlight: 'actually stick',
      sub: 'Maloxie turns consistency into a daily ritual. Track, reflect, and get instant insights from your personal habit coach.',
      totalStreakDays: 'total streak days',
      doneToday: 'done today',
    },
    habitsSection: {
      title: 'Today’s habits',
      syncedBadge: 'Synced to account',
      addHabit: 'Add habit',
      demoBannerTitle: 'Demo mode · Save your progress across devices',
      demoBannerDesc: 'Sign in with Google to back up your habits, freeze tokens, and daily notes to your account.',
      newTabBtn: 'New tab',
      newTabTitle: 'Use this if popup sign-in is looping or blocked',
      exitDemo: 'Exit demo',
      dismissPrompt: 'Dismiss sign-in prompt',
      namePlaceholder: 'Habit name (e.g. Read 20 pages)',
      nameAria: 'New habit name',
      categoryAria: 'Habit category',
      weeklyGoalAria: 'Weekly habit goal',
      tagsPlaceholder: 'Tags (comma-separated, optional)',
      tagsAria: 'Initial habit tags',
      reminderLabel: 'Reminder',
      reminderAria: 'Daily reminder time (optional)',
      loadingCloud: 'Loading your account habits…',
    },
    remindersBar: {
      aria: 'Daily browser notifications',
      noneSet: 'No daily reminders set',
      scheduledCount: n => `${n} daily ${n === 1 ? 'reminder' : 'reminders'} scheduled`,
      bgActive: 'Background push active',
      browserEnabled: 'Browser notifications enabled',
      browserBlocked: 'Browser notifications blocked (in-app alerts active)',
      inAppActive: 'In-app alerts active',
      clickRemindHint: 'Click Remind on any habit to set a time',
      focusTimer: 'Focus timer',
      enableAlerts: 'Enable browser alerts',
      enablingPush: 'Enabling push…',
      enableBgPush: 'Enable background push',
      updating: 'Updating…',
      pushOn: 'Push on',
      pushOffTitle: 'Turn off background Web Push notifications',
      testAlert: 'Test alert',
    },
    board: {
      filterCategoryAria: 'Filter habits by category',
      searchPlaceholder: 'Search habits, tags…',
      searchAria: 'Search habits',
      clearSearch: 'Clear search',
      grouped: 'Grouped',
      grid: 'Grid',
      switchToGrid: 'Switch to flat grid',
      groupByCategory: 'Group by category',
      filterTagAria: 'Filter habits by tag',
      tagsHeading: 'Tags',
      allTags: 'All tags',
      noMatch: 'No habits match the current filters.',
      resetFilters: 'Reset filters',
      doneCount: (done, total) => `${done}/${total} done`,
      editHabit: 'Edit habit',
      cancelEdit: 'Cancel editing',
      habitNamePlaceholder: 'Habit name',
      editNameAria: 'Edit habit name',
      editCategoryAria: 'Edit habit category',
      editGoalAria: 'Edit weekly schedule goal',
      accentColorAria: 'Habit accent color',
      selectColor: c => `Select color ${c}`,
      dailyReminder: 'Daily reminder',
      editReminderAria: 'Edit daily reminder time',
      clearReminder: 'Clear reminder',
      streakDays: n => `${n} day streak`,
      last7DaysAria: 'Last 7 days',
      tokenCount: n => `${n} ${n === 1 ? 'token' : 'tokens'}`,
      tokensTooltip: 'Remaining streak freeze tokens',
      frozenToday: 'Streak frozen today',
      useToken: 'Use Token',
      alreadyDoneTitle: 'Already completed today',
      noTokensTitle: 'No freeze tokens left',
      useTokenTitle: 'Use 1 streak freeze token to protect your streak today',
      timerBtn: 'Timer',
      startTimerAria: name => `Start focus timer for ${name}`,
      startTimerTitle: 'Start focus timer with completion alert',
      remindBtn: 'Remind',
      reminderAtAria: (time, name) => `Daily reminder at ${time} for ${name}`,
      setReminderAria: name => `Set daily reminder for ${name}`,
      reminderAtTitle: time => `Daily reminder at ${time}`,
      setReminderTitle: 'Set daily reminder',
      editTitle: 'Edit habit',
      deleteConfirm: 'Delete?',
      deleteConfirmTitle: 'Click again to delete habit',
      deleteTitle: 'Delete habit',
      dailyAt: 'Daily at',
      turnOffReminder: 'Turn off reminder',
      closeReminderPicker: 'Close reminder picker',
      focusFor: 'Focus for',
      closeTimerPicker: 'Close timer picker',
      tagLimitReached: 'Tag limit reached (15)',
      addTagPlaceholder: 'Add custom tag…',
      addTagAria: name => `Add custom tag for ${name}`,
      saveTagAria: name => `Save tag for ${name}`,
      addTagTitle: 'Add tag',
      clearTagFilter: tag => `Clear #${tag} filter`,
      filterByTag: tag => `Filter by #${tag}`,
      removeTagTitle: tag => `Remove #${tag}`,
      removeTagAria: (tag, name) => `Remove tag ${tag} from ${name}`,
      showFewerLogs: 'Show fewer logs',
      showAllLogs: n => `Show all ${n} logs`,
      noteLimitReached: 'Note limit reached (50)',
      addNotePlaceholder: 'Add daily log or thought…',
      addNoteAria: name => `Add note for ${name}`,
      saveNoteAria: name => `Save log for ${name}`,
      addNoteTitle: 'Add log',
    },
    guide: {
      aria: 'Getting started guide',
      title: 'Start with a clean slate',
      subtitle: 'No pre-filled habits yet. Follow these three steps to build your own daily or weekly ritual.',
      cta: 'Create first habit',
      s1Title: 'Add a habit & weekly goal',
      s1Desc: 'Name your habit, pick a category, and choose Daily or 1–6 days per week.',
      s2Title: 'Tap to check in or freeze',
      s2Desc: 'Tap a card to log today’s completion, or use a Freeze Token on rest days.',
      s3Title: 'Track timers & progress',
      s3Desc: 'Run focus timers, set daily reminders, and watch your calendar heatmap fill in.',
      startersLabel: 'Quick fill an idea:',
      starters: {
        meditation: 'Morning meditation',
        deepWork: 'Deep work block',
        fitness: 'Move / train',
        reflection: 'Evening reflection',
      },
    },
    timer: {
      regionAria: 'Active habit focus timer',
      running: 'Focus session running',
      paused: 'Focus session paused',
      pauseBtn: 'Pause',
      resumeBtn: 'Resume',
      add1mTitle: 'Add 1 minute',
      resetAria: 'Reset timer',
      muteAria: 'Mute completion chime',
      unmuteAria: 'Enable completion chime',
      chimeEnabled: 'Chime enabled',
      chimeMuted: 'Chime muted',
      doneAndFinish: 'Done & Finish',
      cancelAria: 'Cancel focus timer',
      launcherTitle: 'Start focus timer with completion alert',
      closeLauncher: 'Close focus timer launcher',
      selectHabitAria: 'Select habit for focus timer',
      createFirst: 'Create a habit first',
      presetsAria: 'Timer duration presets',
      customMinsAria: 'Custom timer minutes',
      startMins: m => `Start ${m}m`,
    },
    weeklySection: {
      title: 'Current week completion',
      last7Days: 'Last 7 days',
      checkInsAcross: (done, possible, count) =>
        `${done} of ${possible} check-ins completed across ${count} ${count === 1 ? 'habit' : 'habits'}`,
      chartStyleAria: 'Chart display style',
      trend: 'Trend',
      dailyBars: 'Daily bars',
      emptyTitle: 'Your 7-day completion trend starts here',
      emptyDesc: 'Create your first habit and check in today to see daily completion rates and strongest days.',
      addFirstHabit: 'Add your first habit',
      weeklyAvg: 'Weekly average',
      totalCheckIns: (done, possible) => `${done}/${possible} total check-ins`,
      todayCompletion: 'Today’s completion',
      habitsDoneToday: (done, total) => `${done}/${total} habits done today`,
      strongestDay: 'Strongest day',
      noDaysLogged: 'No days logged',
      chartAria: '7-day habit completion percentage chart',
      avgLine: pct => `Avg ${pct}%`,
      tooltipDone: (pct, done, total) => `${pct}% completed (${done}/${total} habits)`,
    },
    progress: {
      title: 'Your progress',
      desc: 'A living gallery of consistency, weekly goals, and multi-month check-ins.',
      emptyTitle: 'Your progress gallery lights up as you check in',
      emptyDesc: 'Once you add a habit and log check-ins, this space fills with your 16-week consistency heatmap, per-habit streak cards, and weekly goal breakdowns.',
      last7Title: 'Last 7 days activity',
      perHabitConsistency: 'Per-habit consistency',
      completed: 'Completed',
      missed: 'Missed',
      streakShort: n => `${n}d streak`,
      svgConsistencyHeader: '7-DAY CONSISTENCY',
      svgDayStreakWeek: pct => `day streak · ${pct}% this week`,
      summaryAria: 'Weekly summary',
      weeklyGoalPace: 'Weekly goal pace',
      targetCheckIns: (done, slots) => `${done}/${slots} target check-ins`,
      topHabit: 'Top-performing habit',
      thisWeekMeta: (done, target, streak) => `${done}/${target} this wk · ${streak}d streak`,
      noActivity: 'No activity yet',
    },
    calendar: {
      aria: 'Long-term calendar consistency heatmap',
      title: '16-week & monthly calendar',
      statsBadge: (checkIns, activeDays) => `${checkIns} check-ins · ${activeDays} active days`,
      subtitle: 'Longer-term consistency history across weekly schedules and daily check-ins.',
      filterAria: 'Filter calendar by habit',
      allHabits: n => `All habits (${n})`,
      modeAria: 'Calendar view mode',
      weeks16: '16 weeks',
      month: 'Month',
      heatmapAria: '16-week habit heatmap',
      monthAria: 'Monthly habit calendar',
      prevMonth: 'Previous month',
      nextMonth: 'Next month',
      upcomingDate: 'Upcoming date',
      noCheckIns: 'No check-ins logged on this date',
      less: 'Less',
      more: 'More',
      cellAria: (date, done, total) => `${date}: ${done} of ${total} completed`,
    },
    coach: {
      sectionTitle: 'Talk to Maloxie',
      sectionDesc: 'Your crystal ball for habit insight. Ask anything about your streaks, blockers, or how to level up.',
      orbLabel: 'Maloxie Coach',
      panelTitle: 'Maloxie Habit Coach',
      openAria: 'Open Maloxie AI chat',
      closeAria: 'Close',
      resetAria: 'Reset conversation',
      welcome: "Hey, I'm Maloxie. Ask me about your habits, streaks, tags, or reminders—everything runs right off your live tracker data.",
      quickPrompts: [
        'Review my week',
        'Protect my streaks',
        'Where am I slipping?',
        'What to focus on today?',
      ],
      placeholder: 'Ask about your habits…',
      sendAria: 'Send message',
      hint: 'Click “Ask Maloxie” in the nav or the orb to open chat',
    },
    pwa: {
      installBtn: 'Install',
      installAria: 'Add Maloxie to Home Screen',
      installTitle: 'Add Maloxie to your Home Screen',
      modalTitle: 'Add to Home Screen',
      closeGuide: 'Close installation guide',
      deviceTabsAria: 'Choose device type',
      iosStep1Pre: '1. Tap the',
      iosStep1Btn: 'Share',
      iosStep1Post: 'button in Safari.',
      iosStep2: '2. Scroll down and tap Add to Home Screen, then tap Add for offline access and full-screen mode.',
      androidStep1Pre: '1. Tap the',
      androidStep1Btn: 'menu',
      androidStep1Post: 'icon (three dots) in the top-right corner of Chrome.',
      androidStep2: '2. Tap Add to Home screen (or Install app) and confirm Install to launch Maloxie full-screen.',
    },
    info: {
      title: 'About Maloxie & Support',
      subtitle: 'Quick guide and how to reach the creator',
      closeAria: 'Close information dialog',
      howItWorks: 'How it works',
      tip1: 'Create daily or weekly goals (1–7 days/week) and tap any habit card to check in.',
      tip2: 'Use Freeze Tokens on rest days so your streak stays protected without breaking momentum.',
      tip3: 'Start a Focus Timer or set daily reminder times for browser and background alerts.',
      tip4: 'Install on your phone: tap Install in the header, or open Chrome ⋮ → Add to Home screen (Android) / Safari Share → Add to Home Screen (iPhone/iPad).',
      contactTitle: 'Report an issue or send feedback',
      contactDescPre: 'Running into a sign-in loop, sync bug, or anything unexpected? Email',
      contactDescPost: 'directly and we’ll help get it sorted.',
      emailCta: email => `Email ${email}`,
      copiedEmail: 'Copied email',
      copyAddress: 'Copy address',
    },
    milestone: {
      unlocked: 'Milestone Unlocked',
      closeAria: 'Close celebration',
      daysSuffix: n => `· ${n} days`,
      keepGoing: 'Keep going',
      fallbackTitle: n => `${n}-Day Milestone`,
      fallbackSub: n => `${n} days of showing up for yourself. Keep the chain unbroken.`,
      entries: {
        3: { title: '3-Day Spark', subtitle: 'Three days in a row. The hardest part is starting — you just built momentum.' },
        7: { title: '7-Day Streak', subtitle: 'A full week of showing up. Consistency is turning into identity.' },
        14: { title: '14-Day Rhythm', subtitle: 'Two unbroken weeks. This habit is becoming part of your daily wiring.' },
        21: { title: '21-Day Ritual', subtitle: 'Three weeks strong. What used to take willpower now runs on groove.' },
        30: { title: '30-Day Legend', subtitle: 'A full month of discipline. Few people stay this consistent — take a bow.' },
        50: { title: '50-Day Force', subtitle: 'Fifty days without blinking. That is serious compounding.' },
        66: { title: '66-Day Automatic', subtitle: 'Research says 66 days locks in a habit for good. You made it.' },
        100: { title: '100-Day Century', subtitle: 'Triple digits. Unstoppable focus and follow-through.' },
        365: { title: '365-Day Mastery', subtitle: 'A full year of consistency. An extraordinary standard.' },
      },
    },
    toast: {
      regionAria: 'Habit reminders and timer alerts',
      preview: 'Notification preview',
      timerComplete: label => `Timer complete · ${label}`,
      reminder: label => `Reminder · ${label}`,
      timerSub: 'Session finished — tap Done to log today',
      streakActive: n => `${n}-day streak active`,
      readyToday: 'Ready to build consistency today',
      dismissAria: name => `Dismiss alert for ${name}`,
    },
    offline: {
      online: 'Back online · Syncing changes',
      offline: 'Offline mode · Cached data & timers active',
    },
    footer: {
      tagline: year => `Built for people who ship. © ${year} Maloxie`,
      credits: 'Components from React Drop and React Bits',
      infoSupport: 'Info & Support',
    },
    error: {
      title: 'Something went wrong',
      unexpected: 'An unexpected error occurred.',
      quota: 'Daily database quota exceeded. Please try again tomorrow.',
      tryAgain: 'Try again',
    },
  },

  es: {
    langSwitcher: { ariaLabel: 'Cambiar idioma', menuTitle: 'Idioma' },
    common: {
      close: 'Cerrar',
      cancel: 'Cancelar',
      save: 'Guardar',
      clear: 'Limpiar',
      create: 'Crear',
      done: 'Hecho',
      gotIt: 'Entendido',
      today: 'Hoy',
      yesterday: 'Ayer',
      days: 'días',
      minShort: 'min',
    },
    categories: {
      All: 'Todos',
      Mindfulness: 'Atención plena',
      Focus: 'Enfoque',
      Fitness: 'Ejercicio',
      Reflection: 'Reflexión',
      Other: 'Otro',
    },
    weeklyTargets: {
      dailyShort: 'Diario',
      dailyOption: 'Diario (7 d/sem)',
      perWeekShort: n => `${n}x/sem`,
      perWeekOption: n => (n === 1 ? '1 día / semana' : `${n} días / semana`),
    },
    nav: {
      habits: 'Hábitos',
      weekly: 'Semana',
      progress: 'Progreso',
      coach: 'Coach',
      askMaloxie: 'Preguntar',
      infoAria: 'Información de la app y contacto de soporte',
      infoTitle: 'Info y soporte',
      checkingSession: 'Verificando sesión…',
    },
    auth: {
      signIn: 'Iniciar sesión',
      signingIn: 'Iniciando…',
      signInGoogle: 'Iniciar sesión con Google',
      switchAccount: 'Cambiar cuenta',
      switching: 'Cambiando…',
      signOut: 'Cerrar sesión',
      account: 'Cuenta',
      cloudSyncActive: 'Sincronización en la nube activa',
      connectingAccount: 'Conectando cuenta…',
      syncedToCloud: 'Sincronizado en la nube',
      syncing: 'Sincronizando…',
      habitsLabel: 'Hábitos',
      streakDaysLabel: 'Días de racha',
      loopingNotice: '¿El inicio de sesión tarda o entra en bucle? Ábrelo en una nueva pestaña del navegador.',
      openInNewTab: 'Abrir en nueva pestaña',
      signInNewTab: 'Abrir en nueva pestaña',
      dismissError: 'Cerrar aviso',
      newTabOpenedPrefix: 'Abierto en una pestaña nueva — toca',
      newTabOpenedSuffix: 'abajo para completar el acceso.',
    },
    intro: {
      badgeAria: 'Emblema metálico de Maloxie',
      headingPrefix: 'Crea hábitos diarios que',
      headingHighlight: 'sí perduran',
      lead: 'Registra tus logros diarios, protege tus rachas con fichas de congelación, analiza tendencias de 7 días y sincroniza tu rutina en todos tus dispositivos.',
      useDemo: 'Usar demo',
      metaSync: 'Requiere iniciar sesión para sincronizar en la nube',
      metaDemo: 'El modo demo se guarda localmente en tu navegador',
      loopingQuestion: '¿El acceso se repite o está bloqueado?',
      pillarsAria: 'Funciones principales',
      p1Title: 'Registros diarios y congelación de racha',
      p1Desc: 'Organiza rutinas por categoría y etiquetas, guarda notas diarias y protege tu racha con fichas cuando surjan imprevistos.',
      p2Title: 'Análisis de 7 días',
      p2Desc: 'Consulta tu porcentaje semanal de un vistazo con gráficos de tendencia y barras por cada hábito.',
      p3Title: 'Recordatorios y coach personal',
      p3Desc: 'Programa avisos diarios por hábito y pide consejos a Maloxie Coach basados en tu historial en vivo.',
    },
    hero: {
      badge: 'Coach inteligente de hábitos',
      headingTop: 'Crea hábitos que',
      headingHighlight: 'sí perduran',
      sub: 'Maloxie convierte la constancia en un ritual diario. Registra, reflexiona y obtén análisis al instante de tu coach personal.',
      totalStreakDays: 'días de racha totales',
      doneToday: 'hechos hoy',
    },
    habitsSection: {
      title: 'Hábitos de hoy',
      syncedBadge: 'Sincronizado con tu cuenta',
      addHabit: 'Nuevo hábito',
      demoBannerTitle: 'Modo demo · Guarda tu progreso en la nube',
      demoBannerDesc: 'Inicia sesión con Google para respaldar tus hábitos, fichas de congelación y notas diarias.',
      newTabBtn: 'Nueva pestaña',
      newTabTitle: 'Úsalo si la ventana emergente está bloqueada o en bucle',
      exitDemo: 'Salir del demo',
      dismissPrompt: 'Ocultar aviso',
      namePlaceholder: 'Nombre del hábito (ej. Leer 20 páginas)',
      nameAria: 'Nombre del nuevo hábito',
      categoryAria: 'Categoría del hábito',
      weeklyGoalAria: 'Meta semanal del hábito',
      tagsPlaceholder: 'Etiquetas (separadas por coma, opcional)',
      tagsAria: 'Etiquetas iniciales',
      reminderLabel: 'Recordatorio',
      reminderAria: 'Hora del recordatorio diario (opcional)',
      loadingCloud: 'Cargando los hábitos de tu cuenta…',
    },
    remindersBar: {
      aria: 'Notificaciones diarias del navegador',
      noneSet: 'Sin recordatorios diarios',
      scheduledCount: n => `${n} ${n === 1 ? 'recordatorio diario programado' : 'recordatorios diarios programados'}`,
      bgActive: 'Notificaciones en segundo plano activas',
      browserEnabled: 'Alertas del navegador activadas',
      browserBlocked: 'Alertas del navegador bloqueadas (alertas internas activas)',
      inAppActive: 'Alertas internas activas',
      clickRemindHint: 'Toca Recordar en cualquier hábito para elegir hora',
      focusTimer: 'Temporizador',
      enableAlerts: 'Activar alertas',
      enablingPush: 'Activando…',
      enableBgPush: 'Activar push',
      updating: 'Actualizando…',
      pushOn: 'Push activo',
      pushOffTitle: 'Desactivar notificaciones Web Push',
      testAlert: 'Probar alerta',
    },
    board: {
      filterCategoryAria: 'Filtrar hábitos por categoría',
      searchPlaceholder: 'Buscar hábitos, etiquetas…',
      searchAria: 'Buscar hábitos',
      clearSearch: 'Limpiar búsqueda',
      grouped: 'Agrupado',
      grid: 'Cuadrícula',
      switchToGrid: 'Cambiar a cuadrícula',
      groupByCategory: 'Agrupar por categoría',
      filterTagAria: 'Filtrar hábitos por etiqueta',
      tagsHeading: 'Etiquetas',
      allTags: 'Todas',
      noMatch: 'Ningún hábito coincide con los filtros actuales.',
      resetFilters: 'Restablecer filtros',
      doneCount: (done, total) => `${done}/${total} hechos`,
      editHabit: 'Editar hábito',
      cancelEdit: 'Cancelar edición',
      habitNamePlaceholder: 'Nombre del hábito',
      editNameAria: 'Editar nombre del hábito',
      editCategoryAria: 'Editar categoría del hábito',
      editGoalAria: 'Editar meta semanal',
      accentColorAria: 'Color del hábito',
      selectColor: c => `Elegir color ${c}`,
      dailyReminder: 'Recordatorio diario',
      editReminderAria: 'Editar hora de recordatorio',
      clearReminder: 'Quitar recordatorio',
      streakDays: n => `Racha de ${n} d`,
      last7DaysAria: 'Últimos 7 días',
      tokenCount: n => `${n} ${n === 1 ? 'ficha' : 'fichas'}`,
      tokensTooltip: 'Fichas de congelación disponibles',
      frozenToday: 'Racha protegida hoy',
      useToken: 'Usar ficha',
      alreadyDoneTitle: 'Ya completado hoy',
      noTokensTitle: 'Sin fichas disponibles',
      useTokenTitle: 'Usa 1 ficha para proteger tu racha hoy',
      timerBtn: 'Tiempo',
      startTimerAria: name => `Iniciar temporizador para ${name}`,
      startTimerTitle: 'Iniciar temporizador de enfoque con alerta',
      remindBtn: 'Recordar',
      reminderAtAria: (time, name) => `Recordatorio diario a las ${time} para ${name}`,
      setReminderAria: name => `Configurar recordatorio para ${name}`,
      reminderAtTitle: time => `Recordatorio a las ${time}`,
      setReminderTitle: 'Configurar recordatorio diario',
      editTitle: 'Editar hábito',
      deleteConfirm: '¿Borrar?',
      deleteConfirmTitle: 'Toca de nuevo para eliminar',
      deleteTitle: 'Eliminar hábito',
      dailyAt: 'Cada día a las',
      turnOffReminder: 'Desactivar recordatorio',
      closeReminderPicker: 'Cerrar selector de hora',
      focusFor: 'Enfoque de',
      closeTimerPicker: 'Cerrar selector de tiempo',
      tagLimitReached: 'Límite de etiquetas (15)',
      addTagPlaceholder: 'Añadir etiqueta…',
      addTagAria: name => `Añadir etiqueta a ${name}`,
      saveTagAria: name => `Guardar etiqueta para ${name}`,
      addTagTitle: 'Añadir etiqueta',
      clearTagFilter: tag => `Quitar filtro #${tag}`,
      filterByTag: tag => `Filtrar por #${tag}`,
      removeTagTitle: tag => `Quitar #${tag}`,
      removeTagAria: (tag, name) => `Quitar etiqueta ${tag} de ${name}`,
      showFewerLogs: 'Ver menos notas',
      showAllLogs: n => `Ver las ${n} notas`,
      noteLimitReached: 'Límite de notas (50)',
      addNotePlaceholder: 'Añadir nota del día…',
      addNoteAria: name => `Añadir nota para ${name}`,
      saveNoteAria: name => `Guardar nota para ${name}`,
      addNoteTitle: 'Añadir nota',
    },
    guide: {
      aria: 'Guía de inicio',
      title: 'Empieza con un lienzo limpio',
      subtitle: 'Aún no hay hábitos creados. Sigue estos tres pasos para construir tu rutina diaria o semanal.',
      cta: 'Crear primer hábito',
      s1Title: 'Crea un hábito y su meta semanal',
      s1Desc: 'Ponle nombre, elige una categoría y define Diario o de 1 a 6 días por semana.',
      s2Title: 'Toca para marcar o congelar',
      s2Desc: 'Pulsa la tarjeta para registrar el día o usa una ficha de congelación al descansar.',
      s3Title: 'Usa temporizadores y calendario',
      s3Desc: 'Activa sesiones de enfoque, avisos diarios y observa cómo se llena tu mapa de calor.',
      startersLabel: 'Probar con una idea:',
      starters: {
        meditation: 'Meditación matutina',
        deepWork: 'Bloque de enfoque',
        fitness: 'Moverse / entrenar',
        reflection: 'Reflexión nocturna',
      },
    },
    timer: {
      regionAria: 'Temporizador de enfoque activo',
      running: 'Sesión de enfoque en curso',
      paused: 'Sesión en pausa',
      pauseBtn: 'Pausar',
      resumeBtn: 'Reanudar',
      add1mTitle: 'Añadir 1 minuto',
      resetAria: 'Reiniciar temporizador',
      muteAria: 'Silenciar sonido final',
      unmuteAria: 'Activar sonido final',
      chimeEnabled: 'Sonido activado',
      chimeMuted: 'Sonido silenciado',
      doneAndFinish: 'Completar',
      cancelAria: 'Cancelar temporizador',
      launcherTitle: 'Iniciar temporizador de enfoque con alerta',
      closeLauncher: 'Cerrar lanzador de temporizador',
      selectHabitAria: 'Elegir hábito para el temporizador',
      createFirst: 'Crea un hábito primero',
      presetsAria: 'Duraciones rápidas',
      customMinsAria: 'Minutos personalizados',
      startMins: m => `Iniciar ${m}m`,
    },
    weeklySection: {
      title: 'Cumplimiento de esta semana',
      last7Days: 'Últimos 7 días',
      checkInsAcross: (done, possible, count) =>
        `${done} de ${possible} registros en ${count} ${count === 1 ? 'hábito' : 'hábitos'}`,
      chartStyleAria: 'Estilo de gráfico',
      trend: 'Tendencia',
      dailyBars: 'Barras diarias',
      emptyTitle: 'Tu tendencia de 7 días empieza aquí',
      emptyDesc: 'Crea tu primer hábito y marca hoy para ver tus porcentajes diarios y mejores días.',
      addFirstHabit: 'Añadir primer hábito',
      weeklyAvg: 'Promedio semanal',
      totalCheckIns: (done, possible) => `${done}/${possible} registros totales`,
      todayCompletion: 'Avance de hoy',
      habitsDoneToday: (done, total) => `${done}/${total} hábitos hechos hoy`,
      strongestDay: 'Mejor día',
      noDaysLogged: 'Sin días registrados',
      chartAria: 'Gráfico de cumplimiento semanal de 7 días',
      avgLine: pct => `Prom. ${pct}%`,
      tooltipDone: (pct, done, total) => `${pct}% completado (${done}/${total} hábitos)`,
    },
    progress: {
      title: 'Tu progreso',
      desc: 'Una galería viva de constancia, metas semanales y registros de varios meses.',
      emptyTitle: 'Tu galería se ilumina con cada registro',
      emptyDesc: 'Cuando añadas hábitos y marques tus días, aquí verás tu mapa de calor de 16 semanas, rachas y metas.',
      last7Title: 'Actividad de los últimos 7 días',
      perHabitConsistency: 'Constancia por hábito',
      completed: 'Completado',
      missed: 'Pendiente',
      streakShort: n => `Racha ${n}d`,
      svgConsistencyHeader: 'CONSTANCIA 7 DÍAS',
      svgDayStreakWeek: pct => `días de racha · ${pct}% esta semana`,
      summaryAria: 'Resumen semanal',
      weeklyGoalPace: 'Ritmo de meta semanal',
      targetCheckIns: (done, slots) => `${done}/${slots} registros meta`,
      topHabit: 'Hábito destacado',
      thisWeekMeta: (done, target, streak) => `${done}/${target} esta sem · racha ${streak}d`,
      noActivity: 'Sin actividad aún',
    },
    calendar: {
      aria: 'Calendario de constancia a largo plazo',
      title: 'Calendario de 16 semanas y mensual',
      statsBadge: (checkIns, activeDays) => `${checkIns} registros · ${activeDays} días activos`,
      subtitle: 'Historial de constancia a largo plazo en metas semanales y registros diarios.',
      filterAria: 'Filtrar calendario por hábito',
      allHabits: n => `Todos los hábitos (${n})`,
      modeAria: 'Vista del calendario',
      weeks16: '16 semanas',
      month: 'Mes',
      heatmapAria: 'Mapa de calor de 16 semanas',
      monthAria: 'Calendario mensual de hábitos',
      prevMonth: 'Mes anterior',
      nextMonth: 'Mes siguiente',
      upcomingDate: 'Fecha futura',
      noCheckIns: 'Sin registros en esta fecha',
      less: 'Menos',
      more: 'Más',
      cellAria: (date, done, total) => `${date}: ${done} de ${total} completados`,
    },
    coach: {
      sectionTitle: 'Habla con Maloxie',
      sectionDesc: 'Tu esfera de análisis de hábitos. Pregunta sobre tus rachas, bloqueos o en qué enfocarte hoy.',
      orbLabel: 'Maloxie Coach',
      panelTitle: 'Coach de Hábitos Maloxie',
      openAria: 'Abrir chat de Maloxie',
      closeAria: 'Cerrar',
      resetAria: 'Reiniciar conversación',
      welcome: 'Hola, soy Maloxie. Pregúntame sobre tus hábitos, rachas, etiquetas o recordatorios; todo se calcula con tus datos en vivo.',
      quickPrompts: [
        'Resumir mi semana',
        'Proteger mis rachas',
        '¿Dónde estoy fallando?',
        '¿En qué enfocarme hoy?',
      ],
      placeholder: 'Pregunta sobre tus hábitos…',
      sendAria: 'Enviar mensaje',
      hint: 'Toca “Preguntar” arriba o la esfera para abrir el chat',
    },
    pwa: {
      installBtn: 'Instalar',
      installAria: 'Añadir Maloxie a la pantalla de inicio',
      installTitle: 'Añadir Maloxie a tu pantalla de inicio',
      modalTitle: 'Añadir a pantalla de inicio',
      closeGuide: 'Cerrar guía de instalación',
      deviceTabsAria: 'Elegir dispositivo',
      iosStep1Pre: '1. Toca el botón',
      iosStep1Btn: 'Compartir',
      iosStep1Post: 'en Safari.',
      iosStep2: '2. Desliza hacia abajo, toca Añadir a pantalla de inicio y luego Añadir para acceso sin conexión.',
      androidStep1Pre: '1. Toca el ícono de',
      androidStep1Btn: 'menú',
      androidStep1Post: '(tres puntos) arriba a la derecha en Chrome.',
      androidStep2: '2. Toca Añadir a pantalla de inicio (o Instalar aplicación) y confirma Instalar.',
    },
    info: {
      title: 'Acerca de Maloxie y Soporte',
      subtitle: 'Guía rápida y contacto directo',
      closeAria: 'Cerrar ventana de información',
      howItWorks: 'Cómo funciona',
      tip1: 'Crea metas diarias o semanales (1–7 días/sem) y toca cualquier tarjeta para marcar el día.',
      tip2: 'Usa fichas de congelación en días de descanso para proteger tu racha sin perder impulso.',
      tip3: 'Inicia un temporizador de enfoque o programa recordatorios diarios en tu navegador.',
      tip4: 'Instálala en tu teléfono: toca Instalar arriba, o Chrome ⋮ → Añadir a pantalla de inicio (Android) / Safari Compartir → Añadir a pantalla de inicio (iPhone/iPad).',
      contactTitle: 'Reportar un problema o enviar sugerencias',
      contactDescPre: '¿Tienes algún problema con el inicio de sesión o la sincronización? Escribe a',
      contactDescPost: 'y te ayudaremos pronto.',
      emailCta: email => `Escribir a ${email}`,
      copiedEmail: 'Correo copiado',
      copyAddress: 'Copiar correo',
    },
    milestone: {
      unlocked: 'Logro desbloqueado',
      closeAria: 'Cerrar celebración',
      daysSuffix: n => `· ${n} días`,
      keepGoing: 'Seguir adelante',
      fallbackTitle: n => `Meta de ${n} días`,
      fallbackSub: n => `${n} días cumpliendo contigo. Mantén la cadena intacta.`,
      entries: {
        3: { title: 'Chispa de 3 días', subtitle: 'Tres días seguidos. Empezar es lo más difícil y ya tomaste impulso.' },
        7: { title: 'Racha de 7 días', subtitle: 'Una semana completa cumpliendo. La constancia se vuelve identidad.' },
        14: { title: 'Ritmo de 14 días', subtitle: 'Dos semanas sin fallar. Este hábito ya forma parte de tu rutina.' },
        21: { title: 'Ritual de 21 días', subtitle: 'Tres semanas firmes. Lo que antes costaba esfuerzo ahora fluye.' },
        30: { title: 'Leyenda de 30 días', subtitle: 'Un mes entero de disciplina. Muy pocos llegan tan lejos.' },
        50: { title: 'Fuerza de 50 días', subtitle: 'Cincuenta días sin parar. Eso es progreso compuesto real.' },
        66: { title: '66 días automáticos', subtitle: 'Sesenta y seis días consolidan un hábito para siempre. ¡Lo lograste!' },
        100: { title: 'Centenario: 100 días', subtitle: 'Tres cifras. Enfoque y constancia imparables.' },
        365: { title: 'Maestría de 365 días', subtitle: 'Un año completo de constancia. Un estándar extraordinario.' },
      },
    },
    toast: {
      regionAria: 'Recordatorios y alertas del temporizador',
      preview: 'Vista previa',
      timerComplete: label => `Temporizador listo · ${label}`,
      reminder: label => `Recordatorio · ${label}`,
      timerSub: 'Sesión terminada — toca Hecho para registrar hoy',
      streakActive: n => `Racha de ${n} días activa`,
      readyToday: 'Listo para sumar constancia hoy',
      dismissAria: name => `Descartar alerta de ${name}`,
    },
    offline: {
      online: 'Conectado · Sincronizando cambios',
      offline: 'Sin conexión · Datos locales y temporizador activos',
    },
    footer: {
      tagline: year => `Creado para avanzar cada día. © ${year} Maloxie`,
      credits: 'Componentes de React Drop y React Bits',
      infoSupport: 'Info y Soporte',
    },
    error: {
      title: 'Algo salió mal',
      unexpected: 'Ocurrió un error inesperado.',
      quota: 'Se superó la cuota diaria de la base de datos. Inténtalo mañana.',
      tryAgain: 'Reintentar',
    },
  },

  pt: {
    langSwitcher: { ariaLabel: 'Mudar idioma', menuTitle: 'Idioma' },
    common: {
      close: 'Fechar',
      cancel: 'Cancelar',
      save: 'Salvar',
      clear: 'Limpar',
      create: 'Criar',
      done: 'Concluir',
      gotIt: 'Entendi',
      today: 'Hoje',
      yesterday: 'Ontem',
      days: 'dias',
      minShort: 'min',
    },
    categories: {
      All: 'Todos',
      Mindfulness: 'Atenção plena',
      Focus: 'Foco',
      Fitness: 'Treino',
      Reflection: 'Reflexão',
      Other: 'Outro',
    },
    weeklyTargets: {
      dailyShort: 'Diário',
      dailyOption: 'Diário (7d/sem)',
      perWeekShort: n => `${n}x/sem`,
      perWeekOption: n => (n === 1 ? '1 dia / semana' : `${n} dias / semana`),
    },
    nav: {
      habits: 'Hábitos',
      weekly: 'Semana',
      progress: 'Progresso',
      coach: 'Coach',
      askMaloxie: 'Perguntar',
      infoAria: 'Informações do app e suporte',
      infoTitle: 'Info e suporte',
      checkingSession: 'Verificando sessão…',
    },
    auth: {
      signIn: 'Entrar',
      signingIn: 'Entrando…',
      signInGoogle: 'Entrar com Google',
      switchAccount: 'Trocar conta',
      switching: 'Trocando…',
      signOut: 'Sair',
      account: 'Conta',
      cloudSyncActive: 'Sincronização na nuvem ativa',
      connectingAccount: 'Conectando conta…',
      syncedToCloud: 'Sincronizado na nuvem',
      syncing: 'Sincronizando…',
      habitsLabel: 'Hábitos',
      streakDaysLabel: 'Dias de sequência',
      loopingNotice: 'O login está demorando ou em loop? Abra o login em uma nova aba do navegador.',
      openInNewTab: 'Abrir em nova aba',
      signInNewTab: 'Entrar em nova aba',
      dismissError: 'Fechar aviso',
      newTabOpenedPrefix: 'Aberto em uma nova aba — toque em',
      newTabOpenedSuffix: 'abaixo para concluir o login.',
    },
    intro: {
      badgeAria: 'Emblema metálico da Maloxie',
      headingPrefix: 'Crie hábitos diários que',
      headingHighlight: 'realmente ficam',
      lead: 'Registre check-ins diários, proteja sequências com fichas de congelamento, acompanhe tendências de 7 dias e sincronize tudo entre dispositivos.',
      useDemo: 'Usar demo',
      metaSync: 'Login necessário para sincronizar na nuvem',
      metaDemo: 'O modo demo salva localmente no seu navegador',
      loopingQuestion: 'Login em loop ou bloqueado?',
      pillarsAria: 'Recursos principais',
      p1Title: 'Check-ins diários e congelamento',
      p1Desc: 'Organize rotinas por categoria e tags, escreva notas diárias e proteja sua sequência com fichas nos dias corridos.',
      p2Title: 'Análise de 7 dias',
      p2Desc: 'Veja sua taxa de conclusão da semana com gráficos de tendência, barras diárias e progresso por hábito.',
      p3Title: 'Lembretes e coach de hábitos',
      p3Desc: 'Agende lembretes diários por hábito e peça recomendações ao Maloxie Coach com base nos seus dados reais.',
    },
    hero: {
      badge: 'Coach inteligente de hábitos',
      headingTop: 'Crie hábitos que',
      headingHighlight: 'realmente ficam',
      sub: 'A Maloxie transforma consistência em ritual diário. Registre, reflita e receba insights do seu coach pessoal.',
      totalStreakDays: 'dias totais de sequência',
      doneToday: 'feitos hoje',
    },
    habitsSection: {
      title: 'Hábitos de hoje',
      syncedBadge: 'Sincronizado com a conta',
      addHabit: 'Novo hábito',
      demoBannerTitle: 'Modo demo · Salve seu progresso na nuvem',
      demoBannerDesc: 'Entre com o Google para fazer backup dos seus hábitos, fichas de congelamento e notas diárias.',
      newTabBtn: 'Nova aba',
      newTabTitle: 'Use se o popup de login estiver bloqueado ou em loop',
      exitDemo: 'Sair do demo',
      dismissPrompt: 'Dispensar aviso',
      namePlaceholder: 'Nome do hábito (ex: Ler 20 páginas)',
      nameAria: 'Nome do novo hábito',
      categoryAria: 'Categoria do hábito',
      weeklyGoalAria: 'Meta semanal do hábito',
      tagsPlaceholder: 'Tags (separadas por vírgula, opcional)',
      tagsAria: 'Tags iniciais',
      reminderLabel: 'Lembrete',
      reminderAria: 'Horário do lembrete diário (opcional)',
      loadingCloud: 'Carregando os hábitos da sua conta…',
    },
    remindersBar: {
      aria: 'Notificações diárias do navegador',
      noneSet: 'Nenhum lembrete diário',
      scheduledCount: n => `${n} ${n === 1 ? 'lembrete diário agendado' : 'lembretes diários agendados'}`,
      bgActive: 'Push em segundo plano ativo',
      browserEnabled: 'Notificações do navegador ativadas',
      browserBlocked: 'Notificações bloqueadas (alertas no app ativos)',
      inAppActive: 'Alertas no app ativos',
      clickRemindHint: 'Toque em Lembrete em qualquer hábito para definir a hora',
      focusTimer: 'Timer de foco',
      enableAlerts: 'Ativar alertas',
      enablingPush: 'Ativando…',
      enableBgPush: 'Ativar push',
      updating: 'Atualizando…',
      pushOn: 'Push ativo',
      pushOffTitle: 'Desativar notificações Web Push',
      testAlert: 'Testar alerta',
    },
    board: {
      filterCategoryAria: 'Filtrar hábitos por categoria',
      searchPlaceholder: 'Buscar hábitos, tags…',
      searchAria: 'Buscar hábitos',
      clearSearch: 'Limpar busca',
      grouped: 'Agrupado',
      grid: 'Grade',
      switchToGrid: 'Mudar para grade',
      groupByCategory: 'Agrupar por categoria',
      filterTagAria: 'Filtrar hábitos por tag',
      tagsHeading: 'Tags',
      allTags: 'Todas as tags',
      noMatch: 'Nenhum hábito corresponde aos filtros atuais.',
      resetFilters: 'Limpar filtros',
      doneCount: (done, total) => `${done}/${total} feitos`,
      editHabit: 'Editar hábito',
      cancelEdit: 'Cancelar edição',
      habitNamePlaceholder: 'Nome do hábito',
      editNameAria: 'Editar nome do hábito',
      editCategoryAria: 'Editar categoria',
      editGoalAria: 'Editar meta semanal',
      accentColorAria: 'Cor do hábito',
      selectColor: c => `Selecionar cor ${c}`,
      dailyReminder: 'Lembrete diário',
      editReminderAria: 'Editar horário do lembrete',
      clearReminder: 'Limpar lembrete',
      streakDays: n => `Sequência de ${n} d`,
      last7DaysAria: 'Últimos 7 dias',
      tokenCount: n => `${n} ${n === 1 ? 'ficha' : 'fichas'}`,
      tokensTooltip: 'Fichas de congelamento restantes',
      frozenToday: 'Sequência protegida hoje',
      useToken: 'Usar ficha',
      alreadyDoneTitle: 'Já concluído hoje',
      noTokensTitle: 'Sem fichas restantes',
      useTokenTitle: 'Use 1 ficha para proteger sua sequência hoje',
      timerBtn: 'Timer',
      startTimerAria: name => `Iniciar timer para ${name}`,
      startTimerTitle: 'Iniciar timer de foco com alerta',
      remindBtn: 'Lembrete',
      reminderAtAria: (time, name) => `Lembrete diário às ${time} para ${name}`,
      setReminderAria: name => `Definir lembrete diário para ${name}`,
      reminderAtTitle: time => `Lembrete diário às ${time}`,
      setReminderTitle: 'Definir lembrete diário',
      editTitle: 'Editar hábito',
      deleteConfirm: 'Excluir?',
      deleteConfirmTitle: 'Toque novamente para excluir',
      deleteTitle: 'Excluir hábito',
      dailyAt: 'Todos os dias às',
      turnOffReminder: 'Desativar lembrete',
      closeReminderPicker: 'Fechar seletor de hora',
      focusFor: 'Focar por',
      closeTimerPicker: 'Fechar seletor de timer',
      tagLimitReached: 'Limite de tags atingido (15)',
      addTagPlaceholder: 'Adicionar tag…',
      addTagAria: name => `Adicionar tag em ${name}`,
      saveTagAria: name => `Salvar tag de ${name}`,
      addTagTitle: 'Adicionar tag',
      clearTagFilter: tag => `Limpar filtro #${tag}`,
      filterByTag: tag => `Filtrar por #${tag}`,
      removeTagTitle: tag => `Remover #${tag}`,
      removeTagAria: (tag, name) => `Remover tag ${tag} de ${name}`,
      showFewerLogs: 'Mostrar menos notas',
      showAllLogs: n => `Mostrar todas as ${n} notas`,
      noteLimitReached: 'Limite de notas atingido (50)',
      addNotePlaceholder: 'Adicionar nota do dia…',
      addNoteAria: name => `Adicionar nota em ${name}`,
      saveNoteAria: name => `Salvar nota de ${name}`,
      addNoteTitle: 'Adicionar nota',
    },
    guide: {
      aria: 'Guia inicial',
      title: 'Comece com a tela limpa',
      subtitle: 'Ainda não há hábitos salvos. Siga estes três passos para montar sua rotina diária ou semanal.',
      cta: 'Criar primeiro hábito',
      s1Title: 'Adicione um hábito e meta semanal',
      s1Desc: 'Dê um nome, escolha a categoria e defina Diário ou de 1 a 6 dias por semana.',
      s2Title: 'Toque para marcar ou congelar',
      s2Desc: 'Toque no cartão para concluir hoje ou use uma ficha de congelamento nos dias de descanso.',
      s3Title: 'Use timers e acompanhe o progresso',
      s3Desc: 'Ative sessões de foco, defina lembretes e veja seu mapa de calor ganhar forma.',
      startersLabel: 'Preencher uma ideia rápida:',
      starters: {
        meditation: 'Meditação matinal',
        deepWork: 'Bloco de foco',
        fitness: 'Treinar / movimentar',
        reflection: 'Reflexão noturna',
      },
    },
    timer: {
      regionAria: 'Timer de foco ativo',
      running: 'Sessão de foco em andamento',
      paused: 'Sessão pausada',
      pauseBtn: 'Pausar',
      resumeBtn: 'Retomar',
      add1mTitle: 'Adicionar 1 minuto',
      resetAria: 'Reiniciar timer',
      muteAria: 'Silenciar som final',
      unmuteAria: 'Ativar som final',
      chimeEnabled: 'Som ativado',
      chimeMuted: 'Som silenciado',
      doneAndFinish: 'Concluir',
      cancelAria: 'Cancelar timer',
      launcherTitle: 'Iniciar timer de foco com alerta',
      closeLauncher: 'Fechar seletor de timer',
      selectHabitAria: 'Escolher hábito para o timer',
      createFirst: 'Crie um hábito primeiro',
      presetsAria: 'Durações predefinidas',
      customMinsAria: 'Minutos personalizados',
      startMins: m => `Iniciar ${m}m`,
    },
    weeklySection: {
      title: 'Conclusão desta semana',
      last7Days: 'Últimos 7 dias',
      checkInsAcross: (done, possible, count) =>
        `${done} de ${possible} check-ins em ${count} ${count === 1 ? 'hábito' : 'hábitos'}`,
      chartStyleAria: 'Estilo do gráfico',
      trend: 'Tendência',
      dailyBars: 'Barras diárias',
      emptyTitle: 'Sua tendência de 7 dias começa aqui',
      emptyDesc: 'Crie seu primeiro hábito e faça check-in hoje para ver sua taxa diária e melhores dias.',
      addFirstHabit: 'Adicionar primeiro hábito',
      weeklyAvg: 'Média semanal',
      totalCheckIns: (done, possible) => `${done}/${possible} check-ins totais`,
      todayCompletion: 'Conclusão de hoje',
      habitsDoneToday: (done, total) => `${done}/${total} hábitos feitos hoje`,
      strongestDay: 'Melhor dia',
      noDaysLogged: 'Nenhum dia registrado',
      chartAria: 'Gráfico de conclusão dos últimos 7 dias',
      avgLine: pct => `Média ${pct}%`,
      tooltipDone: (pct, done, total) => `${pct}% concluído (${done}/${total} hábitos)`,
    },
    progress: {
      title: 'Seu progresso',
      desc: 'Uma galeria viva de consistência, metas semanais e registros de vários meses.',
      emptyTitle: 'Sua galeria ganha vida conforme você registra',
      emptyDesc: 'Depois de criar um hábito e fazer check-ins, este espaço exibe seu mapa de 16 semanas, cartões de sequência e metas.',
      last7Title: 'Atividade dos últimos 7 dias',
      perHabitConsistency: 'Consistência por hábito',
      completed: 'Concluído',
      missed: 'Pendente',
      streakShort: n => `Seq. ${n}d`,
      svgConsistencyHeader: 'CONSISTÊNCIA 7 DIAS',
      svgDayStreakWeek: pct => `dias seguidos · ${pct}% na semana`,
      summaryAria: 'Resumo semanal',
      weeklyGoalPace: 'Ritmo da meta semanal',
      targetCheckIns: (done, slots) => `${done}/${slots} check-ins meta`,
      topHabit: 'Hábito em destaque',
      thisWeekMeta: (done, target, streak) => `${done}/${target} na sem · ${streak}d seq.`,
      noActivity: 'Sem atividade ainda',
    },
    calendar: {
      aria: 'Calendário de consistência de longo prazo',
      title: 'Calendário de 16 semanas e mensal',
      statsBadge: (checkIns, activeDays) => `${checkIns} check-ins · ${activeDays} dias ativos`,
      subtitle: 'Histórico de consistência de longo prazo em metas semanais e check-ins diários.',
      filterAria: 'Filtrar calendário por hábito',
      allHabits: n => `Todos os hábitos (${n})`,
      modeAria: 'Modo de visualização',
      weeks16: '16 semanas',
      month: 'Mês',
      heatmapAria: 'Mapa de calor de 16 semanas',
      monthAria: 'Calendário mensal de hábitos',
      prevMonth: 'Mês anterior',
      nextMonth: 'Próximo mês',
      upcomingDate: 'Data futura',
      noCheckIns: 'Nenhum check-in registrado nesta data',
      less: 'Menos',
      more: 'Mais',
      cellAria: (date, done, total) => `${date}: ${done} de ${total} concluídos`,
    },
    coach: {
      sectionTitle: 'Fale com a Maloxie',
      sectionDesc: 'Sua esfera pessoal de hábitos. Pergunte sobre sequências, bloqueios ou onde focar hoje.',
      orbLabel: 'Maloxie Coach',
      panelTitle: 'Coach de Hábitos Maloxie',
      openAria: 'Abrir chat Maloxie',
      closeAria: 'Fechar',
      resetAria: 'Reiniciar conversa',
      welcome: 'Olá, eu sou a Maloxie. Pergunte sobre seus hábitos, sequências, tags ou lembretes — tudo é analisado direto dos seus dados ao vivo.',
      quickPrompts: [
        'Resumir minha semana',
        'Proteger sequências',
        'Onde estou falhando?',
        'O que focar hoje?',
      ],
      placeholder: 'Pergunte sobre seus hábitos…',
      sendAria: 'Enviar mensagem',
      hint: 'Toque em “Perguntar” no menu ou na esfera para abrir o chat',
    },
    pwa: {
      installBtn: 'Instalar',
      installAria: 'Adicionar Maloxie à Tela Inicial',
      installTitle: 'Adicionar Maloxie à Tela Inicial',
      modalTitle: 'Adicionar à Tela Inicial',
      closeGuide: 'Fechar guia de instalação',
      deviceTabsAria: 'Escolher dispositivo',
      iosStep1Pre: '1. Toque no botão',
      iosStep1Btn: 'Compartilhar',
      iosStep1Post: 'no Safari.',
      iosStep2: '2. Role para baixo, toque em Adicionar à Tela de Início e depois em Adicionar.',
      androidStep1Pre: '1. Toque no ícone de',
      androidStep1Btn: 'menu',
      androidStep1Post: '(três pontos) no canto superior direito do Chrome.',
      androidStep2: '2. Toque em Adicionar à tela inicial (ou Instalar aplicativo) e confirme Instalar.',
    },
    info: {
      title: 'Sobre a Maloxie e Suporte',
      subtitle: 'Guia rápido e contato direto',
      closeAria: 'Fechar janela de informações',
      howItWorks: 'Como funciona',
      tip1: 'Crie metas diárias ou semanais (1–7 dias/sem) e toque em qualquer cartão para concluir hoje.',
      tip2: 'Use fichas de congelamento nos dias de pausa para proteger sua sequência.',
      tip3: 'Inicie um Timer de Foco ou configure lembretes diários no navegador.',
      tip4: 'Instale no celular: toque em Instalar no topo, ou Chrome ⋮ → Adicionar à tela inicial (Android) / Safari Compartilhar → Adicionar à Tela de Início (iPhone/iPad).',
      contactTitle: 'Relatar problema ou enviar feedback',
      contactDescPre: 'Encontrou erro de login ou sincronização? Envie um e-mail para',
      contactDescPost: 'e ajudaremos você.',
      emailCta: email => `Enviar para ${email}`,
      copiedEmail: 'E-mail copiado',
      copyAddress: 'Copiar endereço',
    },
    milestone: {
      unlocked: 'Marco desbloqueado',
      closeAria: 'Fechar celebração',
      daysSuffix: n => `· ${n} dias`,
      keepGoing: 'Continuar',
      fallbackTitle: n => `Marco de ${n} dias`,
      fallbackSub: n => `${n} dias mantendo sua palavra. Continue firme na corrente.`,
      entries: {
        3: { title: 'Faísca de 3 dias', subtitle: 'Três dias seguidos. Começar é o mais difícil e você já embalou.' },
        7: { title: 'Sequência de 7 dias', subtitle: 'Uma semana inteira aparecendo. A consistência está virando hábito.' },
        14: { title: 'Ritmo de 14 dias', subtitle: 'Duas semanas sem quebrar. Esse hábito já faz parte do seu dia.' },
        21: { title: 'Ritual de 21 dias', subtitle: 'Três semanas firmes. O que exigia esforço agora flui naturalmente.' },
        30: { title: 'Lenda de 30 dias', subtitle: 'Um mês inteiro de disciplina. Poucos mantêm esse ritmo.' },
        50: { title: 'Força de 50 dias', subtitle: 'Cinquenta dias sem falhar. Isso é resultado composto de verdade.' },
        66: { title: '66 dias no automático', subtitle: 'Sessenta e seis dias consolidam um hábito de vez. Você conseguiu!' },
        100: { title: 'Centenário: 100 dias', subtitle: 'Três dígitos. Foco e entrega imparáveis.' },
        365: { title: 'Maestria de 365 dias', subtitle: 'Um ano inteiro de constância. Um padrão extraordinário.' },
      },
    },
    toast: {
      regionAria: 'Lembretes e alertas do timer',
      preview: 'Prévia de notificação',
      timerComplete: label => `Timer concluído · ${label}`,
      reminder: label => `Lembrete · ${label}`,
      timerSub: 'Sessão encerrada — toque em Concluir para registrar hoje',
      streakActive: n => `Sequência de ${n} dias ativa`,
      readyToday: 'Pronto para construir consistência hoje',
      dismissAria: name => `Dispensar alerta de ${name}`,
    },
    offline: {
      online: 'De volta online · Sincronizando alterações',
      offline: 'Modo offline · Dados em cache e timers ativos',
    },
    footer: {
      tagline: year => `Feito para quem executa. © ${year} Maloxie`,
      credits: 'Componentes de React Drop e React Bits',
      infoSupport: 'Info e Suporte',
    },
    error: {
      title: 'Algo deu errado',
      unexpected: 'Ocorreu um erro inesperado.',
      quota: 'Cota diária do banco atingida. Tente novamente amanhã.',
      tryAgain: 'Tentar novamente',
    },
  },

  it: {
    langSwitcher: { ariaLabel: 'Cambia lingua', menuTitle: 'Lingua' },
    common: {
      close: 'Chiudi',
      cancel: 'Annulla',
      save: 'Salva',
      clear: 'Cancella',
      create: 'Crea',
      done: 'Fatto',
      gotIt: 'Ho capito',
      today: 'Oggi',
      yesterday: 'Ieri',
      days: 'giorni',
      minShort: 'min',
    },
    categories: {
      All: 'Tutte',
      Mindfulness: 'Consapevolezza',
      Focus: 'Focus',
      Fitness: 'Allenamento',
      Reflection: 'Riflessione',
      Other: 'Altro',
    },
    weeklyTargets: {
      dailyShort: 'Ogni giorno',
      dailyOption: 'Ogni giorno (7g/sett)',
      perWeekShort: n => `${n}x/sett`,
      perWeekOption: n => (n === 1 ? '1 giorno / settimana' : `${n} giorni / settimana`),
    },
    nav: {
      habits: 'Abitudini',
      weekly: 'Settimana',
      progress: 'Progressi',
      coach: 'Coach',
      askMaloxie: 'Chiedi',
      infoAria: 'Informazioni sull’app e supporto',
      infoTitle: 'Info e supporto',
      checkingSession: 'Verifica sessione…',
    },
    auth: {
      signIn: 'Accedi',
      signingIn: 'Accesso…',
      signInGoogle: 'Accedi con Google',
      switchAccount: 'Cambia account',
      switching: 'Cambio…',
      signOut: 'Esci',
      account: 'Account',
      cloudSyncActive: 'Sincronizzazione cloud attiva',
      connectingAccount: 'Connessione account…',
      syncedToCloud: 'Sincronizzato sul cloud',
      syncing: 'Sincronizzazione…',
      habitsLabel: 'Abitudini',
      streakDaysLabel: 'Giorni di serie',
      loopingNotice: 'L’accesso richiede troppo tempo o è bloccato? Apri l’accesso in una nuova scheda.',
      openInNewTab: 'Apri in nuova scheda',
      signInNewTab: 'Accedi in nuova scheda',
      dismissError: 'Chiudi avviso',
      newTabOpenedPrefix: 'Aperto in una nuova scheda — tocca',
      newTabOpenedSuffix: 'qui sotto per completare l’accesso.',
    },
    intro: {
      badgeAria: 'Emblema metallico Maloxie',
      headingPrefix: 'Costruisci abitudini che',
      headingHighlight: 'restano davvero',
      lead: 'Registra i check-in quotidiani, proteggi le serie con i gettoni congelamento, analizza i trend di 7 giorni e sincronizza su ogni dispositivo.',
      useDemo: 'Usa demo',
      metaSync: 'Accesso richiesto per la sincronizzazione cloud',
      metaDemo: 'La modalità demo salva localmente nel browser',
      loopingQuestion: 'Accesso in loop o bloccato?',
      pillarsAria: 'Funzionalità principali',
      p1Title: 'Check-in quotidiani e congelamento',
      p1Desc: 'Organizza le routine per categoria e tag, salva note giornaliere e proteggi le serie con i gettoni quando serve.',
      p2Title: 'Analisi di 7 giorni',
      p2Desc: 'Controlla a colpo d’occhio la percentuale settimanale con grafici di tendenza, barre e dettagli per abitudine.',
      p3Title: 'Promemoria e habit coach',
      p3Desc: 'Imposta avvisi giornalieri per ogni abitudine e chiedi consigli a Maloxie Coach dai tuoi dati dal vivo.',
    },
    hero: {
      badge: 'Habit coach intelligente',
      headingTop: 'Costruisci abitudini che',
      headingHighlight: 'restano davvero',
      sub: 'Maloxie trasforma la costanza in un rituale quotidiano. Traccia, rifletti e ottieni analisi dal tuo coach personale.',
      totalStreakDays: 'giorni di serie totali',
      doneToday: 'fatte oggi',
    },
    habitsSection: {
      title: 'Abitudini di oggi',
      syncedBadge: 'Sincronizzato con l’account',
      addHabit: 'Aggiungi',
      demoBannerTitle: 'Modalità demo · Salva i progressi tra dispositivi',
      demoBannerDesc: 'Accedi con Google per salvare abitudini, gettoni congelamento e note quotidiane sul tuo account.',
      newTabBtn: 'Nuova scheda',
      newTabTitle: 'Usa questa opzione se il popup di accesso è bloccato',
      exitDemo: 'Esci da demo',
      dismissPrompt: 'Chiudi avviso',
      namePlaceholder: 'Nome abitudine (es. Leggere 20 pagine)',
      nameAria: 'Nome nuova abitudine',
      categoryAria: 'Categoria abitudine',
      weeklyGoalAria: 'Obiettivo settimanale',
      tagsPlaceholder: 'Tag (separati da virgola, opzionale)',
      tagsAria: 'Tag iniziali',
      reminderLabel: 'Promemoria',
      reminderAria: 'Orario promemoria giornaliero (opzionale)',
      loadingCloud: 'Caricamento abitudini dell’account…',
    },
    remindersBar: {
      aria: 'Notifiche giornaliere del browser',
      noneSet: 'Nessun promemoria impostato',
      scheduledCount: n => `${n} ${n === 1 ? 'promemoria giornaliero attivo' : 'promemoria giornalieri attivi'}`,
      bgActive: 'Push in background attivo',
      browserEnabled: 'Notifiche browser attive',
      browserBlocked: 'Notifiche bloccate (avvisi in-app attivi)',
      inAppActive: 'Avvisi in-app attivi',
      clickRemindHint: 'Tocca Avvisa su un’abitudine per impostare l’orario',
      focusTimer: 'Timer focus',
      enableAlerts: 'Attiva avvisi',
      enablingPush: 'Attivazione…',
      enableBgPush: 'Attiva push',
      updating: 'Aggiornamento…',
      pushOn: 'Push attivo',
      pushOffTitle: 'Disattiva notifiche Web Push',
      testAlert: 'Prova avviso',
    },
    board: {
      filterCategoryAria: 'Filtra abitudini per categoria',
      searchPlaceholder: 'Cerca abitudini, tag…',
      searchAria: 'Cerca abitudini',
      clearSearch: 'Cancella ricerca',
      grouped: 'Raggruppato',
      grid: 'Griglia',
      switchToGrid: 'Passa a griglia',
      groupByCategory: 'Raggruppa per categoria',
      filterTagAria: 'Filtra abitudini per tag',
      tagsHeading: 'Tag',
      allTags: 'Tutti i tag',
      noMatch: 'Nessuna abitudine corrisponde ai filtri attuali.',
      resetFilters: 'Ripristina filtri',
      doneCount: (done, total) => `${done}/${total} fatte`,
      editHabit: 'Modifica abitudine',
      cancelEdit: 'Annulla modifica',
      habitNamePlaceholder: 'Nome abitudine',
      editNameAria: 'Modifica nome abitudine',
      editCategoryAria: 'Modifica categoria',
      editGoalAria: 'Modifica obiettivo settimanale',
      accentColorAria: 'Colore abitudine',
      selectColor: c => `Seleziona colore ${c}`,
      dailyReminder: 'Promemoria giornaliero',
      editReminderAria: 'Modifica orario promemoria',
      clearReminder: 'Rimuovi promemoria',
      streakDays: n => `Serie di ${n} g`,
      last7DaysAria: 'Ultimi 7 giorni',
      tokenCount: n => `${n} ${n === 1 ? 'gettone' : 'gettoni'}`,
      tokensTooltip: 'Gettoni congelamento disponibili',
      frozenToday: 'Serie protetta oggi',
      useToken: 'Usa gettone',
      alreadyDoneTitle: 'Già completata oggi',
      noTokensTitle: 'Nessun gettone rimasto',
      useTokenTitle: 'Usa 1 gettone per proteggere la tua serie oggi',
      timerBtn: 'Timer',
      startTimerAria: name => `Avvia timer focus per ${name}`,
      startTimerTitle: 'Avvia timer focus con avviso finale',
      remindBtn: 'Avvisa',
      reminderAtAria: (time, name) => `Promemoria alle ${time} per ${name}`,
      setReminderAria: name => `Imposta promemoria per ${name}`,
      reminderAtTitle: time => `Promemoria alle ${time}`,
      setReminderTitle: 'Imposta promemoria giornaliero',
      editTitle: 'Modifica abitudine',
      deleteConfirm: 'Elimina?',
      deleteConfirmTitle: 'Tocca ancora per eliminare',
      deleteTitle: 'Elimina abitudine',
      dailyAt: 'Ogni giorno alle',
      turnOffReminder: 'Disattiva promemoria',
      closeReminderPicker: 'Chiudi selettore orario',
      focusFor: 'Focus per',
      closeTimerPicker: 'Chiudi selettore timer',
      tagLimitReached: 'Limite tag raggiunto (15)',
      addTagPlaceholder: 'Aggiungi tag…',
      addTagAria: name => `Aggiungi tag a ${name}`,
      saveTagAria: name => `Salva tag per ${name}`,
      addTagTitle: 'Aggiungi tag',
      clearTagFilter: tag => `Rimuovi filtro #${tag}`,
      filterByTag: tag => `Filtra per #${tag}`,
      removeTagTitle: tag => `Rimuovi #${tag}`,
      removeTagAria: (tag, name) => `Rimuovi tag ${tag} da ${name}`,
      showFewerLogs: 'Mostra meno note',
      showAllLogs: n => `Mostra tutte le ${n} note`,
      noteLimitReached: 'Limite note raggiunto (50)',
      addNotePlaceholder: 'Aggiungi nota del giorno…',
      addNoteAria: name => `Aggiungi nota per ${name}`,
      saveNoteAria: name => `Salva nota per ${name}`,
      addNoteTitle: 'Aggiungi nota',
    },
    guide: {
      aria: 'Guida introduttiva',
      title: 'Inizia da una pagina pulita',
      subtitle: 'Nessuna abitudine salvata. Segui questi tre passaggi per creare il tuo rituale.',
      cta: 'Crea prima abitudine',
      s1Title: 'Aggiungi abitudine e obiettivo',
      s1Desc: 'Dai un nome, scegli una categoria e imposta Ogni giorno o 1–6 giorni a settimana.',
      s2Title: 'Tocca per completare o proteggere',
      s2Desc: 'Tocca la scheda per registrare oggi oppure usa un gettone nei giorni di pausa.',
      s3Title: 'Timer e mappa di costanza',
      s3Desc: 'Avvia sessioni focus, imposta avvisi giornalieri e guarda riempirsi il calendario.',
      startersLabel: 'Prova subito un’idea:',
      starters: {
        meditation: 'Meditazione mattutina',
        deepWork: 'Blocco deep work',
        fitness: 'Movimento / allenamento',
        reflection: 'Riflessione serale',
      },
    },
    timer: {
      regionAria: 'Timer focus attivo',
      running: 'Sessione focus in corso',
      paused: 'Sessione in pausa',
      pauseBtn: 'Pausa',
      resumeBtn: 'Riprendi',
      add1mTitle: 'Aggiungi 1 minuto',
      resetAria: 'Reimposta timer',
      muteAria: 'Silenzia suono finale',
      unmuteAria: 'Attiva suono finale',
      chimeEnabled: 'Suono attivo',
      chimeMuted: 'Suono disattivato',
      doneAndFinish: 'Completa',
      cancelAria: 'Annulla timer',
      launcherTitle: 'Avvia timer focus con avviso finale',
      closeLauncher: 'Chiudi pannello timer',
      selectHabitAria: 'Scegli abitudine per il timer',
      createFirst: 'Crea prima un’abitudine',
      presetsAria: 'Durate rapide',
      customMinsAria: 'Minuti personalizzati',
      startMins: m => `Avvia ${m}m`,
    },
    weeklySection: {
      title: 'Completamento della settimana',
      last7Days: 'Ultimi 7 giorni',
      checkInsAcross: (done, possible, count) =>
        `${done} su ${possible} check-in su ${count} ${count === 1 ? 'abitudine' : 'abitudini'}`,
      chartStyleAria: 'Stile grafico',
      trend: 'Andamento',
      dailyBars: 'Barre giornaliere',
      emptyTitle: 'Il tuo trend di 7 giorni inizia qui',
      emptyDesc: 'Crea la prima abitudine e registrati oggi per vedere percentuali e giorni migliori.',
      addFirstHabit: 'Aggiungi prima abitudine',
      weeklyAvg: 'Media settimanale',
      totalCheckIns: (done, possible) => `${done}/${possible} check-in totali`,
      todayCompletion: 'Completamento di oggi',
      habitsDoneToday: (done, total) => `${done}/${total} fatte oggi`,
      strongestDay: 'Giorno migliore',
      noDaysLogged: 'Nessun giorno registrato',
      chartAria: 'Grafico percentuale degli ultimi 7 giorni',
      avgLine: pct => `Media ${pct}%`,
      tooltipDone: (pct, done, total) => `${pct}% completato (${done}/${total} abitudini)`,
    },
    progress: {
      title: 'I tuoi progressi',
      desc: 'Una galleria viva di costanza, obiettivi settimanali e storico multi-mese.',
      emptyTitle: 'La galleria si accende ad ogni check-in',
      emptyDesc: 'Quando aggiungi un’abitudine, qui vedrai la heatmap di 16 settimane, le schede serie e i dettagli settimanali.',
      last7Title: 'Attività ultimi 7 giorni',
      perHabitConsistency: 'Costanza per abitudine',
      completed: 'Completata',
      missed: 'Saltata',
      streakShort: n => `Serie ${n}g`,
      svgConsistencyHeader: 'COSTANZA 7 GIORNI',
      svgDayStreakWeek: pct => `giorni di serie · ${pct}% sett.`,
      summaryAria: 'Riepilogo settimanale',
      weeklyGoalPace: 'Ritmo obiettivo settimanale',
      targetCheckIns: (done, slots) => `${done}/${slots} check-in obiettivo`,
      topHabit: 'Abitudine migliore',
      thisWeekMeta: (done, target, streak) => `${done}/${target} sett. · serie ${streak}g`,
      noActivity: 'Nessuna attività',
    },
    calendar: {
      aria: 'Calendario di costanza a lungo termine',
      title: 'Calendario 16 settimane e mensile',
      statsBadge: (checkIns, activeDays) => `${checkIns} check-in · ${activeDays} giorni attivi`,
      subtitle: 'Storico della costanza tra obiettivi settimanali e check-in quotidiani.',
      filterAria: 'Filtra calendario per abitudine',
      allHabits: n => `Tutte le abitudini (${n})`,
      modeAria: 'Vista calendario',
      weeks16: '16 settimane',
      month: 'Mese',
      heatmapAria: 'Heatmap 16 settimane',
      monthAria: 'Calendario mensile',
      prevMonth: 'Mese precedente',
      nextMonth: 'Mese successivo',
      upcomingDate: 'Data futura',
      noCheckIns: 'Nessun check-in in questa data',
      less: 'Meno',
      more: 'Più',
      cellAria: (date, done, total) => `${date}: ${done} su ${total} completate`,
    },
    coach: {
      sectionTitle: 'Parla con Maloxie',
      sectionDesc: 'La tua sfera personale per le abitudini. Chiedi delle serie, dei blocchi o su cosa concentrarti oggi.',
      orbLabel: 'Maloxie Coach',
      panelTitle: 'Maloxie Habit Coach',
      openAria: 'Apri chat Maloxie',
      closeAria: 'Chiudi',
      resetAria: 'Reimposta conversazione',
      welcome: 'Ciao, sono Maloxie. Chiedimi delle tue abitudini, serie, tag o promemoria: tutto si basa sui tuoi dati in tempo reale.',
      quickPrompts: [
        'Riepilogo settimana',
        'Proteggi le serie',
        'Dove sto calando?',
        'Focus di oggi?',
      ],
      placeholder: 'Chiedi delle tue abitudini…',
      sendAria: 'Invia messaggio',
      hint: 'Tocca “Chiedi” in alto o la sfera per aprire la chat',
    },
    pwa: {
      installBtn: 'Installa',
      installAria: 'Aggiungi Maloxie alla schermata Home',
      installTitle: 'Aggiungi Maloxie alla schermata Home',
      modalTitle: 'Aggiungi alla schermata Home',
      closeGuide: 'Chiudi guida',
      deviceTabsAria: 'Scegli dispositivo',
      iosStep1Pre: '1. Tocca il pulsante',
      iosStep1Btn: 'Condividi',
      iosStep1Post: 'in Safari.',
      iosStep2: '2. Scorri verso il basso, tocca Aggiungi alla schermata Home e poi Aggiungi.',
      androidStep1Pre: '1. Tocca l’icona',
      androidStep1Btn: 'menu',
      androidStep1Post: '(tre punti) in alto a destra su Chrome.',
      androidStep2: '2. Tocca Aggiungi a schermata Home (o Installa app) e conferma Installa.',
    },
    info: {
      title: 'Info su Maloxie e Supporto',
      subtitle: 'Guida rapida e contatto diretto',
      closeAria: 'Chiudi finestra informazioni',
      howItWorks: 'Come funziona',
      tip1: 'Crea obiettivi giornalieri o settimanali (1–7 giorni/sett) e tocca una scheda per registrare oggi.',
      tip2: 'Usa i gettoni congelamento nei giorni di pausa per proteggere la serie.',
      tip3: 'Avvia un Timer Focus o imposta promemoria giornalieri nel browser.',
      tip4: 'Installa sul telefono: tocca Installa in alto, oppure Chrome ⋮ → Aggiungi a schermata Home (Android) / Safari Condividi → Aggiungi alla schermata Home (iPhone/iPad).',
      contactTitle: 'Segnala un problema o invia feedback',
      contactDescPre: 'Hai problemi di accesso o sincronizzazione? Scrivi a',
      contactDescPost: 'e ti aiuteremo subito.',
      emailCta: email => `Scrivi a ${email}`,
      copiedEmail: 'Email copiata',
      copyAddress: 'Copia indirizzo',
    },
    milestone: {
      unlocked: 'Traguardo sbloccato',
      closeAria: 'Chiudi celebrazione',
      daysSuffix: n => `· ${n} giorni`,
      keepGoing: 'Continua così',
      fallbackTitle: n => `Traguardo di ${n} giorni`,
      fallbackSub: n => `${n} giorni di costanza. Continua a non spezzare la catena.`,
      entries: {
        3: { title: 'Scintilla di 3 giorni', subtitle: 'Tre giorni di fila. Iniziare è la parte più dura e hai già slancio.' },
        7: { title: 'Serie di 7 giorni', subtitle: 'Una settimana intera presente. La costanza sta diventando identità.' },
        14: { title: 'Ritmo di 14 giorni', subtitle: 'Due settimane senza sosta. Questa abitudine fa ormai parte di te.' },
        21: { title: 'Rituale di 21 giorni', subtitle: 'Tre settimane forti. Ciò che richiedeva sforzo ora scorre naturale.' },
        30: { title: 'Leggenda 30 giorni', subtitle: 'Un mese intero di disciplina. Pochissimi arrivano fin qui.' },
        50: { title: 'Forza 50 giorni', subtitle: 'Cinquanta giorni senza esitare. Questo è vero progresso composto.' },
        66: { title: '66 giorni automatici', subtitle: 'Sessantasei giorni consolidano un’abitudine per sempre. Ce l’hai fatta!' },
        100: { title: 'Centenario 100 giorni', subtitle: 'Tre cifre. Concentrazione e costanza inarrestabili.' },
        365: { title: 'Maestria 365 giorni', subtitle: 'Un anno intero di costanza. Uno standard straordinario.' },
      },
    },
    toast: {
      regionAria: 'Promemoria e avvisi timer',
      preview: 'Anteprima notifica',
      timerComplete: label => `Timer completato · ${label}`,
      reminder: label => `Promemoria · ${label}`,
      timerSub: 'Sessione terminata — tocca Fatto per registrare oggi',
      streakActive: n => `Serie di ${n} giorni attiva`,
      readyToday: 'Pronto a costruire costanza oggi',
      dismissAria: name => `Ignora avviso per ${name}`,
    },
    offline: {
      online: 'Di nuovo online · Sincronizzazione in corso',
      offline: 'Modalità offline · Dati locali e timer attivi',
    },
    footer: {
      tagline: year => `Creato per chi costruisce ogni giorno. © ${year} Maloxie`,
      credits: 'Componenti da React Drop e React Bits',
      infoSupport: 'Info e Supporto',
    },
    error: {
      title: 'Qualcosa è andato storto',
      unexpected: 'Si è verificato un errore imprevisto.',
      quota: 'Quota giornaliera del database superata. Riprova domani.',
      tryAgain: 'Riprova',
    },
  },

  ja: {
    langSwitcher: { ariaLabel: '言語を変更', menuTitle: '言語' },
    common: {
      close: '閉じる',
      cancel: 'キャンセル',
      save: '保存',
      clear: 'クリア',
      create: '作成',
      done: '完了',
      gotIt: '了解',
      today: '今日',
      yesterday: '昨日',
      days: '日',
      minShort: '分',
    },
    categories: {
      All: 'すべて',
      Mindfulness: 'マインドフルネス',
      Focus: '集中',
      Fitness: 'フィットネス',
      Reflection: '振り返り',
      Other: 'その他',
    },
    weeklyTargets: {
      dailyShort: '毎日',
      dailyOption: '毎日（週7日）',
      perWeekShort: n => `週${n}日`,
      perWeekOption: n => `週${n}日`,
    },
    nav: {
      habits: '習慣',
      weekly: '今週',
      progress: '進捗',
      coach: 'コーチ',
      askMaloxie: 'Maloxieに聞く',
      infoAria: 'アプリ情報とサポート連絡先',
      infoTitle: '情報・サポート',
      checkingSession: 'セッションを確認中…',
    },
    auth: {
      signIn: 'ログイン',
      signingIn: 'ログイン中…',
      signInGoogle: 'Googleでログイン',
      switchAccount: 'アカウント切替',
      switching: '切替中…',
      signOut: 'ログアウト',
      account: 'アカウント',
      cloudSyncActive: 'クラウド同期が有効',
      connectingAccount: 'アカウント接続中…',
      syncedToCloud: 'クラウドに同期済み',
      syncing: '同期中…',
      habitsLabel: '習慣',
      streakDaysLabel: '連続日数',
      loopingNotice: 'ログインが終わらない、またはループする場合は新しいタブで開いてください。',
      openInNewTab: '新しいタブで開く',
      signInNewTab: '新しいタブでログイン',
      dismissError: '閉じる',
      newTabOpenedPrefix: '新しいタブで開きました — 下の',
      newTabOpenedSuffix: 'をタップして完了してください。',
    },
    intro: {
      badgeAria: 'Maloxie メタリックエンブレム',
      headingPrefix: '続けられる',
      headingHighlight: '毎日の習慣をつくる',
      lead: '毎日のチェックイン記録、フリーズトークンでのストリーク保護、7日間の達成推移、全デバイス間の同期をひとつに。',
      useDemo: 'デモを使う',
      metaSync: 'クラウド同期にはログインが必要です',
      metaDemo: 'デモモードはブラウザ内にローカル保存されます',
      loopingQuestion: 'ログインがループまたはブロックされる場合',
      pillarsAria: '主な機能',
      p1Title: '毎日の記録とストリーク保護',
      p1Desc: 'カテゴリやタグで習慣を整理し、日々のメモを残しながら忙しい日はフリーズトークンで連続記録を守れます。',
      p2Title: '7日間の達成分析',
      p2Desc: 'トレンド折れ線や日別棒グラフ、習慣ごとの週間達成率を一目で確認できます。',
      p3Title: 'リマインダーと習慣コーチ',
      p3Desc: '習慣ごとに毎日の通知時刻を設定し、リアルタイムの記録をもとにMaloxieコーチに相談できます。',
    },
    hero: {
      badge: 'スマート習慣コーチ',
      headingTop: 'ちゃんと続く',
      headingHighlight: '毎日の習慣を',
      sub: 'Maloxieは継続を毎日のルーティンに変えます。記録・振り返り・パーソナルコーチの提案をリアルタイムに。',
      totalStreakDays: '合計連続日数',
      doneToday: '今日の完了',
    },
    habitsSection: {
      title: '今日の習慣',
      syncedBadge: 'アカウントと同期中',
      addHabit: '習慣を追加',
      demoBannerTitle: 'デモモード · 進捗をデバイス間で保存',
      demoBannerDesc: 'Googleでログインすると習慣、フリーズトークン、日々のメモをクラウドに保存できます。',
      newTabBtn: '新しいタブ',
      newTabTitle: 'ポップアップがブロックされた場合に使用',
      exitDemo: 'デモを終了',
      dismissPrompt: '案内を閉じる',
      namePlaceholder: '習慣名（例：本を20ページ読む）',
      nameAria: '新しい習慣名',
      categoryAria: '習慣のカテゴリ',
      weeklyGoalAria: '週間目標',
      tagsPlaceholder: 'タグ（カンマ区切り・任意）',
      tagsAria: '初期タグ',
      reminderLabel: 'リマインダー',
      reminderAria: '毎日の通知時刻（任意）',
      loadingCloud: 'アカウントの習慣を読み込み中…',
    },
    remindersBar: {
      aria: '毎日のブラウザ通知',
      noneSet: '毎日のリマインダーは未設定です',
      scheduledCount: n => `${n}件の毎日のリマインダーを設定済み`,
      bgActive: 'バックグラウンドプッシュ有効',
      browserEnabled: 'ブラウザ通知が有効',
      browserBlocked: 'ブラウザ通知がブロック中（アプリ内通知は有効）',
      inAppActive: 'アプリ内通知が有効',
      clickRemindHint: '各習慣の「通知」から時刻を設定できます',
      focusTimer: '集中タイマー',
      enableAlerts: '通知を許可',
      enablingPush: '有効化中…',
      enableBgPush: 'バックグラウンド通知を有効化',
      updating: '更新中…',
      pushOn: 'プッシュON',
      pushOffTitle: 'バックグラウンドWebプッシュをオフにする',
      testAlert: 'テスト通知',
    },
    board: {
      filterCategoryAria: 'カテゴリで絞り込み',
      searchPlaceholder: '習慣やタグを検索…',
      searchAria: '習慣を検索',
      clearSearch: '検索をクリア',
      grouped: 'グループ',
      grid: 'グリッド',
      switchToGrid: 'グリッド表示に切替',
      groupByCategory: 'カテゴリ別に表示',
      filterTagAria: 'タグで絞り込み',
      tagsHeading: 'タグ',
      allTags: 'すべて',
      noMatch: '条件に一致する習慣がありません。',
      resetFilters: 'フィルターをリセット',
      doneCount: (done, total) => `${done}/${total} 完了`,
      editHabit: '習慣を編集',
      cancelEdit: '編集をキャンセル',
      habitNamePlaceholder: '習慣名',
      editNameAria: '習慣名を編集',
      editCategoryAria: 'カテゴリを編集',
      editGoalAria: '週間目標を編集',
      accentColorAria: 'アクセントカラー',
      selectColor: c => `カラー ${c} を選択`,
      dailyReminder: '毎日のリマインダー',
      editReminderAria: '通知時刻を編集',
      clearReminder: '通知を解除',
      streakDays: n => `${n}日連続`,
      last7DaysAria: '直近7日間',
      tokenCount: n => `トークン ${n}`,
      tokensTooltip: '残りのフリーズトークン',
      frozenToday: '本日は保護済み',
      useToken: '保護を使う',
      alreadyDoneTitle: '本日は完了済みです',
      noTokensTitle: 'トークンが残っていません',
      useTokenTitle: 'フリーズトークンを1つ使って今日の連続記録を守ります',
      timerBtn: 'タイマー',
      startTimerAria: name => `${name} の集中タイマーを開始`,
      startTimerTitle: '完了通知付き集中タイマーを開始',
      remindBtn: '通知',
      reminderAtAria: (time, name) => `${name} の毎日 ${time} の通知`,
      setReminderAria: name => `${name} に毎日の通知を設定`,
      reminderAtTitle: time => `毎日 ${time} に通知`,
      setReminderTitle: '毎日の通知を設定',
      editTitle: '習慣を編集',
      deleteConfirm: '削除？',
      deleteConfirmTitle: 'もう一度押すと削除します',
      deleteTitle: '習慣を削除',
      dailyAt: '毎日',
      turnOffReminder: '通知をオフにする',
      closeReminderPicker: '時刻設定を閉じる',
      focusFor: '集中時間',
      closeTimerPicker: 'タイマー設定を閉じる',
      tagLimitReached: 'タグ上限（15個）です',
      addTagPlaceholder: 'タグを追加…',
      addTagAria: name => `${name} にタグを追加`,
      saveTagAria: name => `${name} のタグを保存`,
      addTagTitle: 'タグを追加',
      clearTagFilter: tag => `#${tag} の絞り込みを解除`,
      filterByTag: tag => `#${tag} で絞り込む`,
      removeTagTitle: tag => `#${tag} を削除`,
      removeTagAria: (tag, name) => `${name} からタグ ${tag} を削除`,
      showFewerLogs: 'メモを折りたたむ',
      showAllLogs: n => `全 ${n} 件のメモを表示`,
      noteLimitReached: 'メモ上限（50件）です',
      addNotePlaceholder: '今日のメモや気づきを追加…',
      addNoteAria: name => `${name} にメモを追加`,
      saveNoteAria: name => `${name} のメモを保存`,
      addNoteTitle: 'メモを追加',
    },
    guide: {
      aria: 'スタートガイド',
      title: 'まっさらな状態から始めよう',
      subtitle: 'まだ習慣が登録されていません。次の3ステップで毎日・毎週のルーティンを作れます。',
      cta: '最初の習慣を作成',
      s1Title: '習慣と週間目標を設定',
      s1Desc: '名前とカテゴリを決め、毎日または週1〜6日の目標を選びます。',
      s2Title: 'タップで記録・保護',
      s2Desc: 'カードをタップして今日を記録。休む日はフリーズトークンで連続記録を保護できます。',
      s3Title: 'タイマーと進捗を確認',
      s3Desc: '集中タイマーやリマインダーを活用し、ヒートマップを埋めていきましょう。',
      startersLabel: 'アイデアから入力:',
      starters: {
        meditation: '朝の瞑想',
        deepWork: '集中作業ブロック',
        fitness: '運動・トレーニング',
        reflection: '夜の振り返り',
      },
    },
    timer: {
      regionAria: '実行中の集中タイマー',
      running: '集中セッション実行中',
      paused: '一時停止中',
      pauseBtn: '一時停止',
      resumeBtn: '再開',
      add1mTitle: '1分追加',
      resetAria: 'タイマーをリセット',
      muteAria: '完了音を消音',
      unmuteAria: '完了音を有効にする',
      chimeEnabled: '通知音ON',
      chimeMuted: '通知音OFF',
      doneAndFinish: '完了にする',
      cancelAria: 'タイマーを中止',
      launcherTitle: '完了通知付き集中タイマーを開始',
      closeLauncher: 'タイマー設定を閉じる',
      selectHabitAria: 'タイマー対象の習慣を選択',
      createFirst: '先に習慣を作成してください',
      presetsAria: 'タイマー時間プリセット',
      customMinsAria: '任意の分数',
      startMins: m => `${m}分 開始`,
    },
    weeklySection: {
      title: '今週の達成状況',
      last7Days: '直近7日間',
      checkInsAcross: (done, possible, count) =>
        `${count}個の習慣で ${possible}回中 ${done}回達成`,
      chartStyleAria: 'グラフ表示形式',
      trend: '推移',
      dailyBars: '日別バー',
      emptyTitle: '7日間の達成推移がここに表示されます',
      emptyDesc: '最初の習慣を作成して今日をチェックインすると、日別の達成率が見られます。',
      addFirstHabit: '最初の習慣を追加',
      weeklyAvg: '週間平均',
      totalCheckIns: (done, possible) => `合計 ${done}/${possible} 達成`,
      todayCompletion: '今日の達成率',
      habitsDoneToday: (done, total) => `今日 ${done}/${total} 完了`,
      strongestDay: '最も達成した日',
      noDaysLogged: '記録なし',
      chartAria: '7日間の習慣達成率グラフ',
      avgLine: pct => `平均 ${pct}%`,
      tooltipDone: (pct, done, total) => `${pct}% 達成 (${done}/${total})`,
    },
    progress: {
      title: '進捗ギャラリー',
      desc: '継続、週間目標、数か月分のチェックインを可視化するギャラリー。',
      emptyTitle: 'チェックインすると進捗ギャラリーが点灯します',
      emptyDesc: '習慣を追加して記録すると、16週間のヒートマップや連続日数カード、週間目標が表示されます。',
      last7Title: '直近7日間のアクティビティ',
      perHabitConsistency: '習慣ごとの継続率',
      completed: '達成',
      missed: '未達',
      streakShort: n => `${n}日連続`,
      svgConsistencyHeader: '7日間の継続率',
      svgDayStreakWeek: pct => `日連続 · 今週 ${pct}%`,
      summaryAria: '週間サマリー',
      weeklyGoalPace: '週間目標ペース',
      targetCheckIns: (done, slots) => `目標 ${done}/${slots} 回`,
      topHabit: '最も好調な習慣',
      thisWeekMeta: (done, target, streak) => `今週 ${done}/${target} · ${streak}日連続`,
      noActivity: 'まだ記録がありません',
    },
    calendar: {
      aria: '長期カレンダー継続ヒートマップ',
      title: '16週間・月間カレンダー',
      statsBadge: (checkIns, activeDays) => `${checkIns}回達成 · ${activeDays}日アクティブ`,
      subtitle: '週間目標と毎日のチェックインによる長期的な継続履歴。',
      filterAria: '習慣でカレンダーを絞り込み',
      allHabits: n => `すべての習慣 (${n})`,
      modeAria: 'カレンダー表示モード',
      weeks16: '16週間',
      month: '月間',
      heatmapAria: '16週間の習慣ヒートマップ',
      monthAria: '月間習慣カレンダー',
      prevMonth: '前の月',
      nextMonth: '次の月',
      upcomingDate: 'これからの日付',
      noCheckIns: 'この日の記録はありません',
      less: '少',
      more: '多',
      cellAria: (date, done, total) => `${date}: ${total}件中 ${done}件達成`,
    },
    coach: {
      sectionTitle: 'Maloxieに相談する',
      sectionDesc: '習慣インサイトのためのクリスタルボール。連続記録や課題、今日の優先度を聞いてみましょう。',
      orbLabel: 'Maloxie コーチ',
      panelTitle: 'Maloxie 習慣コーチ',
      openAria: 'Maloxie AIチャットを開く',
      closeAria: '閉じる',
      resetAria: '会話をリセット',
      welcome: 'こんにちは、Maloxieです。習慣や連続日数、タグ、リマインダーについて何でも聞いてください。ライブデータから直接お答えします。',
      quickPrompts: [
        '今週を振り返る',
        '連続記録を守る',
        'どこでつまずいてる？',
        '今日集中すべきことは？',
      ],
      placeholder: '習慣について質問する…',
      sendAria: '送信',
      hint: '上の「Maloxieに聞く」またはオーブをクリックしてチャットを開きます',
    },
    pwa: {
      installBtn: 'インストール',
      installAria: 'Maloxieをホーム画面に追加',
      installTitle: 'Maloxieをホーム画面に追加',
      modalTitle: 'ホーム画面に追加',
      closeGuide: 'ガイドを閉じる',
      deviceTabsAria: '端末を選択',
      iosStep1Pre: '1. Safariの',
      iosStep1Btn: '共有',
      iosStep1Post: 'ボタンをタップします。',
      iosStep2: '2. 下にスクロールして「ホーム画面に追加」をタップし、「追加」を押すとフルスクリーンで使えます。',
      androidStep1Pre: '1. Chrome右上の',
      androidStep1Btn: 'メニュー',
      androidStep1Post: '（縦3つの点）をタップします。',
      androidStep2: '2. 「ホーム画面に追加」（または「アプリをインストール」）をタップして確定します。',
    },
    info: {
      title: 'Maloxieについて・サポート',
      subtitle: 'クイックガイドと開発者への連絡先',
      closeAria: '情報ダイアログを閉じる',
      howItWorks: '使い方',
      tip1: '毎日または週1〜7日の目標を作成し、カードをタップして今日の達成を記録します。',
      tip2: '休養日にはフリーズトークンを使って連続記録を守れます。',
      tip3: '集中タイマーや毎日のリマインダー時刻を設定して通知を受け取れます。',
      tip4: 'スマホに追加：上部の「インストール」、または Chrome ⋮ → ホーム画面に追加 (Android) / Safari 共有 → ホーム画面に追加 (iPhone/iPad)。',
      contactTitle: '不具合の報告・フィードバック',
      contactDescPre: 'ログインや同期でお困りの場合は',
      contactDescPost: 'まで直接ご連絡ください。',
      emailCta: email => `${email} にメール`,
      copiedEmail: 'コピーしました',
      copyAddress: 'アドレスをコピー',
    },
    milestone: {
      unlocked: 'マイルストーン達成',
      closeAria: 'お祝いを閉じる',
      daysSuffix: n => `· ${n}日`,
      keepGoing: 'この調子で続ける',
      fallbackTitle: n => `${n}日達成マイルストーン`,
      fallbackSub: n => `${n}日間、自分との約束を守りました。このままチェーンを繋ぎましょう。`,
      entries: {
        3: { title: '3日間の火花', subtitle: '3日連続！一番難しい「始めること」を乗り越えて勢いがつきました。' },
        7: { title: '7日連続達成', subtitle: '1週間の継続。積み重ねがあなたの習慣になり始めています。' },
        14: { title: '14日間のリズム', subtitle: '2週間途切れなし。毎日の生活にしっかり定着しています。' },
        21: { title: '21日間のリチュアル', subtitle: '3週間達成。意志の力が必要だった行動が自然体になりました。' },
        30: { title: '30日のレジェンド', subtitle: '丸1か月の規律。ここまで続けられる人は一握りです。' },
        50: { title: '50日の推進力', subtitle: '50日間ブレずに継続。複利の力がしっかり積み上がっています。' },
        66: { title: '66日の自動化', subtitle: '研究でも習慣が定着する目安とされる66日を達成しました！' },
        100: { title: '100日センチュリー', subtitle: 'ついに3桁。揺るぎない集中力と実行力です。' },
        365: { title: '365日マスタリー', subtitle: '1年間の完全継続。本当に素晴らしい基準です。' },
      },
    },
    toast: {
      regionAria: '習慣リマインダーとタイマー通知',
      preview: '通知プレビュー',
      timerComplete: label => `タイマー完了 · ${label}`,
      reminder: label => `リマインダー · ${label}`,
      timerSub: 'セッション終了 — 「完了」を押して今日を記録',
      streakActive: n => `${n}日連続記録中`,
      readyToday: '今日も継続を積み上げよう',
      dismissAria: name => `${name} の通知を閉じる`,
    },
    offline: {
      online: 'オンライン復帰 · 変更を同期中',
      offline: 'オフライン · 保存済みデータとタイマーは動作中',
    },
    footer: {
      tagline: year => `やり切る人のために。© ${year} Maloxie`,
      credits: 'React Drop / React Bits コンポーネント使用',
      infoSupport: '情報とサポート',
    },
    error: {
      title: '問題が発生しました',
      unexpected: '予期しないエラーが発生しました。',
      quota: '本日のデータベース上限に達しました。明日もう一度お試しください。',
      tryAgain: '再試行',
    },
  },

  fr: {
    langSwitcher: { ariaLabel: 'Changer de langue', menuTitle: 'Langue' },
    common: {
      close: 'Fermer',
      cancel: 'Annuler',
      save: 'Enregistrer',
      clear: 'Effacer',
      create: 'Créer',
      done: 'Fait',
      gotIt: 'Compris',
      today: 'Aujourd’hui',
      yesterday: 'Hier',
      days: 'jours',
      minShort: 'min',
    },
    categories: {
      All: 'Toutes',
      Mindfulness: 'Pleine conscience',
      Focus: 'Concentration',
      Fitness: 'Sport',
      Reflection: 'Réflexion',
      Other: 'Autre',
    },
    weeklyTargets: {
      dailyShort: 'Quotidien',
      dailyOption: 'Quotidien (7j/sem)',
      perWeekShort: n => `${n}x/sem`,
      perWeekOption: n => (n === 1 ? '1 jour / semaine' : `${n} jours / semaine`),
    },
    nav: {
      habits: 'Habitudes',
      weekly: 'Semaine',
      progress: 'Progrès',
      coach: 'Coach',
      askMaloxie: 'Demander',
      infoAria: 'Informations de l’app et support',
      infoTitle: 'Info et support',
      checkingSession: 'Vérification de session…',
    },
    auth: {
      signIn: 'Connexion',
      signingIn: 'Connexion…',
      signInGoogle: 'Continuer avec Google',
      switchAccount: 'Changer de compte',
      switching: 'Changement…',
      signOut: 'Déconnexion',
      account: 'Compte',
      cloudSyncActive: 'Synchronisation cloud active',
      connectingAccount: 'Connexion du compte…',
      syncedToCloud: 'Synchronisé dans le cloud',
      syncing: 'Synchronisation…',
      habitsLabel: 'Habitudes',
      streakDaysLabel: 'Jours de série',
      loopingNotice: 'La connexion tourne en boucle ? Ouvrez la connexion dans un nouvel onglet.',
      openInNewTab: 'Nouvel onglet',
      signInNewTab: 'Ouvrir dans un onglet',
      dismissError: 'Fermer',
      newTabOpenedPrefix: 'Ouvert dans un nouvel onglet — appuyez sur',
      newTabOpenedSuffix: 'ci-dessous pour terminer.',
    },
    intro: {
      badgeAria: 'Emblème métallique Maloxie',
      headingPrefix: 'Créez des habitudes qui',
      headingHighlight: 'tiennent vraiment',
      lead: 'Suivez vos validations quotidiennes, protégez vos séries avec des jetons gel, analysez vos 7 derniers jours et synchronisez partout.',
      useDemo: 'Essayer la démo',
      metaSync: 'Connexion requise pour la synchro cloud',
      metaDemo: 'La démo fonctionne localement dans votre navigateur',
      loopingQuestion: 'Connexion bloquée ou en boucle ?',
      pillarsAria: 'Fonctionnalités clés',
      p1Title: 'Suivi quotidien et jetons gel',
      p1Desc: 'Classez vos routines par catégorie et tags, notez vos journées et protégez vos séries quand l’agenda déborde.',
      p2Title: 'Analyse sur 7 jours',
      p2Desc: 'Visualisez votre taux hebdomadaire avec des courbes, barres quotidiennes et détails par habitude.',
      p3Title: 'Rappels et coach personnel',
      p3Desc: 'Planifiez des rappels par habitude et échangez avec Maloxie Coach à partir de votre historique en direct.',
    },
    hero: {
      badge: 'Coach d’habitudes intelligent',
      headingTop: 'Créez des habitudes qui',
      headingHighlight: 'tiennent vraiment',
      sub: 'Maloxie transforme la régularité en rituel quotidien. Suivez, notez et recevez des conseils instantanés.',
      totalStreakDays: 'jours de série cumulés',
      doneToday: 'faites aujourd’hui',
    },
    habitsSection: {
      title: 'Habitudes du jour',
      syncedBadge: 'Synchronisé au compte',
      addHabit: 'Ajouter',
      demoBannerTitle: 'Mode démo · Sauvegardez sur tous vos appareils',
      demoBannerDesc: 'Connectez-vous avec Google pour sauvegarder vos habitudes, jetons gel et notes quotidiennes.',
      newTabBtn: 'Nouvel onglet',
      newTabTitle: 'Utiliser si la fenêtre popup est bloquée',
      exitDemo: 'Quitter la démo',
      dismissPrompt: 'Masquer',
      namePlaceholder: 'Nom de l’habitude (ex. Lire 20 pages)',
      nameAria: 'Nom de la nouvelle habitude',
      categoryAria: 'Catégorie',
      weeklyGoalAria: 'Objectif hebdomadaire',
      tagsPlaceholder: 'Tags (séparés par virgule, optionnel)',
      tagsAria: 'Tags initiaux',
      reminderLabel: 'Rappel',
      reminderAria: 'Heure du rappel quotidien (optionnel)',
      loadingCloud: 'Chargement de vos habitudes…',
    },
    remindersBar: {
      aria: 'Notifications quotidiennes du navigateur',
      noneSet: 'Aucun rappel quotidien',
      scheduledCount: n => `${n} ${n === 1 ? 'rappel quotidien programmé' : 'rappels quotidiens programmés'}`,
      bgActive: 'Notifications push actives',
      browserEnabled: 'Alertes navigateur activées',
      browserBlocked: 'Alertes bloquées (alertes internes actives)',
      inAppActive: 'Alertes internes actives',
      clickRemindHint: 'Cliquez sur Rappel sur une habitude pour choisir une heure',
      focusTimer: 'Minuteur focus',
      enableAlerts: 'Activer alertes',
      enablingPush: 'Activation…',
      enableBgPush: 'Activer push',
      updating: 'Mise à jour…',
      pushOn: 'Push actif',
      pushOffTitle: 'Désactiver les notifications push',
      testAlert: 'Tester',
    },
    board: {
      filterCategoryAria: 'Filtrer par catégorie',
      searchPlaceholder: 'Rechercher habitudes, tags…',
      searchAria: 'Rechercher',
      clearSearch: 'Effacer la recherche',
      grouped: 'Groupé',
      grid: 'Grille',
      switchToGrid: 'Vue grille',
      groupByCategory: 'Grouper par catégorie',
      filterTagAria: 'Filtrer par tag',
      tagsHeading: 'Tags',
      allTags: 'Tous les tags',
      noMatch: 'Aucune habitude ne correspond aux filtres.',
      resetFilters: 'Réinitialiser',
      doneCount: (done, total) => `${done}/${total} faites`,
      editHabit: 'Modifier l’habitude',
      cancelEdit: 'Annuler la modification',
      habitNamePlaceholder: 'Nom de l’habitude',
      editNameAria: 'Modifier le nom',
      editCategoryAria: 'Modifier la catégorie',
      editGoalAria: 'Modifier l’objectif hebdomadaire',
      accentColorAria: 'Couleur d’accent',
      selectColor: c => `Choisir ${c}`,
      dailyReminder: 'Rappel quotidien',
      editReminderAria: 'Modifier l’heure de rappel',
      clearReminder: 'Supprimer le rappel',
      streakDays: n => `Série de ${n} j`,
      last7DaysAria: '7 derniers jours',
      tokenCount: n => `${n} ${n === 1 ? 'jeton' : 'jetons'}`,
      tokensTooltip: 'Jetons de gel restants',
      frozenToday: 'Série gelée aujourd’hui',
      useToken: 'Utiliser jeton',
      alreadyDoneTitle: 'Déjà complétée aujourd’hui',
      noTokensTitle: 'Aucun jeton restant',
      useTokenTitle: 'Utiliser 1 jeton gel pour protéger votre série aujourd’hui',
      timerBtn: 'Minuteur',
      startTimerAria: name => `Lancer le minuteur pour ${name}`,
      startTimerTitle: 'Lancer un minuteur avec alerte finale',
      remindBtn: 'Rappel',
      reminderAtAria: (time, name) => `Rappel quotidien à ${time} pour ${name}`,
      setReminderAria: name => `Définir un rappel pour ${name}`,
      reminderAtTitle: time => `Rappel à ${time}`,
      setReminderTitle: 'Définir un rappel quotidien',
      editTitle: 'Modifier',
      deleteConfirm: 'Supprimer ?',
      deleteConfirmTitle: 'Cliquez encore pour supprimer',
      deleteTitle: 'Supprimer l’habitude',
      dailyAt: 'Chaque jour à',
      turnOffReminder: 'Désactiver le rappel',
      closeReminderPicker: 'Fermer le sélecteur',
      focusFor: 'Durée',
      closeTimerPicker: 'Fermer le minuteur',
      tagLimitReached: 'Limite de tags atteinte (15)',
      addTagPlaceholder: 'Ajouter un tag…',
      addTagAria: name => `Ajouter un tag à ${name}`,
      saveTagAria: name => `Enregistrer le tag pour ${name}`,
      addTagTitle: 'Ajouter un tag',
      clearTagFilter: tag => `Retirer filtre #${tag}`,
      filterByTag: tag => `Filtrer par #${tag}`,
      removeTagTitle: tag => `Retirer #${tag}`,
      removeTagAria: (tag, name) => `Retirer ${tag} de ${name}`,
      showFewerLogs: 'Voir moins de notes',
      showAllLogs: n => `Voir les ${n} notes`,
      noteLimitReached: 'Limite de notes atteinte (50)',
      addNotePlaceholder: 'Ajouter une note du jour…',
      addNoteAria: name => `Ajouter une note pour ${name}`,
      saveNoteAria: name => `Enregistrer la note pour ${name}`,
      addNoteTitle: 'Ajouter une note',
    },
    guide: {
      aria: 'Guide de démarrage',
      title: 'Partez d’une page blanche',
      subtitle: 'Aucune habitude préremplie. Suivez ces trois étapes pour créer votre rituel.',
      cta: 'Créer la première habitude',
      s1Title: 'Ajoutez une habitude et un objectif',
      s1Desc: 'Nommez votre habitude, choisissez une catégorie et définissez Quotidien ou 1–6 j/sem.',
      s2Title: 'Touchez pour valider ou geler',
      s2Desc: 'Touchez une carte pour valider aujourd’hui ou utilisez un jeton les jours de pause.',
      s3Title: 'Minuteurs et calendrier',
      s3Desc: 'Lancez des sessions focus, programmez des rappels et remplissez votre calendrier.',
      startersLabel: 'Essayer une idée :',
      starters: {
        meditation: 'Méditation matinale',
        deepWork: 'Bloc focus profond',
        fitness: 'Bouger / s’entraîner',
        reflection: 'Bilan du soir',
      },
    },
    timer: {
      regionAria: 'Minuteur focus actif',
      running: 'Session focus en cours',
      paused: 'Session en pause',
      pauseBtn: 'Pause',
      resumeBtn: 'Reprendre',
      add1mTitle: 'Ajouter 1 minute',
      resetAria: 'Réinitialiser le minuteur',
      muteAria: 'Couper le son',
      unmuteAria: 'Activer le son',
      chimeEnabled: 'Son activé',
      chimeMuted: 'Son coupé',
      doneAndFinish: 'Terminer',
      cancelAria: 'Annuler le minuteur',
      launcherTitle: 'Lancer un minuteur focus avec alerte',
      closeLauncher: 'Fermer le lanceur',
      selectHabitAria: 'Choisir l’habitude',
      createFirst: 'Créez d’abord une habitude',
      presetsAria: 'Durées rapides',
      customMinsAria: 'Minutes personnalisées',
      startMins: m => `Démarrer ${m}m`,
    },
    weeklySection: {
      title: 'Progression de la semaine',
      last7Days: '7 derniers jours',
      checkInsAcross: (done, possible, count) =>
        `${done} sur ${possible} validations pour ${count} ${count === 1 ? 'habitude' : 'habitudes'}`,
      chartStyleAria: 'Style du graphique',
      trend: 'Courbe',
      dailyBars: 'Barres',
      emptyTitle: 'Votre courbe de 7 jours commence ici',
      emptyDesc: 'Créez une habitude et validez aujourd’hui pour voir votre régularité quotidienne.',
      addFirstHabit: 'Ajouter une habitude',
      weeklyAvg: 'Moyenne hebdo',
      totalCheckIns: (done, possible) => `${done}/${possible} validations`,
      todayCompletion: 'Aujourd’hui',
      habitsDoneToday: (done, total) => `${done}/${total} faites aujourd’hui`,
      strongestDay: 'Meilleur jour',
      noDaysLogged: 'Aucun jour enregistré',
      chartAria: 'Graphique de complétion sur 7 jours',
      avgLine: pct => `Moy. ${pct}%`,
      tooltipDone: (pct, done, total) => `${pct}% complété (${done}/${total})`,
    },
    progress: {
      title: 'Vos progrès',
      desc: 'Une galerie vivante de régularité, d’objectifs hebdomadaires et d’historique.',
      emptyTitle: 'Votre galerie s’illumine au fil des jours',
      emptyDesc: 'Ajoutez une habitude pour débloquer votre carte thermique sur 16 semaines et vos fiches de série.',
      last7Title: 'Activité des 7 derniers jours',
      perHabitConsistency: 'Régularité par habitude',
      completed: 'Validé',
      missed: 'Manqué',
      streakShort: n => `Série ${n}j`,
      svgConsistencyHeader: 'RÉGULARITÉ 7 JOURS',
      svgDayStreakWeek: pct => `jours de série · ${pct}% cette sem.`,
      summaryAria: 'Résumé hebdomadaire',
      weeklyGoalPace: 'Rythme hebdomadaire',
      targetCheckIns: (done, slots) => `${done}/${slots} objectifs visés`,
      topHabit: 'Meilleure habitude',
      thisWeekMeta: (done, target, streak) => `${done}/${target} cette sem · ${streak}j`,
      noActivity: 'Aucune activité',
    },
    calendar: {
      aria: 'Calendrier de régularité à long terme',
      title: 'Calendrier 16 semaines et mensuel',
      statsBadge: (checkIns, activeDays) => `${checkIns} validations · ${activeDays} jours actifs`,
      subtitle: 'Historique de régularité à long terme sur vos objectifs hebdomadaires.',
      filterAria: 'Filtrer le calendrier par habitude',
      allHabits: n => `Toutes les habitudes (${n})`,
      modeAria: 'Mode d’affichage',
      weeks16: '16 semaines',
      month: 'Mois',
      heatmapAria: 'Carte thermique sur 16 semaines',
      monthAria: 'Calendrier mensuel',
      prevMonth: 'Mois précédent',
      nextMonth: 'Mois suivant',
      upcomingDate: 'Date à venir',
      noCheckIns: 'Aucune validation à cette date',
      less: 'Moins',
      more: 'Plus',
      cellAria: (date, done, total) => `${date} : ${done} sur ${total} validées`,
    },
    coach: {
      sectionTitle: 'Parler à Maloxie',
      sectionDesc: 'Votre sphère d’analyse d’habitudes. Posez vos questions sur vos séries ou vos priorités.',
      orbLabel: 'Maloxie Coach',
      panelTitle: 'Coach d’Habitudes Maloxie',
      openAria: 'Ouvrir le chat Maloxie',
      closeAria: 'Fermer',
      resetAria: 'Réinitialiser la conversation',
      welcome: 'Salut, je suis Maloxie. Interroge-moi sur tes habitudes, séries, tags ou rappels — tout repose sur tes données en direct.',
      quickPrompts: [
        'Bilan de ma semaine',
        'Protéger mes séries',
        'Où je faiblis ?',
        'Priorités du jour ?',
      ],
      placeholder: 'Posez une question sur vos habitudes…',
      sendAria: 'Envoyer',
      hint: 'Cliquez sur « Demander » en haut ou sur l’orbe pour ouvrir le chat',
    },
    pwa: {
      installBtn: 'Installer',
      installAria: 'Ajouter Maloxie à l’écran d’accueil',
      installTitle: 'Ajouter Maloxie à l’écran d’accueil',
      modalTitle: 'Ajouter à l’écran d’accueil',
      closeGuide: 'Fermer le guide',
      deviceTabsAria: 'Choisir l’appareil',
      iosStep1Pre: '1. Appuyez sur le bouton',
      iosStep1Btn: 'Partager',
      iosStep1Post: 'dans Safari.',
      iosStep2: '2. Faites défiler et touchez Sur l’écran d’accueil, puis Ajouter.',
      androidStep1Pre: '1. Touchez l’icône',
      androidStep1Btn: 'menu',
      androidStep1Post: '(trois points) en haut à droite de Chrome.',
      androidStep2: '2. Touchez Ajouter à l’écran d’accueil (ou Installer l’application) et validez.',
    },
    info: {
      title: 'À propos de Maloxie et Support',
      subtitle: 'Guide rapide et contact direct',
      closeAria: 'Fermer la fenêtre',
      howItWorks: 'Fonctionnement',
      tip1: 'Créez des objectifs quotidiens ou hebdomadaires (1–7 j/sem) et touchez une carte pour valider.',
      tip2: 'Utilisez des jetons gel les jours de repos pour préserver votre série.',
      tip3: 'Lancez un minuteur focus ou programmez des rappels quotidiens dans le navigateur.',
      tip4: 'Installer sur mobile : touchez Installer en haut, ou Chrome ⋮ → Ajouter à l’écran d’accueil (Android) / Safari Partager → Sur l’écran d’accueil (iPhone/iPad).',
      contactTitle: 'Signaler un bug ou envoyer un avis',
      contactDescPre: 'Un souci de connexion ou de synchro ? Écrivez à',
      contactDescPost: 'et nous vous aiderons.',
      emailCta: email => `Écrire à ${email}`,
      copiedEmail: 'Adresse copiée',
      copyAddress: 'Copier l’adresse',
    },
    milestone: {
      unlocked: 'Palier débloqué',
      closeAria: 'Fermer',
      daysSuffix: n => `· ${n} jours`,
      keepGoing: 'Continuer',
      fallbackTitle: n => `Palier de ${n} jours`,
      fallbackSub: n => `${n} jours de régularité. Gardez la chaîne intacte.`,
      entries: {
        3: { title: 'Étincelle de 3 jours', subtitle: 'Trois jours d’affilée. Le plus dur est de démarrer : l’élan est lancé.' },
        7: { title: 'Série de 7 jours', subtitle: 'Une semaine complète. La régularité devient une identité.' },
        14: { title: 'Rythme de 14 jours', subtitle: 'Deux semaines sans interruption. Cette habitude s’ancre.' },
        21: { title: 'Rituel de 21 jours', subtitle: 'Trois semaines solides. Ce qui demandait un effort devient fluide.' },
        30: { title: 'Légende 30 jours', subtitle: 'Un mois entier de discipline. Rares sont ceux qui tiennent ce cap.' },
        50: { title: 'Force 50 jours', subtitle: 'Cinquante jours sans faillir. Un vrai effet cumulé.' },
        66: { title: '66 jours automatiques', subtitle: 'Soixante-six jours ancrent durablement une habitude. Bravo !' },
        100: { title: 'Centenaire 100 jours', subtitle: 'Trois chiffres. Concentration et constance implacables.' },
        365: { title: 'Maîtrise 365 jours', subtitle: 'Une année entière de constance. Un niveau exceptionnel.' },
      },
    },
    toast: {
      regionAria: 'Rappels et alertes minuteur',
      preview: 'Aperçu de notification',
      timerComplete: label => `Minuteur terminé · ${label}`,
      reminder: label => `Rappel · ${label}`,
      timerSub: 'Session terminée — touchez Fait pour valider aujourd’hui',
      streakActive: n => `Série de ${n} jours active`,
      readyToday: 'Prêt à avancer aujourd’hui',
      dismissAria: name => `Ignorer l’alerte pour ${name}`,
    },
    offline: {
      online: 'De nouveau en ligne · Synchro en cours',
      offline: 'Hors ligne · Données locales et minuteurs actifs',
    },
    footer: {
      tagline: year => `Conçu pour ceux qui avancent. © ${year} Maloxie`,
      credits: 'Composants de React Drop et React Bits',
      infoSupport: 'Info et Support',
    },
    error: {
      title: 'Une erreur est survenue',
      unexpected: 'Une erreur inattendue s’est produite.',
      quota: 'Quota quotidien dépassé. Réessayez demain.',
      tryAgain: 'Réessayer',
    },
  },
}
