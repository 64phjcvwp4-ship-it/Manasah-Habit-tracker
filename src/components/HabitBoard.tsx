import { memo, useMemo, useState } from 'react'
import {
  Bell,
  BellOff,
  Check,
  Layers,
  LayoutGrid,
  MessageSquarePlus,
  Pencil,
  Plus,
  Search,
  ShieldCheck,
  Snowflake,
  Tag,
  Timer,
  Trash2,
  X,
} from 'lucide-react'
import { VALIDATION_LIMITS } from '../firebase'
import { formatTimerClock, type ActiveHabitTimer } from '../hooks/useHabitTimer'
import {
  getHabitCompletedInWeek,
  getHabitWeeklyTarget,
  HABIT_CATEGORIES,
  HABIT_PALETTE,
  WEEKLY_TARGET_OPTIONS,
  type Habit,
  type HabitCategory,
} from '../lib/habits'
import { useLanguage } from '../contexts/LanguageContext'
import { NewUserGuide } from './NewUserGuide'
import { SoapBubbleButton, SoapBubbleIconButton } from './soap-bubble'

export const HabitBoard = memo(function HabitBoard({
  habits,
  activeTimer,
  onToggle,
  onUseToken,
  onAddNote,
  onAddTag,
  onRemoveTag,
  onSetReminder,
  onStartTimer,
  onEdit,
  onDelete,
  onStartCreate,
  onPickStarter,
}: {
  habits: Habit[]
  activeTimer?: ActiveHabitTimer | null
  onToggle: (id: string) => void
  onUseToken: (id: string) => void
  onAddNote: (id: string, note: string) => void
  onAddTag: (id: string, tag: string) => void
  onRemoveTag: (id: string, tag: string) => void
  onSetReminder?: (id: string, reminderTime: string) => void
  onStartTimer?: (habit: Habit, minutes: number) => void
  onEdit?: (
    id: string,
    updates: {
      name: string
      category: HabitCategory
      color: string
      reminderTime?: string
      targetDaysPerWeek?: number
    }
  ) => void
  onDelete?: (id: string) => void
  onStartCreate?: () => void
  onPickStarter?: (starter: {
    name: string
    category: HabitCategory
    targetDaysPerWeek: number
  }) => void
}) {
  const { t, translateCategory, formatWeeklyTarget, formatWeeklyTargetOption, formatTime } =
    useLanguage()
  const [selectedCategory, setSelectedCategory] = useState<string>('All')
  const [selectedTag, setSelectedTag] = useState<string>('All')
  const [searchQuery, setSearchQuery] = useState<string>('')
  const [grouped, setGrouped] = useState<boolean>(false)
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({})
  const [tagDrafts, setTagDrafts] = useState<Record<string, string>>({})
  const [expandedNotes, setExpandedNotes] = useState<Record<string, boolean>>({})
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)
  const [reminderPickerId, setReminderPickerId] = useState<string | null>(null)
  const [reminderDraft, setReminderDraft] = useState<string>('09:00')
  const [timerPickerId, setTimerPickerId] = useState<string | null>(null)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editDraft, setEditDraft] = useState<{
    name: string
    category: HabitCategory
    color: string
    reminderTime: string
    targetDaysPerWeek: number
  }>({ name: '', category: 'Focus', color: HABIT_PALETTE[0], reminderTime: '', targetDaysPerWeek: 7 })

  const categories = useMemo(() => {
    const present = new Set(habits.map(h => h.category || 'Other'))
    return ['All', ...HABIT_CATEGORIES.filter(c => present.has(c))]
  }, [habits])

  const availableTags = useMemo(() => {
    const counts = new Map<string, { label: string; count: number }>()
    for (const h of habits) {
      for (const tag of h.tags ?? []) {
        const key = tag.toLowerCase()
        const existing = counts.get(key)
        if (existing) {
          existing.count += 1
        } else {
          counts.set(key, { label: tag, count: 1 })
        }
      }
    }
    return Array.from(counts.entries())
      .map(([key, val]) => ({ key, label: val.label, count: val.count }))
      .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label))
  }, [habits])

  const activeFilter = categories.includes(selectedCategory) ? selectedCategory : 'All'
  const activeTagFilter =
    selectedTag === 'All' || availableTags.some(t => t.key === selectedTag.toLowerCase())
      ? selectedTag
      : 'All'

  const normalizedQuery = searchQuery.trim().toLowerCase()

  const filteredHabits = useMemo(
    () =>
      habits.filter(h => {
        const matchesCategory =
          activeFilter === 'All' || (h.category || 'Other') === activeFilter
        const matchesTag =
          activeTagFilter === 'All' ||
          (h.tags ?? []).some(t => t.toLowerCase() === activeTagFilter.toLowerCase())
        const matchesSearch =
          !normalizedQuery ||
          h.name.toLowerCase().includes(normalizedQuery) ||
          (h.category || '').toLowerCase().includes(normalizedQuery) ||
          (h.tags ?? []).some(t => t.toLowerCase().includes(normalizedQuery)) ||
          (h.notes ?? []).some(n => n.toLowerCase().includes(normalizedQuery))
        return matchesCategory && matchesTag && matchesSearch
      }),
    [habits, activeFilter, activeTagFilter, normalizedQuery]
  )

  const groupedHabits = useMemo(() => {
    const map = new Map<string, Habit[]>()
    for (const h of filteredHabits) {
      const cat = h.category || 'Other'
      const list = map.get(cat)
      if (list) list.push(h)
      else map.set(cat, [h])
    }
    return Array.from(map.entries())
  }, [filteredHabits])

  const handleNoteSubmit = (e: React.FormEvent, id: string) => {
    e.preventDefault()
    const draft = (noteDrafts[id] ?? '').trim()
    if (!draft) return
    onAddNote(id, draft)
    setNoteDrafts(prev => ({ ...prev, [id]: '' }))
  }

  const handleTagSubmit = (e: React.FormEvent, id: string) => {
    e.preventDefault()
    const draft = (tagDrafts[id] ?? '').trim()
    if (!draft) return
    onAddTag(id, draft)
    setTagDrafts(prev => ({ ...prev, [id]: '' }))
  }

  const startEdit = (h: Habit) => {
    setReminderPickerId(null)
    setEditingId(h.id)
    setEditDraft({
      name: h.name,
      category: h.category,
      color: h.color,
      reminderTime: h.reminderTime ?? '',
      targetDaysPerWeek: getHabitWeeklyTarget(h),
    })
  }

  const handleEditSubmit = (e: React.FormEvent, id: string) => {
    e.preventDefault()
    if (!onEdit || !editDraft.name.trim()) return
    onEdit(id, editDraft)
    setEditingId(null)
  }

  const openReminderPicker = (h: Habit) => {
    setTimerPickerId(null)
    if (reminderPickerId === h.id) {
      setReminderPickerId(null)
      return
    }
    setReminderDraft(h.reminderTime || '09:00')
    setReminderPickerId(h.id)
  }

  const openTimerPicker = (h: Habit) => {
    setReminderPickerId(null)
    setTimerPickerId(prev => (prev === h.id ? null : h.id))
  }

  const handleReminderSubmit = (e: React.FormEvent, id: string) => {
    e.preventDefault()
    if (!onSetReminder || !reminderDraft) return
    onSetReminder(id, reminderDraft)
    setReminderPickerId(null)
  }

  const renderCard = (h: Habit) => {
    const canUseToken = !h.completedToday && !h.frozenToday && h.streakFreeze > 0
    const draft = noteDrafts[h.id] ?? ''
    const tagDraft = tagDrafts[h.id] ?? ''
    const habitTags = h.tags ?? []
    const isEditing = editingId === h.id
    const isPickingReminder = reminderPickerId === h.id
    const isPickingTimer = timerPickerId === h.id
    const isTimerForHabit = activeTimer?.habitId === h.id
    const reminderLabel = formatTime(h.reminderTime)
    const showAllNotes = Boolean(expandedNotes[h.id])
    const visibleNotes = showAllNotes ? h.notes : h.notes.slice(-2)
    const hiddenCount = h.notes.length - visibleNotes.length
    const weeklyTarget = getHabitWeeklyTarget(h)
    const completedThisWeek = getHabitCompletedInWeek(h)
    const scheduleLabel = formatWeeklyTarget(weeklyTarget)
    const weeklyGoalMet = completedThisWeek >= weeklyTarget

    return (
      <div
        key={h.id}
        className={`habit-card ${h.completedToday ? 'done' : ''} ${h.frozenToday ? 'frozen' : ''}`}
        style={{ '--accent': h.color } as React.CSSProperties}
      >
        {isEditing ? (
          <form className="habit-edit-panel" onSubmit={e => handleEditSubmit(e, h.id)}>
            <div className="edit-panel-header">
              <span>{t.board.editHabit}</span>
              <SoapBubbleIconButton
                className="sb-icon-sm"
                radius={8}
                tint="rgba(255, 255, 255, 0.05)"
                oilOpacity={0.4}
                onClick={() => setEditingId(null)}
                aria-label={t.board.cancelEdit}
              >
                <X size={14} />
              </SoapBubbleIconButton>
            </div>
            <input
              type="text"
              value={editDraft.name}
              maxLength={VALIDATION_LIMITS.MAX_HABIT_NAME_LENGTH}
              onChange={e => setEditDraft(prev => ({ ...prev, name: e.target.value }))}
              placeholder={t.board.habitNamePlaceholder}
              aria-label={t.board.editNameAria}
              autoFocus
            />
            <select
              value={editDraft.category}
              onChange={e =>
                setEditDraft(prev => ({ ...prev, category: e.target.value as HabitCategory }))
              }
              aria-label={t.board.editCategoryAria}
            >
              {HABIT_CATEGORIES.map(cat => (
                <option key={cat} value={cat}>
                  {translateCategory(cat)}
                </option>
              ))}
            </select>
            <select
              value={editDraft.targetDaysPerWeek}
              onChange={e =>
                setEditDraft(prev => ({ ...prev, targetDaysPerWeek: Number(e.target.value) || 7 }))
              }
              aria-label={t.board.editGoalAria}
            >
              {WEEKLY_TARGET_OPTIONS.map(opt => (
                <option key={opt.value} value={opt.value}>
                  {formatWeeklyTargetOption(opt.value)}
                </option>
              ))}
            </select>
            <div className="edit-color-row" role="radiogroup" aria-label={t.board.accentColorAria}>
              {HABIT_PALETTE.map(color => (
                <button
                  key={color}
                  type="button"
                  role="radio"
                  aria-checked={editDraft.color === color}
                  className={`color-swatch ${editDraft.color === color ? 'selected' : ''}`}
                  style={{ background: color }}
                  onClick={() => setEditDraft(prev => ({ ...prev, color }))}
                  aria-label={t.board.selectColor(color)}
                />
              ))}
            </div>
            <div className="edit-reminder-row">
              <label htmlFor={`edit-reminder-${h.id}`}>{t.board.dailyReminder}</label>
              <div className="edit-reminder-controls">
                <input
                  id={`edit-reminder-${h.id}`}
                  type="time"
                  value={editDraft.reminderTime}
                  onChange={e => setEditDraft(prev => ({ ...prev, reminderTime: e.target.value }))}
                  aria-label={t.board.editReminderAria}
                />
                {editDraft.reminderTime && (
                  <button
                    type="button"
                    className="edit-clear-time"
                    onClick={() => setEditDraft(prev => ({ ...prev, reminderTime: '' }))}
                    title={t.board.clearReminder}
                  >
                    {t.common.clear}
                  </button>
                )}
              </div>
            </div>
            <div className="edit-actions">
              <SoapBubbleButton
                className="sb-btn-xs"
                radius={9}
                tint="rgba(255, 255, 255, 0.05)"
                oilOpacity={0.45}
                style={{ color: 'var(--muted)' }}
                onClick={() => setEditingId(null)}
              >
                {t.common.cancel}
              </SoapBubbleButton>
              <SoapBubbleButton
                type="submit"
                className="sb-btn-xs"
                radius={9}
                tint="rgba(167, 139, 250, 0.34)"
                soapColor="#c4b5fd"
                disabled={!editDraft.name.trim()}
              >
                {t.common.save}
              </SoapBubbleButton>
            </div>
          </form>
        ) : (
          <button
            type="button"
            className="habit-main"
            onClick={() => onToggle(h.id)}
            aria-pressed={h.completedToday}
          >
            <div className="habit-top">
              <div className="habit-title-wrap">
                <div className="habit-eyebrow-row">
                  <span className="habit-category">{translateCategory(h.category || 'Other')}</span>
                  <span className={`habit-schedule-pill ${weeklyGoalMet ? 'met' : ''}`}>
                    {scheduleLabel} · {completedThisWeek}/{weeklyTarget}
                  </span>
                </div>
                <span className="habit-name">{h.name}</span>
              </div>
              <span className={`check ${h.completedToday ? 'on' : ''}`}>
                <Check size={16} strokeWidth={3} />
              </span>
            </div>

            <div className="habit-meta">
              <span className="streak">{t.board.streakDays(h.streak)}</span>
              <div className="dots" aria-label={t.board.last7DaysAria}>
                {h.history.map((d, i) => (
                  <span key={i} className={`dot ${d ? 'filled' : ''}`} />
                ))}
              </div>
            </div>
          </button>
        )}

        <div className="habit-freeze-row">
          <span className="token-count" title={t.board.tokensTooltip}>
            <Snowflake size={13} />
            <span>{t.board.tokenCount(h.streakFreeze)}</span>
          </span>

          <div className="habit-row-actions">
            {h.frozenToday ? (
              <span className="frozen-badge">
                <ShieldCheck size={13} />
                {t.board.frozenToday}
              </span>
            ) : (
              <SoapBubbleButton
                className="sb-btn-xs"
                radius={9}
                tint="rgba(56, 189, 248, 0.2)"
                soapColor="#7dd3fc"
                style={{ color: '#bae6fd' }}
                onClick={() => onUseToken(h.id)}
                disabled={!canUseToken}
                title={
                  h.completedToday
                    ? t.board.alreadyDoneTitle
                    : h.streakFreeze <= 0
                      ? t.board.noTokensTitle
                      : t.board.useTokenTitle
                }
              >
                <Snowflake size={13} />
                <span>{t.board.useToken}</span>
              </SoapBubbleButton>
            )}

            {onStartTimer && !isEditing && (
              <SoapBubbleButton
                className="sb-btn-xs"
                radius={9}
                tint={isTimerForHabit ? 'rgba(52, 211, 153, 0.28)' : 'rgba(255, 255, 255, 0.05)'}
                oilOpacity={isTimerForHabit ? 0.8 : 0.45}
                style={{
                  color: isTimerForHabit ? '#a7f3d0' : 'var(--muted)',
                  fontVariantNumeric: 'tabular-nums',
                }}
                onClick={() => openTimerPicker(h)}
                aria-expanded={isPickingTimer}
                aria-label={t.board.startTimerAria(h.name)}
                title={t.board.startTimerTitle}
              >
                <Timer size={12} />
                <span>{isTimerForHabit && activeTimer ? formatTimerClock(activeTimer.remainingSec) : t.board.timerBtn}</span>
              </SoapBubbleButton>
            )}

            {onSetReminder && !isEditing && (
              <SoapBubbleButton
                className="sb-btn-xs"
                radius={9}
                tint={reminderLabel ? 'rgba(167, 139, 250, 0.28)' : 'rgba(255, 255, 255, 0.05)'}
                oilOpacity={reminderLabel ? 0.8 : 0.45}
                style={{ color: reminderLabel ? '#e9d5ff' : 'var(--muted)', fontVariantNumeric: 'tabular-nums' }}
                onClick={() => openReminderPicker(h)}
                aria-expanded={isPickingReminder}
                aria-label={
                  reminderLabel
                    ? t.board.reminderAtAria(reminderLabel, h.name)
                    : t.board.setReminderAria(h.name)
                }
                title={reminderLabel ? t.board.reminderAtTitle(reminderLabel) : t.board.setReminderTitle}
              >
                <Bell size={12} />
                <span>{reminderLabel || t.board.remindBtn}</span>
              </SoapBubbleButton>
            )}

            {onEdit && !isEditing && (
              <SoapBubbleIconButton
                className="sb-icon-sm"
                radius={8}
                tint="rgba(167, 139, 250, 0.14)"
                oilOpacity={0.5}
                style={{ color: 'var(--muted)' }}
                onClick={() => startEdit(h)}
                aria-label={`${t.board.editTitle}: ${h.name}`}
                title={t.board.editTitle}
              >
                <Pencil size={13} />
              </SoapBubbleIconButton>
            )}

            {onDelete && (
              confirmDeleteId === h.id ? (
                <SoapBubbleButton
                  className="sb-btn-xs"
                  radius={8}
                  tint="rgba(248, 113, 113, 0.34)"
                  soapColor="#fca5a5"
                  style={{ color: '#fecaca' }}
                  onClick={() => {
                    onDelete(h.id)
                    setConfirmDeleteId(null)
                  }}
                  onBlur={() => setConfirmDeleteId(null)}
                  title={t.board.deleteConfirmTitle}
                >
                  {t.board.deleteConfirm}
                </SoapBubbleButton>
              ) : (
                <SoapBubbleIconButton
                  className="sb-icon-sm"
                  radius={8}
                  tint="rgba(248, 113, 113, 0.14)"
                  oilOpacity={0.45}
                  style={{ color: 'var(--muted)' }}
                  onClick={() => setConfirmDeleteId(h.id)}
                  aria-label={`${t.board.deleteTitle}: ${h.name}`}
                  title={t.board.deleteTitle}
                >
                  <Trash2 size={13} />
                </SoapBubbleIconButton>
              )
            )}
          </div>
        </div>

        {onSetReminder && isPickingReminder && (
          <form className="reminder-picker-row" onSubmit={e => handleReminderSubmit(e, h.id)}>
            <label htmlFor={`reminder-time-${h.id}`} className="reminder-picker-label">
              {t.board.dailyAt}
            </label>
            <input
              id={`reminder-time-${h.id}`}
              type="time"
              value={reminderDraft}
              onChange={e => setReminderDraft(e.target.value)}
              required
              aria-label={t.board.setReminderAria(h.name)}
            />
            <SoapBubbleButton
              type="submit"
              className="sb-btn-xs"
              radius={8}
              tint="rgba(167, 139, 250, 0.32)"
              soapColor="#c4b5fd"
            >
              {t.common.save}
            </SoapBubbleButton>
            {reminderLabel && (
              <SoapBubbleIconButton
                className="sb-icon-sm"
                radius={8}
                tint="rgba(248, 113, 113, 0.18)"
                style={{ color: '#fca5a5' }}
                onClick={() => {
                  onSetReminder(h.id, '')
                  setReminderPickerId(null)
                }}
                title={t.board.turnOffReminder}
                aria-label={`${t.board.turnOffReminder}: ${h.name}`}
              >
                <BellOff size={13} />
              </SoapBubbleIconButton>
            )}
            <SoapBubbleIconButton
              className="sb-icon-sm"
              radius={8}
              tint="rgba(255, 255, 255, 0.06)"
              oilOpacity={0.4}
              style={{ color: 'var(--muted)' }}
              onClick={() => setReminderPickerId(null)}
              aria-label={t.board.closeReminderPicker}
            >
              <X size={13} />
            </SoapBubbleIconButton>
          </form>
        )}

        {onStartTimer && isPickingTimer && (
          <div className="reminder-picker-row" role="group" aria-label={t.board.startTimerAria(h.name)}>
            <span className="reminder-picker-label">{t.board.focusFor}</span>
            {[5, 15, 25, 45].map(mins => (
              <SoapBubbleButton
                key={mins}
                className="sb-btn-xs"
                radius={8}
                tint="rgba(167, 139, 250, 0.24)"
                onClick={() => {
                  onStartTimer(h, mins)
                  setTimerPickerId(null)
                }}
              >
                {mins}m
              </SoapBubbleButton>
            ))}
            <SoapBubbleIconButton
              className="sb-icon-sm"
              radius={8}
              tint="rgba(255, 255, 255, 0.06)"
              oilOpacity={0.4}
              style={{ color: 'var(--muted)', marginLeft: 'auto' }}
              onClick={() => setTimerPickerId(null)}
              aria-label={t.board.closeTimerPicker}
            >
              <X size={13} />
            </SoapBubbleIconButton>
          </div>
        )}

        <div className="habit-tags-section">
          {habitTags.length > 0 && (
            <div className="habit-tags-list" aria-label={t.board.tagsHeading}>
              {habitTags.map(tag => {
                const isSelected = activeTagFilter.toLowerCase() === tag.toLowerCase()
                return (
                  <span key={tag} className={`habit-tag-chip ${isSelected ? 'selected' : ''}`}>
                    <button
                      type="button"
                      className="habit-tag-label"
                      onClick={() => setSelectedTag(isSelected ? 'All' : tag)}
                      title={isSelected ? t.board.clearTagFilter(tag) : t.board.filterByTag(tag)}
                    >
                      #{tag}
                    </button>
                    <button
                      type="button"
                      className="habit-tag-remove"
                      onClick={() => onRemoveTag(h.id, tag)}
                      aria-label={t.board.removeTagAria(tag, h.name)}
                      title={t.board.removeTagTitle(tag)}
                    >
                      <X size={11} />
                    </button>
                  </span>
                )
              })}
            </div>
          )}

          <form className="habit-tag-form" onSubmit={e => handleTagSubmit(e, h.id)}>
            <Tag size={12} className="tag-input-icon" />
            <input
              type="text"
              value={tagDraft}
              maxLength={VALIDATION_LIMITS.MAX_TAG_LENGTH}
              onChange={e => setTagDrafts(prev => ({ ...prev, [h.id]: e.target.value }))}
              placeholder={
                habitTags.length >= VALIDATION_LIMITS.MAX_TAGS_COUNT
                  ? t.board.tagLimitReached
                  : t.board.addTagPlaceholder
              }
              disabled={habitTags.length >= VALIDATION_LIMITS.MAX_TAGS_COUNT}
              aria-label={t.board.addTagAria(h.name)}
            />
            <SoapBubbleIconButton
              type="submit"
              className="sb-icon-sm"
              radius={8}
              tint="rgba(167, 139, 250, 0.22)"
              style={{ flexShrink: 0 }}
              disabled={!tagDraft.trim() || habitTags.length >= VALIDATION_LIMITS.MAX_TAGS_COUNT}
              aria-label={t.board.saveTagAria(h.name)}
              title={t.board.addTagTitle}
            >
              <Plus size={13} />
            </SoapBubbleIconButton>
          </form>
        </div>

        <div className="habit-notes-section">
          {h.notes.length > 0 && (
            <>
              <ul className="habit-notes-list" aria-label={h.name}>
                {visibleNotes.map((note, idx) => (
                  <li key={`${idx}-${note.slice(0, 16)}`}>{note}</li>
                ))}
              </ul>
              {(hiddenCount > 0 || showAllNotes) && h.notes.length > 2 && (
                <button
                  type="button"
                  className="notes-expand-btn"
                  onClick={() => setExpandedNotes(prev => ({ ...prev, [h.id]: !showAllNotes }))}
                >
                  {showAllNotes ? t.board.showFewerLogs : t.board.showAllLogs(h.notes.length)}
                </button>
              )}
            </>
          )}

          <form className="habit-note-form" onSubmit={e => handleNoteSubmit(e, h.id)}>
            <input
              type="text"
              value={draft}
              maxLength={VALIDATION_LIMITS.MAX_NOTE_LENGTH}
              onChange={e => setNoteDrafts(prev => ({ ...prev, [h.id]: e.target.value }))}
              placeholder={
                h.notes.length >= VALIDATION_LIMITS.MAX_NOTES_COUNT
                  ? t.board.noteLimitReached
                  : t.board.addNotePlaceholder
              }
              disabled={h.notes.length >= VALIDATION_LIMITS.MAX_NOTES_COUNT}
              aria-label={t.board.addNoteAria(h.name)}
            />
            <SoapBubbleIconButton
              type="submit"
              className="sb-icon-sm"
              radius={8}
              tint="rgba(167, 139, 250, 0.24)"
              style={{ flexShrink: 0 }}
              disabled={!draft.trim() || h.notes.length >= VALIDATION_LIMITS.MAX_NOTES_COUNT}
              aria-label={t.board.saveNoteAria(h.name)}
              title={t.board.addNoteTitle}
            >
              <MessageSquarePlus size={14} />
            </SoapBubbleIconButton>
          </form>
        </div>
      </div>
    )
  }

  if (habits.length === 0) {
    return (
      <NewUserGuide
        onStartCreate={onStartCreate ?? (() => {})}
        onPickStarter={onPickStarter}
      />
    )
  }

  return (
    <div className="habit-board">
      <div className="board-controls">
        <div className="category-tabs" role="tablist" aria-label={t.board.filterCategoryAria}>
          {categories.map(cat => {
            const count =
              cat === 'All'
                ? habits.length
                : habits.filter(h => (h.category || 'Other') === cat).length
            const isActive = activeFilter === cat
            return (
              <SoapBubbleButton
                key={cat}
                role="tab"
                aria-selected={isActive}
                className="sb-btn-sm"
                radius={10}
                tint={isActive ? 'rgba(167, 139, 250, 0.34)' : 'rgba(255, 255, 255, 0.04)'}
                oilOpacity={isActive ? 0.85 : 0.42}
                style={{ color: isActive ? 'var(--text)' : 'var(--muted)' }}
                onClick={() => setSelectedCategory(cat)}
              >
                <span>{translateCategory(cat)}</span>
                <span className="cat-count">{count}</span>
              </SoapBubbleButton>
            )
          })}
        </div>

        <div className="board-right-controls">
          <div className="board-search">
            <Search size={14} className="search-icon" />
            <input
              type="search"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder={t.board.searchPlaceholder}
              aria-label={t.board.searchAria}
            />
            {searchQuery && (
              <button
                type="button"
                className="search-clear"
                onClick={() => setSearchQuery('')}
                aria-label={t.board.clearSearch}
              >
                <X size={12} />
              </button>
            )}
          </div>

          <SoapBubbleButton
            className="sb-btn-sm"
            radius={10}
            tint={grouped ? 'rgba(167, 139, 250, 0.32)' : 'rgba(255, 255, 255, 0.04)'}
            oilOpacity={grouped ? 0.82 : 0.42}
            style={{ color: grouped ? 'var(--text)' : 'var(--muted)' }}
            onClick={() => setGrouped(g => !g)}
            aria-pressed={grouped}
            title={grouped ? t.board.switchToGrid : t.board.groupByCategory}
          >
            {grouped ? <Layers size={15} /> : <LayoutGrid size={15} />}
            <span>{grouped ? t.board.grouped : t.board.grid}</span>
          </SoapBubbleButton>
        </div>
      </div>

      {availableTags.length > 0 && (
        <div className="tag-filter-bar" role="group" aria-label={t.board.filterTagAria}>
          <span className="tag-filter-heading">
            <Tag size={13} />
            <span>{t.board.tagsHeading}</span>
          </span>
          <div className="tag-filter-tabs">
            <SoapBubbleButton
              className="sb-btn-xs"
              radius={9}
              tint={activeTagFilter === 'All' ? 'rgba(167, 139, 250, 0.34)' : 'rgba(255, 255, 255, 0.04)'}
              oilOpacity={activeTagFilter === 'All' ? 0.85 : 0.42}
              style={{ color: activeTagFilter === 'All' ? 'var(--text)' : 'var(--muted)' }}
              aria-pressed={activeTagFilter === 'All'}
              onClick={() => setSelectedTag('All')}
            >
              {t.board.allTags}
            </SoapBubbleButton>
            {availableTags.map(tItem => {
              const isSelected = activeTagFilter.toLowerCase() === tItem.key
              return (
                <SoapBubbleButton
                  key={tItem.key}
                  className="sb-btn-xs"
                  radius={9}
                  tint={isSelected ? 'rgba(167, 139, 250, 0.34)' : 'rgba(255, 255, 255, 0.04)'}
                  oilOpacity={isSelected ? 0.85 : 0.42}
                  style={{ color: isSelected ? 'var(--text)' : 'var(--muted)' }}
                  aria-pressed={isSelected}
                  onClick={() => setSelectedTag(isSelected ? 'All' : tItem.label)}
                >
                  <span>#{tItem.label}</span>
                  <span className="cat-count">{tItem.count}</span>
                </SoapBubbleButton>
              )
            })}
          </div>
        </div>
      )}

      {filteredHabits.length === 0 ? (
        <div className="empty-state">
          <p>{t.board.noMatch}</p>
          {(activeFilter !== 'All' || activeTagFilter !== 'All' || Boolean(normalizedQuery)) && (
            <SoapBubbleButton
              className="sb-btn-sm"
              radius={10}
              tint="rgba(167, 139, 250, 0.28)"
              style={{ color: 'var(--accent-2)' }}
              onClick={() => {
                setSelectedCategory('All')
                setSelectedTag('All')
                setSearchQuery('')
              }}
            >
              {t.board.resetFilters}
            </SoapBubbleButton>
          )}
        </div>
      ) : grouped ? (
        <div className="habit-groups">
          {groupedHabits.map(([category, items]) => {
            const doneCount = items.filter(i => i.completedToday).length
            return (
              <div key={category} className="habit-group">
                <div className="group-header">
                  <h3>{translateCategory(category)}</h3>
                  <span>{t.board.doneCount(doneCount, items.length)}</span>
                </div>
                <div className="habit-grid">{items.map(renderCard)}</div>
              </div>
            )
          })}
        </div>
      ) : (
        <div className="habit-grid">{filteredHabits.map(renderCard)}</div>
      )}

      <style>{`
        .habit-board {
          display: flex;
          flex-direction: column;
          gap: 1.15rem;
        }
        .board-controls {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 0.75rem;
          flex-wrap: wrap;
        }
        .board-right-controls {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          flex-wrap: wrap;
        }
        .board-search {
          position: relative;
          display: flex;
          align-items: center;
          background: rgba(18, 15, 28, 0.72);
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: 10px;
          padding: 0 0.55rem;
          height: 36px;
          min-width: 185px;
        }
        .board-search:focus-within {
          border-color: rgba(167, 139, 250, 0.5);
        }
        .search-icon {
          color: var(--muted);
          opacity: 0.75;
          margin-right: 0.35rem;
          flex-shrink: 0;
        }
        .board-search input {
          background: transparent;
          border: none;
          outline: none;
          color: var(--text);
          font-size: 0.82rem;
          width: 100%;
          min-width: 0;
        }
        .board-search input::placeholder {
          color: var(--muted);
          opacity: 0.75;
        }
        .search-clear {
          color: var(--muted);
          display: grid;
          place-items: center;
          padding: 2px;
        }
        .category-tabs {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          flex-wrap: wrap;
        }
        .cat-count {
          font-size: 0.72rem;
          opacity: 0.75;
          font-variant-numeric: tabular-nums;
        }
        .habit-groups {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }
        .habit-group {
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }
        .group-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 0.75rem;
          padding-bottom: 0.45rem;
          border-bottom: 1px solid rgba(255, 255, 255, 0.08);
        }
        .group-header h3 {
          font-size: 1rem;
          font-weight: 600;
          color: var(--accent-2);
        }
        .group-header span {
          font-size: 0.78rem;
          color: var(--muted);
          font-variant-numeric: tabular-nums;
        }
        .habit-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(275px, 1fr));
          gap: 1rem;
        }
        .habit-card {
          display: flex;
          flex-direction: column;
          border-radius: 18px;
          background: rgba(18, 15, 28, 0.72);
          border: 1px solid rgba(255, 255, 255, 0.08);
          backdrop-filter: blur(8px);
          -webkit-backdrop-filter: blur(8px);
          contain: layout style;
          transition: border-color 0.2s, transform 0.2s, box-shadow 0.2s;
          color: inherit;
          overflow: visible;
        }
        .habit-card:hover {
          border-color: color-mix(in srgb, var(--accent) 50%, transparent);
          transform: translateY(-2px);
        }
        .habit-card.done {
          border-color: color-mix(in srgb, var(--accent) 60%, transparent);
          box-shadow: 0 0 28px color-mix(in srgb, var(--accent) 18%, transparent);
        }
        .habit-card.frozen {
          border-color: rgba(56, 189, 248, 0.5);
          box-shadow: 0 0 24px rgba(56, 189, 248, 0.14);
        }
        .habit-main {
          width: 100%;
          text-align: left;
          padding: 1.25rem 1.25rem 0.9rem;
          color: inherit;
          display: flex;
          flex-direction: column;
          gap: 0.9rem;
        }
        .habit-edit-panel {
          display: flex;
          flex-direction: column;
          gap: 0.55rem;
          padding: 1rem 1.15rem;
        }
        .edit-panel-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          font-size: 0.76rem;
          font-weight: 600;
          color: var(--accent-2);
        }
        .edit-cancel-icon {
          color: var(--muted);
          padding: 2px;
        }
        .habit-edit-panel input,
        .habit-edit-panel select {
          background: rgba(0, 0, 0, 0.35);
          border: 1px solid rgba(255, 255, 255, 0.12);
          border-radius: 8px;
          padding: 0.42rem 0.65rem;
          color: var(--text);
          font-size: 0.84rem;
          outline: none;
        }
        .habit-edit-panel select {
          background: rgba(12, 8, 22, 0.95);
        }
        .edit-color-row {
          display: flex;
          align-items: center;
          gap: 0.45rem;
        }
        .color-swatch {
          width: 20px;
          height: 20px;
          border-radius: 6px;
          border: 2px solid transparent;
          transition: transform 0.15s, border-color 0.15s;
        }
        .color-swatch.selected {
          border-color: #ffffff;
          transform: scale(1.1);
        }
        .edit-actions {
          display: flex;
          justify-content: flex-end;
          gap: 0.45rem;
          margin-top: 0.15rem;
        }
        .edit-cancel-btn {
          padding: 0.35rem 0.7rem;
          border-radius: 8px;
          background: rgba(255, 255, 255, 0.06);
          color: var(--muted);
          font-size: 0.78rem;
          font-weight: 500;
        }
        .edit-save-btn {
          padding: 0.35rem 0.75rem;
          border-radius: 8px;
          background: var(--accent);
          color: #0a0014;
          font-size: 0.78rem;
          font-weight: 600;
        }
        .habit-top {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 0.75rem;
        }
        .habit-title-wrap {
          display: flex;
          flex-direction: column;
          gap: 0.25rem;
          min-width: 0;
        }
        .habit-eyebrow-row {
          display: flex;
          align-items: center;
          gap: 0.45rem;
          flex-wrap: wrap;
        }
        .habit-category {
          font-size: 0.68rem;
          text-transform: uppercase;
          letter-spacing: 0.06em;
          color: var(--muted);
          opacity: 0.85;
        }
        .habit-schedule-pill {
          font-size: 0.66rem;
          font-weight: 600;
          letter-spacing: 0.02em;
          padding: 0.1rem 0.42rem;
          border-radius: 6px;
          background: rgba(255, 255, 255, 0.06);
          border: 1px solid rgba(255, 255, 255, 0.1);
          color: var(--muted);
          font-variant-numeric: tabular-nums;
        }
        .habit-schedule-pill.met {
          background: rgba(52, 211, 153, 0.14);
          border-color: rgba(52, 211, 153, 0.34);
          color: #6ee7b7;
        }
        .habit-name {
          font-weight: 600;
          font-size: 1.02rem;
          line-height: 1.3;
        }
        .check {
          width: 28px;
          height: 28px;
          border-radius: 50%;
          border: 2px solid rgba(255, 255, 255, 0.2);
          display: grid;
          place-items: center;
          color: transparent;
          transition: all 0.2s;
          flex-shrink: 0;
        }
        .check.on {
          background: var(--accent);
          border-color: var(--accent);
          color: #0a0014;
        }
        .habit-meta {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 0.75rem;
        }
        .streak {
          font-size: 0.78rem;
          color: var(--muted);
          font-variant-numeric: tabular-nums;
        }
        .dots {
          display: flex;
          gap: 4px;
        }
        .dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: rgba(255, 255, 255, 0.14);
        }
        .dot.filled {
          background: var(--accent);
        }
        .habit-freeze-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 0.6rem;
          padding: 0.65rem 1.25rem;
          border-top: 1px solid rgba(255, 255, 255, 0.07);
          flex-wrap: wrap;
        }
        .habit-row-actions {
          display: inline-flex;
          align-items: center;
          gap: 0.35rem;
          flex-wrap: wrap;
        }
        .edit-habit-btn,
        .delete-habit-btn {
          width: 26px;
          height: 26px;
          border-radius: 7px;
          display: grid;
          place-items: center;
          color: var(--muted);
          background: rgba(255, 255, 255, 0.04);
          border: 1px solid transparent;
          opacity: 0.65;
          transition: opacity 0.18s, color 0.18s, background 0.18s, border-color 0.18s;
        }
        .habit-card:hover .edit-habit-btn,
        .habit-card:hover .delete-habit-btn,
        .edit-habit-btn:focus-visible,
        .delete-habit-btn:focus-visible {
          opacity: 1;
        }
        .edit-habit-btn:hover {
          color: var(--accent-2);
          background: rgba(167, 139, 250, 0.14);
          border-color: rgba(167, 139, 250, 0.3);
        }
        .delete-habit-btn:hover {
          color: #fca5a5;
          background: rgba(248, 113, 113, 0.14);
          border-color: rgba(248, 113, 113, 0.3);
        }
        .delete-confirm-btn {
          padding: 0.28rem 0.55rem;
          border-radius: 7px;
          background: rgba(248, 113, 113, 0.22);
          border: 1px solid rgba(248, 113, 113, 0.5);
          color: #fecaca;
          font-size: 0.72rem;
          font-weight: 600;
        }
        .token-count {
          display: inline-flex;
          align-items: center;
          gap: 0.35rem;
          font-size: 0.76rem;
          color: var(--muted);
          font-variant-numeric: tabular-nums;
        }
        .token-count svg {
          color: #7dd3fc;
        }
        .use-token-btn {
          display: inline-flex;
          align-items: center;
          gap: 0.35rem;
          padding: 0.34rem 0.72rem;
          border-radius: 8px;
          background: rgba(56, 189, 248, 0.14);
          border: 1px solid rgba(56, 189, 248, 0.35);
          color: #bae6fd;
          font-size: 0.76rem;
          font-weight: 600;
          white-space: nowrap;
          transition: opacity 0.18s, background 0.18s, border-color 0.18s;
        }
        .use-token-btn:hover:not(:disabled) {
          background: rgba(56, 189, 248, 0.24);
          border-color: rgba(56, 189, 248, 0.55);
        }
        .use-token-btn:disabled {
          opacity: 0.35;
          cursor: not-allowed;
        }
        .frozen-badge {
          display: inline-flex;
          align-items: center;
          gap: 0.35rem;
          padding: 0.3rem 0.65rem;
          border-radius: 8px;
          background: rgba(56, 189, 248, 0.18);
          border: 1px solid rgba(56, 189, 248, 0.45);
          color: #7dd3fc;
          font-size: 0.74rem;
          font-weight: 600;
        }
        .reminder-chip-btn {
          display: inline-flex;
          align-items: center;
          gap: 0.3rem;
          padding: 0.3rem 0.58rem;
          border-radius: 8px;
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.12);
          color: var(--muted);
          font-size: 0.73rem;
          font-weight: 600;
          white-space: nowrap;
          font-variant-numeric: tabular-nums;
          transition: background 0.18s, border-color 0.18s, color 0.18s;
        }
        .reminder-chip-btn:hover {
          color: var(--text);
          border-color: rgba(167, 139, 250, 0.45);
          background: rgba(255, 255, 255, 0.09);
        }
        .reminder-chip-btn.active {
          color: #e9d5ff;
          background: rgba(167, 139, 250, 0.18);
          border-color: rgba(167, 139, 250, 0.45);
        }
        .reminder-picker-row {
          display: flex;
          align-items: center;
          gap: 0.4rem;
          padding: 0.55rem 1.25rem;
          border-top: 1px solid rgba(255, 255, 255, 0.07);
          background: rgba(167, 139, 250, 0.06);
          flex-wrap: wrap;
        }
        .reminder-picker-label {
          font-size: 0.74rem;
          color: var(--muted);
          white-space: nowrap;
        }
        .reminder-picker-row input[type='time'] {
          flex: 1;
          min-width: 105px;
          background: rgba(0, 0, 0, 0.35);
          border: 1px solid rgba(255, 255, 255, 0.14);
          border-radius: 8px;
          padding: 0.28rem 0.5rem;
          color: var(--text);
          font-size: 0.78rem;
          color-scheme: dark;
          outline: none;
        }
        .reminder-picker-row input[type='time']:focus {
          border-color: rgba(167, 139, 250, 0.6);
        }
        .reminder-save-btn {
          padding: 0.3rem 0.65rem;
          border-radius: 7px;
          background: var(--accent);
          color: #0a0014;
          font-size: 0.74rem;
          font-weight: 700;
          white-space: nowrap;
        }
        .reminder-off-btn,
        .reminder-cancel-btn {
          width: 26px;
          height: 26px;
          border-radius: 7px;
          display: grid;
          place-items: center;
          color: var(--muted);
          background: rgba(255, 255, 255, 0.06);
          border: 1px solid rgba(255, 255, 255, 0.1);
        }
        .reminder-off-btn:hover {
          color: #fca5a5;
          border-color: rgba(248, 113, 113, 0.4);
          background: rgba(248, 113, 113, 0.14);
        }
        .reminder-cancel-btn:hover {
          color: var(--text);
          background: rgba(255, 255, 255, 0.12);
        }
        .edit-reminder-row {
          display: flex;
          flex-direction: column;
          gap: 0.3rem;
        }
        .edit-reminder-row label {
          font-size: 0.72rem;
          color: var(--muted);
        }
        .edit-reminder-controls {
          display: flex;
          align-items: center;
          gap: 0.45rem;
        }
        .edit-reminder-controls input[type='time'] {
          flex: 1;
          color-scheme: dark;
        }
        .edit-clear-time {
          padding: 0.36rem 0.6rem;
          border-radius: 8px;
          background: rgba(255, 255, 255, 0.06);
          color: var(--muted);
          font-size: 0.74rem;
        }
        .edit-clear-time:hover {
          color: var(--text);
        }
        .habit-notes-section {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
          padding: 0.65rem 1.25rem 0.95rem;
          border-top: 1px solid rgba(255, 255, 255, 0.07);
          margin-top: auto;
        }
        .habit-notes-list {
          list-style: none;
          display: flex;
          flex-direction: column;
          gap: 0.35rem;
          max-height: 112px;
          overflow-y: auto;
        }
        .habit-notes-list li {
          font-size: 0.77rem;
          line-height: 1.35;
          color: var(--text);
          opacity: 0.88;
          padding: 0.36rem 0.6rem;
          border-radius: 8px;
          background: rgba(255, 255, 255, 0.04);
          border: 1px solid rgba(255, 255, 255, 0.06);
          word-break: break-word;
        }
        .notes-expand-btn {
          align-self: flex-start;
          font-size: 0.72rem;
          color: var(--accent-2);
          opacity: 0.85;
        }
        .notes-expand-btn:hover {
          opacity: 1;
          text-decoration: underline;
        }
        .habit-note-form {
          display: flex;
          align-items: center;
          gap: 0.4rem;
        }
        .habit-note-form input {
          flex: 1;
          min-width: 0;
          background: rgba(0, 0, 0, 0.3);
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: 8px;
          padding: 0.38rem 0.65rem;
          color: var(--text);
          font-size: 0.78rem;
          outline: none;
          transition: border-color 0.18s;
        }
        .habit-note-form input::placeholder {
          color: var(--muted);
          opacity: 0.7;
        }
        .habit-note-form input:focus {
          border-color: rgba(167, 139, 250, 0.5);
        }
        .note-submit-btn {
          width: 28px;
          height: 28px;
          flex-shrink: 0;
          border-radius: 8px;
          display: grid;
          place-items: center;
          background: rgba(167, 139, 250, 0.18);
          border: 1px solid rgba(167, 139, 250, 0.35);
          color: var(--text);
          transition: background 0.18s, opacity 0.18s;
        }
        .note-submit-btn:hover:not(:disabled) {
          background: rgba(167, 139, 250, 0.32);
        }
        .note-submit-btn:disabled {
          opacity: 0.35;
          cursor: not-allowed;
        }
        .habit-tags-section {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
          padding: 0.65rem 1.25rem;
          border-top: 1px solid rgba(255, 255, 255, 0.07);
        }
        .habit-tags-list {
          display: flex;
          flex-wrap: wrap;
          gap: 0.35rem;
        }
        .habit-tag-chip {
          display: inline-flex;
          align-items: center;
          gap: 0.25rem;
          padding: 0.18rem 0.35rem 0.18rem 0.52rem;
          border-radius: 7px;
          background: color-mix(in srgb, var(--accent) 14%, rgba(255, 255, 255, 0.04));
          border: 1px solid color-mix(in srgb, var(--accent) 32%, transparent);
          font-size: 0.72rem;
          color: var(--text);
          transition: border-color 0.18s, background 0.18s;
        }
        .habit-tag-chip:hover,
        .habit-tag-chip.selected {
          background: color-mix(in srgb, var(--accent) 26%, transparent);
          border-color: color-mix(in srgb, var(--accent) 65%, transparent);
        }
        .habit-tag-label {
          color: inherit;
          font-size: inherit;
          font-weight: 500;
          line-height: 1.2;
        }
        .habit-tag-remove {
          display: grid;
          place-items: center;
          width: 16px;
          height: 16px;
          border-radius: 4px;
          color: var(--muted);
          transition: color 0.15s, background 0.15s;
        }
        .habit-tag-remove:hover {
          color: var(--text);
          background: rgba(255, 255, 255, 0.12);
        }
        .habit-tag-form {
          display: flex;
          align-items: center;
          gap: 0.4rem;
          position: relative;
        }
        .tag-input-icon {
          color: var(--muted);
          opacity: 0.65;
          flex-shrink: 0;
        }
        .habit-tag-form input {
          flex: 1;
          min-width: 0;
          background: rgba(0, 0, 0, 0.28);
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: 8px;
          padding: 0.34rem 0.6rem;
          color: var(--text);
          font-size: 0.76rem;
          outline: none;
          transition: border-color 0.18s;
        }
        .habit-tag-form input::placeholder {
          color: var(--muted);
          opacity: 0.7;
        }
        .habit-tag-form input:focus {
          border-color: rgba(167, 139, 250, 0.5);
        }
        .tag-submit-btn {
          width: 26px;
          height: 26px;
          flex-shrink: 0;
          border-radius: 7px;
          display: grid;
          place-items: center;
          background: rgba(255, 255, 255, 0.06);
          border: 1px solid rgba(255, 255, 255, 0.12);
          color: var(--text);
          transition: background 0.18s, border-color 0.18s, opacity 0.18s;
        }
        .tag-submit-btn:hover:not(:disabled) {
          background: rgba(167, 139, 250, 0.22);
          border-color: rgba(167, 139, 250, 0.45);
        }
        .tag-submit-btn:disabled {
          opacity: 0.35;
          cursor: not-allowed;
        }
        .tag-filter-bar {
          display: flex;
          align-items: center;
          gap: 0.65rem;
          flex-wrap: wrap;
        }
        .tag-filter-heading {
          display: inline-flex;
          align-items: center;
          gap: 0.35rem;
          font-size: 0.78rem;
          font-weight: 600;
          color: var(--muted);
        }
        .tag-filter-tabs {
          display: flex;
          align-items: center;
          gap: 0.4rem;
          flex-wrap: wrap;
        }
        .tag-filter-btn {
          display: inline-flex;
          align-items: center;
          gap: 0.35rem;
          padding: 0.3rem 0.68rem;
          border-radius: 8px;
          background: rgba(18, 15, 28, 0.72);
          border: 1px solid rgba(255, 255, 255, 0.08);
          color: var(--muted);
          font-size: 0.76rem;
          font-weight: 500;
          white-space: nowrap;
          transition: color 0.18s, border-color 0.18s, background 0.18s;
        }
        .tag-filter-btn:hover {
          color: var(--text);
          border-color: rgba(167, 139, 250, 0.38);
        }
        .tag-filter-btn.active {
          color: var(--text);
          background: rgba(167, 139, 250, 0.2);
          border-color: rgba(167, 139, 250, 0.5);
        }
        .empty-state {
          padding: 2rem;
          text-align: center;
          border-radius: 18px;
          background: rgba(18, 15, 28, 0.55);
          border: 1px dashed rgba(255, 255, 255, 0.14);
          color: var(--muted);
          font-size: 0.9rem;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 0.75rem;
        }
        .clear-filters-btn {
          padding: 0.42rem 0.85rem;
          border-radius: 9px;
          background: rgba(167, 139, 250, 0.18);
          border: 1px solid rgba(167, 139, 250, 0.4);
          color: var(--accent-2);
          font-size: 0.8rem;
          font-weight: 600;
        }
      `}</style>
    </div>
  )
})
