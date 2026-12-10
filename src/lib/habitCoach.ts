import {
  getLanguageOption,
  TRANSLATIONS,
  type SupportedLanguage,
} from '../i18n/translations'
import {
  getHabitCompletedInWeek,
  getHabitWeeklyTarget,
  HABIT_CATEGORIES,
  normalizeReminderTime,
  type Habit,
} from './habits'

function pct(done: number, total: number): number {
  if (total <= 0) return 0
  return Math.round((done / total) * 100)
}

function weeklyHits(h: Habit): number {
  return Math.max(h.history.filter(Boolean).length, getHabitCompletedInWeek(h))
}

function weeklyGoal(h: Habit): number {
  return getHabitWeeklyTarget(h)
}

function formatLocalizedTime(time24: string | undefined, lang: SupportedLanguage): string {
  const normalized = normalizeReminderTime(time24)
  if (!normalized) return ''
  const [hhStr, mmStr] = normalized.split(':')
  const hh = Number(hhStr)
  const mm = Number(mmStr)
  try {
    const locale = getLanguageOption(lang).locale
    return new Intl.DateTimeFormat(locale, {
      hour: 'numeric',
      minute: '2-digit',
      timeZone: 'UTC',
    }).format(new Date(Date.UTC(2024, 0, 1, hh, mm)))
  } catch {
    return normalized
  }
}

interface CoachStrings {
  noHabits: string
  doneToday: string
  frozenToday: string
  pendingToday: string
  reminderNote: (time: string) => string
  habitLine: (opts: {
    name: string
    category: string
    schedule: string
    status: string
    streak: number
    hits: number
    target: number
    tokensText: string
    reminderNote: string
  }) => string
  tokenCount: (n: number) => string
  tagSummary: (tag: string, done: number, total: number) => string
  matchedDone: (streak: number) => string
  matchedFrozen: string
  matchedPendingStreak: (streak: number, tokensText: string | null) => string
  matchedPendingFresh: string
  matchedTipReminder: string
  matchedLatestLog: (note: string) => string
  emptyCategory: (category: string) => string
  categoryHeader: (category: string, done: number, total: number) => string
  allStreaksSafe: (completed: number, frozen: number, topName: string, topStreak: number) => string
  atRiskTokenAvailable: (tokensText: string) => string
  atRiskNoToken: string
  atRiskLine: (name: string, streak: number, note: string) => string
  atRiskHeader: (count: number) => string
  atRiskPrioritize: (name: string) => string
  atRiskKnockOut: string
  weakHeader: (rate: number, done: number, possible: number) => string
  weakLine: (name: string, hits: number, target: number, streak: number) => string
  weakNextRemind: (name: string) => string
  weakNextShrink: (name: string) => string
  noRemindersSet: string
  remindersHeader: (withCount: number, total: number) => string
  reminderLine: (name: string, time: string, doneToday: boolean) => string
  remindersMissing: (names: string) => string
  remindersAllSet: string
  weeklySnapshot: (rate: number, done: number, possible: number, doneToday: number, total: number, frozen: number) => string
  weeklyBest: (name: string, streak: number, hits: number, target: number) => string
  weeklyWorst: (name: string, hits: number, target: number) => string
  weeklyByCategory: (stats: string) => string
  weeklyNextUp: (names: string) => string
  weeklyCleanSweep: string
  defaultAllDone: (completed: number, frozen: number, rate: number, topName: string, topStreak: number) => string
  defaultSnapshot: (done: number, total: number, rate: number) => string
  defaultReasonStreak: (streak: number) => string
  defaultReasonWeek: (hits: number, target: number) => string
  defaultPromptHint: string
  listJoiner: string
}

const COACH_STRINGS: Record<SupportedLanguage, CoachStrings> = {
  en: {
    noHabits:
      'You haven’t created any habits yet. Click "Add habit" above to start with 1–2 small daily rituals (under 10 minutes), set a daily reminder time, and check them off to build your first streak.',
    doneToday: 'Done today',
    frozenToday: 'Frozen today',
    pendingToday: 'Pending today',
    reminderNote: time => ` · reminder ${time}`,
    habitLine: ({ name, category, schedule, status, streak, hits, target, tokensText, reminderNote }) =>
      `${name} (${category} · ${schedule}): ${status}, ${streak}d streak, ${hits}/${target} this week, ${tokensText}${reminderNote}`,
    tokenCount: n => `${n} ${n === 1 ? 'freeze token' : 'freeze tokens'}`,
    tagSummary: (tag, done, total) => `Tag #${tag} (${done}/${total} done today):`,
    matchedDone: streak => `Great work checking this off today—your ${streak}-day streak is locked in.`,
    matchedFrozen: 'Your streak is protected today by a freeze token.',
    matchedPendingStreak: (streak, tokensText) =>
      `It’s still pending today—completing it protects your ${streak}-day streak${tokensText ? ` (you also have ${tokensText})` : ''}.`,
    matchedPendingFresh: 'It’s ready whenever you are today—one check-in starts a fresh streak.',
    matchedTipReminder: 'Tip: set a daily reminder on this card to anchor it to a fixed time of day.',
    matchedLatestLog: note => `Latest log: "${note}"`,
    emptyCategory: cat => `You don’t have any habits in ${cat} yet. You can add one or switch a habit’s category using the pencil button.`,
    categoryHeader: (cat, done, total) => `${cat} habits (${done}/${total} done today):`,
    allStreaksSafe: (completed, frozen, topName, topStreak) =>
      `All active streaks are safe today (${completed} completed, ${frozen} frozen). Top streak: ${topName} at ${topStreak} days.`,
    atRiskTokenAvailable: tokensText => `${tokensText} available`,
    atRiskNoToken: '0 freeze tokens left — must complete today',
    atRiskLine: (name, streak, note) => `• ${name}: ${streak}-day streak (${note})`,
    atRiskHeader: count => `${count} ${count === 1 ? 'streak' : 'streaks'} still uncompleted today:`,
    atRiskPrioritize: name => `Prioritize ${name} first since it has no backup freeze tokens.`,
    atRiskKnockOut: 'Knock out the top one now or tap "Use Token" if today is packed.',
    weakHeader: (rate, done, possible) => `Weekly consistency is ${rate}% (${done}/${possible} check-ins). Lowest weekly scores:`,
    weakLine: (name, hits, target, streak) => `• ${name}: ${hits}/${target} days this week (${streak}d current streak)`,
    weakNextRemind: name => `Next step: click "Remind" on ${name} to set a daily nudge, and log quick blockers in its notes.`,
    weakNextShrink: name => `Next step: shrink ${name} to a 2-minute version today so you keep momentum going.`,
    noRemindersSet: 'No daily reminders are set yet. Click "Remind" on any habit card to pick a time and enable local browser alerts.',
    remindersHeader: (withCount, total) => `Daily reminders scheduled (${withCount}/${total}):`,
    reminderLine: (name, time, doneToday) => `• ${name} at ${time} (${doneToday ? 'done today' : 'pending'})`,
    remindersMissing: names => `Unscheduled pending today: ${names}.`,
    remindersAllSet: 'All pending habits have reminders scheduled.',
    weeklySnapshot: (rate, done, possible, doneToday, total, frozen) =>
      `Weekly snapshot: ${rate}% (${done}/${possible} check-ins) · Today: ${doneToday}/${total} done${frozen ? `, ${frozen} frozen` : ''}.`,
    weeklyBest: (name, streak, hits, target) => `• Strongest streak: ${name} (${streak} days, ${hits}/${target} this week)`,
    weeklyWorst: (name, hits, target) => `• Needs attention: ${name} (${hits}/${target} this week)`,
    weeklyByCategory: stats => `• By category: ${stats}`,
    weeklyNextUp: names => `Next up today: ${names}.`,
    weeklyCleanSweep: 'Clean sweep today — every habit is done or protected!',
    defaultAllDone: (completed, frozen, rate, topName, topStreak) =>
      `You’ve handled every habit today (${completed} completed, ${frozen} frozen) and hold a ${rate}% weekly rate. Your longest active streak is ${topName} at ${topStreak} days. Rest up or add a reflection note to capture what worked today.`,
    defaultSnapshot: (done, total, rate) => `Today’s snapshot: ${done}/${total} completed (${rate}% this week). Best next moves:`,
    defaultReasonStreak: streak => `protects ${streak}d streak`,
    defaultReasonWeek: (hits, target) => `${hits}/${target} this week`,
    defaultPromptHint: 'Ask me about any habit by name, a #tag, "Review my week", or "Protect my streaks".',
    listJoiner: ' and ',
  },

  es: {
    noHabits:
      'Aún no has creado hábitos. Toca "Nuevo hábito" arriba para empezar con 1 o 2 rituales cortos (de menos de 10 minutos), fija un recordatorio diario y márcalos para iniciar tu primera racha.',
    doneToday: 'Hecho hoy',
    frozenToday: 'Protegido hoy',
    pendingToday: 'Pendiente hoy',
    reminderNote: time => ` · aviso ${time}`,
    habitLine: ({ name, category, schedule, status, streak, hits, target, tokensText, reminderNote }) =>
      `${name} (${category} · ${schedule}): ${status}, racha de ${streak}d, ${hits}/${target} esta semana, ${tokensText}${reminderNote}`,
    tokenCount: n => `${n} ${n === 1 ? 'ficha de congelación' : 'fichas de congelación'}`,
    tagSummary: (tag, done, total) => `Etiqueta #${tag} (${done}/${total} hechos hoy):`,
    matchedDone: streak => `Gran trabajo hoy: tu racha de ${streak} días ya está asegurada.`,
    matchedFrozen: 'Tu racha está protegida hoy con una ficha de congelación.',
    matchedPendingStreak: (streak, tokensText) =>
      `Sigue pendiente hoy: completarlo protege tu racha de ${streak} días${tokensText ? ` (también tienes ${tokensText})` : ''}.`,
    matchedPendingFresh: 'Está listo para cuando quieras hoy: un registro inicia una nueva racha.',
    matchedTipReminder: 'Consejo: configura un recordatorio diario en esta tarjeta para anclarlo a una hora fija.',
    matchedLatestLog: note => `Última nota: "${note}"`,
    emptyCategory: cat => `Todavía no tienes hábitos en ${cat}. Puedes crear uno o cambiar la categoría usando el ícono del lápiz.`,
    categoryHeader: (cat, done, total) => `Hábitos de ${cat} (${done}/${total} hechos hoy):`,
    allStreaksSafe: (completed, frozen, topName, topStreak) =>
      `Todas tus rachas activas están a salvo hoy (${completed} completados, ${frozen} protegidos). Mejor racha: ${topName} con ${topStreak} días.`,
    atRiskTokenAvailable: tokensText => `${tokensText} disponibles`,
    atRiskNoToken: '0 fichas restantes — complétalo hoy',
    atRiskLine: (name, streak, note) => `• ${name}: racha de ${streak} días (${note})`,
    atRiskHeader: count => `${count} ${count === 1 ? 'racha sigue pendiente hoy:' : 'rachas siguen pendientes hoy:'}`,
    atRiskPrioritize: name => `Prioriza ${name} primero porque no tiene fichas de respaldo.`,
    atRiskKnockOut: 'Completa el primero ahora o toca "Usar ficha" si hoy vas con el tiempo justo.',
    weakHeader: (rate, done, possible) => `Tu constancia semanal es del ${rate}% (${done}/${possible} registros). Hábitos con menor avance:`,
    weakLine: (name, hits, target, streak) => `• ${name}: ${hits}/${target} días esta semana (racha actual de ${streak}d)`,
    weakNextRemind: name => `Siguiente paso: toca "Recordar" en ${name} para fijar un aviso diario y anota posibles bloqueos.`,
    weakNextShrink: name => `Siguiente paso: reduce ${name} a una versión de 2 minutos hoy para no perder impulso.`,
    noRemindersSet: 'No hay recordatorios diarios configurados. Toca "Recordar" en cualquier tarjeta para elegir hora.',
    remindersHeader: (withCount, total) => `Recordatorios diarios programados (${withCount}/${total}):`,
    reminderLine: (name, time, doneToday) => `• ${name} a las ${time} (${doneToday ? 'hecho hoy' : 'pendiente'})`,
    remindersMissing: names => `Pendientes sin horario hoy: ${names}.`,
    remindersAllSet: 'Todos los hábitos pendientes tienen recordatorio programado.',
    weeklySnapshot: (rate, done, possible, doneToday, total, frozen) =>
      `Resumen semanal: ${rate}% (${done}/${possible} registros) · Hoy: ${doneToday}/${total} hechos${frozen ? `, ${frozen} protegidos` : ''}.`,
    weeklyBest: (name, streak, hits, target) => `• Racha más fuerte: ${name} (${streak} días, ${hits}/${target} esta semana)`,
    weeklyWorst: (name, hits, target) => `• Necesita atención: ${name} (${hits}/${target} esta semana)`,
    weeklyByCategory: stats => `• Por categoría: ${stats}`,
    weeklyNextUp: names => `Siguientes para hoy: ${names}.`,
    weeklyCleanSweep: '¡Día perfecto! Todos tus hábitos están completados o protegidos.',
    defaultAllDone: (completed, frozen, rate, topName, topStreak) =>
      `Ya completaste todos tus hábitos hoy (${completed} hechos, ${frozen} protegidos) con un ${rate}% semanal. Tu racha más larga es ${topName} con ${topStreak} días. Descansa o guarda una nota de reflexión.`,
    defaultSnapshot: (done, total, rate) => `Resumen de hoy: ${done}/${total} completados (${rate}% esta semana). Mejores pasos:`,
    defaultReasonStreak: streak => `protege racha de ${streak}d`,
    defaultReasonWeek: (hits, target) => `${hits}/${target} esta semana`,
    defaultPromptHint: 'Pregúntame por cualquier hábito, una #etiqueta, "Resumir mi semana" o "Proteger mis rachas".',
    listJoiner: ' y ',
  },

  pt: {
    noHabits:
      'Você ainda não criou nenhum hábito. Toque em "Novo hábito" acima para começar com 1 ou 2 rituais curtos (menos de 10 minutos), definir um lembrete diário e iniciar sua primeira sequência.',
    doneToday: 'Concluído hoje',
    frozenToday: 'Protegido hoje',
    pendingToday: 'Pendente hoje',
    reminderNote: time => ` · lembrete ${time}`,
    habitLine: ({ name, category, schedule, status, streak, hits, target, tokensText, reminderNote }) =>
      `${name} (${category} · ${schedule}): ${status}, sequência de ${streak}d, ${hits}/${target} na semana, ${tokensText}${reminderNote}`,
    tokenCount: n => `${n} ${n === 1 ? 'ficha de congelamento' : 'fichas de congelamento'}`,
    tagSummary: (tag, done, total) => `Tag #${tag} (${done}/${total} feitos hoje):`,
    matchedDone: streak => `Ótimo trabalho hoje — sua sequência de ${streak} dias está garantida.`,
    matchedFrozen: 'Sua sequência está protegida hoje por uma ficha de congelamento.',
    matchedPendingStreak: (streak, tokensText) =>
      `Ainda está pendente hoje — concluir protege sua sequência de ${streak} dias${tokensText ? ` (você também tem ${tokensText})` : ''}.`,
    matchedPendingFresh: 'Pronto quando você quiser hoje — um check-in inicia uma nova sequência.',
    matchedTipReminder: 'Dica: defina um lembrete diário neste cartão para ancorar em um horário fixo.',
    matchedLatestLog: note => `Última nota: "${note}"`,
    emptyCategory: cat => `Você ainda não tem hábitos em ${cat}. Crie um ou troque a categoria usando o ícone de lápis.`,
    categoryHeader: (cat, done, total) => `Hábitos de ${cat} (${done}/${total} feitos hoje):`,
    allStreaksSafe: (completed, frozen, topName, topStreak) =>
      `Todas as sequências ativas estão seguras hoje (${completed} concluídos, ${frozen} protegidos). Maior sequência: ${topName} com ${topStreak} dias.`,
    atRiskTokenAvailable: tokensText => `${tokensText} disponíveis`,
    atRiskNoToken: '0 fichas restantes — conclua hoje',
    atRiskLine: (name, streak, note) => `• ${name}: sequência de ${streak} dias (${note})`,
    atRiskHeader: count => `${count} ${count === 1 ? 'sequência ainda pendente hoje:' : 'sequências ainda pendentes hoje:'}`,
    atRiskPrioritize: name => `Priorize ${name} primeiro, pois não há fichas de reserva.`,
    atRiskKnockOut: 'Conclua o principal agora ou toque em "Usar ficha" se o dia estiver corrido.',
    weakHeader: (rate, done, possible) => `Sua consistência semanal está em ${rate}% (${done}/${possible} check-ins). Menores pontuações:`,
    weakLine: (name, hits, target, streak) => `• ${name}: ${hits}/${target} dias na semana (sequência atual de ${streak}d)`,
    weakNextRemind: name => `Próximo passo: toque em "Lembrete" em ${name} para criar um aviso diário e registre obstáculos nas notas.`,
    weakNextShrink: name => `Próximo passo: reduza ${name} para uma versão de 2 minutos hoje para manter o ritmo.`,
    noRemindersSet: 'Nenhum lembrete diário definido ainda. Toque em "Lembrete" em qualquer cartão para escolher um horário.',
    remindersHeader: (withCount, total) => `Lembretes diários agendados (${withCount}/${total}):`,
    reminderLine: (name, time, doneToday) => `• ${name} às ${time} (${doneToday ? 'feito hoje' : 'pendente'})`,
    remindersMissing: names => `Pendentes sem horário hoje: ${names}.`,
    remindersAllSet: 'Todos os hábitos pendentes têm lembrete agendado.',
    weeklySnapshot: (rate, done, possible, doneToday, total, frozen) =>
      `Resumo semanal: ${rate}% (${done}/${possible} check-ins) · Hoje: ${doneToday}/${total} feitos${frozen ? `, ${frozen} protegidos` : ''}.`,
    weeklyBest: (name, streak, hits, target) => `• Maior sequência: ${name} (${streak} dias, ${hits}/${target} na semana)`,
    weeklyWorst: (name, hits, target) => `• Precisa de atenção: ${name} (${hits}/${target} na semana)`,
    weeklyByCategory: stats => `• Por categoria: ${stats}`,
    weeklyNextUp: names => `Próximos hoje: ${names}.`,
    weeklyCleanSweep: 'Dia fechado com sucesso — todos os hábitos concluídos ou protegidos!',
    defaultAllDone: (completed, frozen, rate, topName, topStreak) =>
      `Você concluiu tudo hoje (${completed} feitos, ${frozen} protegidos) e mantém ${rate}% na semana. Sua maior sequência ativa é ${topName} com ${topStreak} dias. Descanse ou anote o que funcionou hoje.`,
    defaultSnapshot: (done, total, rate) => `Resumo de hoje: ${done}/${total} concluídos (${rate}% na semana). Melhores próximos passos:`,
    defaultReasonStreak: streak => `protege ${streak}d`,
    defaultReasonWeek: (hits, target) => `${hits}/${target} na semana`,
    defaultPromptHint: 'Pergunte sobre qualquer hábito pelo nome, uma #tag, "Resumir minha semana" ou "Proteger sequências".',
    listJoiner: ' e ',
  },

  it: {
    noHabits:
      'Non hai ancora creato abitudini. Tocca "Aggiungi" in alto per iniziare con 1–2 piccoli rituali quotidiani (sotto i 10 minuti), impostare un promemoria e avviare la tua prima serie.',
    doneToday: 'Fatta oggi',
    frozenToday: 'Protetta oggi',
    pendingToday: 'In sospeso oggi',
    reminderNote: time => ` · avviso ${time}`,
    habitLine: ({ name, category, schedule, status, streak, hits, target, tokensText, reminderNote }) =>
      `${name} (${category} · ${schedule}): ${status}, serie ${streak}g, ${hits}/${target} questa settimana, ${tokensText}${reminderNote}`,
    tokenCount: n => `${n} ${n === 1 ? 'gettone congelamento' : 'gettoni congelamento'}`,
    tagSummary: (tag, done, total) => `Tag #${tag} (${done}/${total} fatte oggi):`,
    matchedDone: streak => `Ottimo lavoro oggi: la tua serie di ${streak} giorni è al sicuro.`,
    matchedFrozen: 'La tua serie è protetta oggi da un gettone congelamento.',
    matchedPendingStreak: (streak, tokensText) =>
      `È ancora da completare oggi: farla protegge la tua serie di ${streak} giorni${tokensText ? ` (hai anche ${tokensText})` : ''}.`,
    matchedPendingFresh: 'Pronta quando vuoi oggi: un check-in avvia una nuova serie.',
    matchedTipReminder: 'Consiglio: imposta un promemoria giornaliero su questa scheda per ancorarla a un orario fisso.',
    matchedLatestLog: note => `Ultima nota: "${note}"`,
    emptyCategory: cat => `Non hai ancora abitudini in ${cat}. Puoi aggiungerne una o cambiare categoria con il pulsante matita.`,
    categoryHeader: (cat, done, total) => `Abitudini ${cat} (${done}/${total} fatte oggi):`,
    allStreaksSafe: (completed, frozen, topName, topStreak) =>
      `Tutte le serie attive sono al sicuro oggi (${completed} completate, ${frozen} protette). Serie migliore: ${topName} a ${topStreak} giorni.`,
    atRiskTokenAvailable: tokensText => `${tokensText} disponibili`,
    atRiskNoToken: '0 gettoni rimasti — completala oggi',
    atRiskLine: (name, streak, note) => `• ${name}: serie di ${streak} giorni (${note})`,
    atRiskHeader: count => `${count} ${count === 1 ? 'serie ancora aperta oggi:' : 'serie ancora aperte oggi:'}`,
    atRiskPrioritize: name => `Dai priorità a ${name} perché non ha gettoni di riserva.`,
    atRiskKnockOut: 'Completa subito la prima o tocca "Usa gettone" se oggi sei di corsa.',
    weakHeader: (rate, done, possible) => `La costanza settimanale è al ${rate}% (${done}/${possible} check-in). Punteggi più bassi:`,
    weakLine: (name, hits, target, streak) => `• ${name}: ${hits}/${target} giorni questa settimana (serie attuale ${streak}g)`,
    weakNextRemind: name => `Prossimo passo: tocca "Avvisa" su ${name} per impostare un orario e annota gli ostacoli.`,
    weakNextShrink: name => `Prossimo passo: riduci ${name} a una versione da 2 minuti oggi per mantenere lo slancio.`,
    noRemindersSet: 'Nessun promemoria impostato. Tocca "Avvisa" su qualsiasi scheda per scegliere un orario.',
    remindersHeader: (withCount, total) => `Promemoria giornalieri programmati (${withCount}/${total}):`,
    reminderLine: (name, time, doneToday) => `• ${name} alle ${time} (${doneToday ? 'fatta oggi' : 'in sospeso'})`,
    remindersMissing: names => `In sospeso senza orario oggi: ${names}.`,
    remindersAllSet: 'Tutte le abitudini in sospeso hanno un promemoria.',
    weeklySnapshot: (rate, done, possible, doneToday, total, frozen) =>
      `Riepilogo settimana: ${rate}% (${done}/${possible} check-in) · Oggi: ${doneToday}/${total} fatte${frozen ? `, ${frozen} protette` : ''}.`,
    weeklyBest: (name, streak, hits, target) => `• Serie più forte: ${name} (${streak} giorni, ${hits}/${target} sett.)`,
    weeklyWorst: (name, hits, target) => `• Richiede attenzione: ${name} (${hits}/${target} sett.)`,
    weeklyByCategory: stats => `• Per categoria: ${stats}`,
    weeklyNextUp: names => `Prossime oggi: ${names}.`,
    weeklyCleanSweep: 'Giornata perfetta — ogni abitudine è completata o protetta!',
    defaultAllDone: (completed, frozen, rate, topName, topStreak) =>
      `Hai gestito ogni abitudine oggi (${completed} completate, ${frozen} protette) con il ${rate}% settimanale. Serie attiva più lunga: ${topName} (${topStreak} giorni). Riposati o lascia una nota.`,
    defaultSnapshot: (done, total, rate) => `Situazione di oggi: ${done}/${total} completate (${rate}% sett.). Migliori mosse:`,
    defaultReasonStreak: streak => `protegge ${streak}g`,
    defaultReasonWeek: (hits, target) => `${hits}/${target} sett.`,
    defaultPromptHint: 'Chiedimi di un’abitudine, un #tag, "Riepilogo settimana" o "Proteggi le serie".',
    listJoiner: ' e ',
  },

  ja: {
    noHabits:
      'まだ習慣が登録されていません。上の「習慣を追加」から10分以内でできる小さなルーティンを1〜2個作り、毎日のリマインダーを設定して最初の連続記録を始めましょう。',
    doneToday: '今日完了',
    frozenToday: '保護済み',
    pendingToday: '今日未完了',
    reminderNote: time => ` · 通知 ${time}`,
    habitLine: ({ name, category, schedule, status, streak, hits, target, tokensText, reminderNote }) =>
      `${name}（${category} · ${schedule}）：${status}、${streak}日連続、今週 ${hits}/${target}、${tokensText}${reminderNote}`,
    tokenCount: n => `フリーズトークン ${n}個`,
    tagSummary: (tag, done, total) => `タグ #${tag}（今日 ${done}/${total} 完了）：`,
    matchedDone: streak => `今日もしっかり完了できました。${streak}日連続の記録が確定しました。`,
    matchedFrozen: '今日はフリーズトークンで連続記録が保護されています。',
    matchedPendingStreak: (streak, tokensText) =>
      `今日はまだ未完了です。達成すると${streak}日連続を守れます${tokensText ? `（残り${tokensText}）` : ''}。`,
    matchedPendingFresh: 'いつでも始められます。1回のチェックインで新しい連続記録がスタートします。',
    matchedTipReminder: 'ヒント：このカードに毎日のリマインダーを設定すると決まった時間に続けやすくなります。',
    matchedLatestLog: note => `最新のメモ：「${note}」`,
    emptyCategory: cat => `「${cat}」カテゴリにはまだ習慣がありません。新規追加するか、鉛筆ボタンでカテゴリを変更できます。`,
    categoryHeader: (cat, done, total) => `${cat} の習慣（今日 ${done}/${total} 完了）：`,
    allStreaksSafe: (completed, frozen, topName, topStreak) =>
      `アクティブな連続記録はすべて安全です（完了 ${completed}件、保護 ${frozen}件）。最長記録：${topName}（${topStreak}日）。`,
    atRiskTokenAvailable: tokensText => `${tokensText}あり`,
    atRiskNoToken: 'トークン残り0 — 今日中に完了しましょう',
    atRiskLine: (name, streak, note) => `• ${name}：${streak}日連続（${note}）`,
    atRiskHeader: count => `今日まだ未完了の連続記録が ${count}件あります：`,
    atRiskPrioritize: name => `バックアップのトークンがない ${name} を最優先にしましょう。`,
    atRiskKnockOut: 'まず上の1つを片付けるか、忙しい日は「保護を使う」をタップしてください。',
    weakHeader: (rate, done, possible) => `今週の達成率は ${rate}%（${done}/${possible}回）です。やや伸び悩んでいる習慣：`,
    weakLine: (name, hits, target, streak) => `• ${name}：今週 ${hits}/${target}日（現在 ${streak}日連続）`,
    weakNextRemind: name => `次のステップ：${name} の「通知」から毎日のアラートを設定し、メモに課題を書き留めましょう。`,
    weakNextShrink: name => `次のステップ：今日だけ ${name} を「2分版」に縮小して勢いを保ちましょう。`,
    noRemindersSet: '毎日のリマインダーはまだありません。各カードの「通知」から時刻を設定できます。',
    remindersHeader: (withCount, total) => `設定済みの毎日リマインダー（${withCount}/${total}）：`,
    reminderLine: (name, time, doneToday) => `• ${name}（${time} · ${doneToday ? '今日完了' : '未完了'}）`,
    remindersMissing: names => `通知未設定の未完了習慣：${names}`,
    remindersAllSet: 'すべての未完了習慣にリマインダーが設定されています。',
    weeklySnapshot: (rate, done, possible, doneToday, total, frozen) =>
      `週間スナップショット：${rate}%（${done}/${possible}回）· 今日：${doneToday}/${total} 完了${frozen ? `、${frozen}件保護` : ''}`,
    weeklyBest: (name, streak, hits, target) => `• 最強ストリーク：${name}（${streak}日連続、今週 ${hits}/${target}）`,
    weeklyWorst: (name, hits, target) => `• 要フォロー：${name}（今週 ${hits}/${target}）`,
    weeklyByCategory: stats => `• カテゴリ別：${stats}`,
    weeklyNextUp: names => `今日の次の予定：${names}`,
    weeklyCleanSweep: '今日はすべて完了または保護済みです！',
    defaultAllDone: (completed, frozen, rate, topName, topStreak) =>
      `今日の習慣はすべて対応済みです（完了 ${completed}件、保護 ${frozen}件 · 週間 ${rate}%）。最長連続は ${topName} の ${topStreak}日です。ゆっくり休むか、うまくいった点をメモに残しましょう。`,
    defaultSnapshot: (done, total, rate) => `今日の状況：${done}/${total} 完了（週間 ${rate}%）。次のおすすめ：`,
    defaultReasonStreak: streak => `${streak}日連続を保護`,
    defaultReasonWeek: (hits, target) => `今週 ${hits}/${target}`,
    defaultPromptHint: '習慣名や #タグ、「今週を振り返る」「連続記録を守る」などで質問できます。',
    listJoiner: '、',
  },

  fr: {
    noHabits:
      'Vous n’avez pas encore créé d’habitude. Cliquez sur « Ajouter » ci-dessus pour démarrer avec 1 à 2 petits rituels (moins de 10 min), régler un rappel quotidien et lancer votre première série.',
    doneToday: 'Fait aujourd’hui',
    frozenToday: 'Gelé aujourd’hui',
    pendingToday: 'En attente',
    reminderNote: time => ` · rappel ${time}`,
    habitLine: ({ name, category, schedule, status, streak, hits, target, tokensText, reminderNote }) =>
      `${name} (${category} · ${schedule}) : ${status}, série ${streak}j, ${hits}/${target} cette semaine, ${tokensText}${reminderNote}`,
    tokenCount: n => `${n} ${n === 1 ? 'jeton gel' : 'jetons gel'}`,
    tagSummary: (tag, done, total) => `Tag #${tag} (${done}/${total} faites aujourd’hui) :`,
    matchedDone: streak => `Bravo pour aujourd’hui — votre série de ${streak} jours est sécurisée.`,
    matchedFrozen: 'Votre série est protégée aujourd’hui par un jeton de gel.',
    matchedPendingStreak: (streak, tokensText) =>
      `Toujours en attente aujourd’hui : la valider protège votre série de ${streak} jours${tokensText ? ` (vous avez aussi ${tokensText})` : ''}.`,
    matchedPendingFresh: 'Prête quand vous voulez aujourd’hui — une validation lance une nouvelle série.',
    matchedTipReminder: 'Astuce : réglez un rappel quotidien sur cette carte pour l’ancrer à heure fixe.',
    matchedLatestLog: note => `Dernière note : « ${note} »`,
    emptyCategory: cat => `Aucune habitude dans ${cat} pour l’instant. Ajoutez-en une ou changez sa catégorie via le bouton crayon.`,
    categoryHeader: (cat, done, total) => `Habitudes ${cat} (${done}/${total} faites aujourd’hui) :`,
    allStreaksSafe: (completed, frozen, topName, topStreak) =>
      `Toutes vos séries actives sont en sécurité aujourd’hui (${completed} validées, ${frozen} gelées). Meilleure série : ${topName} (${topStreak} jours).`,
    atRiskTokenAvailable: tokensText => `${tokensText} dispo`,
    atRiskNoToken: '0 jeton restant — à valider aujourd’hui',
    atRiskLine: (name, streak, note) => `• ${name} : série de ${streak} jours (${note})`,
    atRiskHeader: count => `${count} ${count === 1 ? 'série reste à valider aujourd’hui :' : 'séries restent à valider aujourd’hui :'}`,
    atRiskPrioritize: name => `Priorisez ${name} en premier car il n’y a aucun jeton de secours.`,
    atRiskKnockOut: 'Validez la première maintenant ou touchez « Utiliser jeton » si la journée est chargée.',
    weakHeader: (rate, done, possible) => `Votre régularité hebdo est à ${rate}% (${done}/${possible} validations). Habitudes les plus fragiles :`,
    weakLine: (name, hits, target, streak) => `• ${name} : ${hits}/${target} jours cette semaine (série actuelle ${streak}j)`,
    weakNextRemind: name => `Prochaine étape : cliquez sur « Rappel » sur ${name} pour fixer une heure et notez vos blocages.`,
    weakNextShrink: name => `Prochaine étape : réduisez ${name} à une version de 2 minutes aujourd’hui pour garder l’élan.`,
    noRemindersSet: 'Aucun rappel quotidien configuré. Cliquez sur « Rappel » sur une carte pour choisir une heure.',
    remindersHeader: (withCount, total) => `Rappels quotidiens programmés (${withCount}/${total}) :`,
    reminderLine: (name, time, doneToday) => `• ${name} à ${time} (${doneToday ? 'fait aujourd’hui' : 'en attente'})`,
    remindersMissing: names => `En attente sans rappel aujourd’hui : ${names}.`,
    remindersAllSet: 'Toutes les habitudes en attente ont un rappel programmé.',
    weeklySnapshot: (rate, done, possible, doneToday, total, frozen) =>
      `Bilan hebdo : ${rate}% (${done}/${possible} validations) · Aujourd’hui : ${doneToday}/${total} faites${frozen ? `, ${frozen} gelées` : ''}.`,
    weeklyBest: (name, streak, hits, target) => `• Meilleure série : ${name} (${streak} jours, ${hits}/${target} cette sem.)`,
    weeklyWorst: (name, hits, target) => `• À surveiller : ${name} (${hits}/${target} cette sem.)`,
    weeklyByCategory: stats => `• Par catégorie : ${stats}`,
    weeklyNextUp: names => `À faire ensuite aujourd’hui : ${names}.`,
    weeklyCleanSweep: 'Carton plein aujourd’hui — chaque habitude est validée ou protégée !',
    defaultAllDone: (completed, frozen, rate, topName, topStreak) =>
      `Vous avez tout géré aujourd’hui (${completed} validées, ${frozen} gelées) avec ${rate}% cette semaine. Plus longue série active : ${topName} (${topStreak} jours). Reposez-vous ou ajoutez une note de réflexion.`,
    defaultSnapshot: (done, total, rate) => `Aperçu du jour : ${done}/${total} validées (${rate}% cette sem.). Meilleures priorités :`,
    defaultReasonStreak: streak => `protège ${streak}j`,
    defaultReasonWeek: (hits, target) => `${hits}/${target} cette sem.`,
    defaultPromptHint: 'Posez une question sur une habitude, un #tag, « Bilan de ma semaine » ou « Protéger mes séries ».',
    listJoiner: ' et ',
  },
}

function describeHabitLine(h: Habit, lang: SupportedLanguage): string {
  const s = COACH_STRINGS[lang]
  const dict = TRANSLATIONS[lang]
  const status = h.completedToday ? s.doneToday : h.frozenToday ? s.frozenToday : s.pendingToday
  const reminder = formatLocalizedTime(h.reminderTime, lang)
  const reminderNote = reminder ? s.reminderNote(reminder) : ''
  const target = weeklyGoal(h)
  const schedule = target >= 7 ? dict.weeklyTargets.dailyShort : dict.weeklyTargets.perWeekShort(target)
  const categoryLabel = (dict.categories as Record<string, string>)[h.category] ?? h.category

  return s.habitLine({
    name: h.name,
    category: categoryLabel,
    schedule,
    status,
    streak: h.streak,
    hits: weeklyHits(h),
    target,
    tokensText: s.tokenCount(h.streakFreeze),
    reminderNote,
  })
}

export function generateHabitCoachReply(
  rawMessage: string,
  habits: Habit[],
  lang: SupportedLanguage = 'en'
): string {
  const s = COACH_STRINGS[lang]
  const dict = TRANSLATIONS[lang]
  const query = rawMessage.trim()
  const q = query.toLowerCase()

  if (habits.length === 0) {
    return s.noHabits
  }

  const total = habits.length
  const completedToday = habits.filter(h => h.completedToday)
  const frozenToday = habits.filter(h => !h.completedToday && h.frozenToday)
  const pendingToday = habits.filter(h => !h.completedToday && !h.frozenToday)

  const weeklyDoneCount = habits.reduce((sum, h) => sum + weeklyHits(h), 0)
  const weeklyPossible = habits.reduce((sum, h) => sum + weeklyGoal(h), 0)
  const weeklyRate = Math.min(100, pct(weeklyDoneCount, weeklyPossible))

  const sortedByStreakDesc = [...habits].sort((a, b) => b.streak - a.streak || weeklyHits(b) - weeklyHits(a))
  const sortedByWeeklyAsc = [...habits].sort(
    (a, b) => pct(weeklyHits(a), weeklyGoal(a)) - pct(weeklyHits(b), weeklyGoal(b)) || a.streak - b.streak
  )

  // 1. Explicit #tag mention first (e.g. "#morning")
  const allTags = Array.from(new Set(habits.flatMap(h => h.tags ?? [])))
  const explicitHashTag = allTags.find(tag => q.includes(`#${tag.toLowerCase()}`))
  if (explicitHashTag) {
    const tagged = habits.filter(h => (h.tags ?? []).some(t => t.toLowerCase() === explicitHashTag.toLowerCase()))
    const doneCount = tagged.filter(h => h.completedToday).length
    return [
      s.tagSummary(explicitHashTag, doneCount, tagged.length),
      ...tagged.map(h => `• ${describeHabitLine(h, lang)}`),
    ].join('\n')
  }

  // 2. Specific habit by name
  const matchedHabit = habits.find(h => {
    const nameLower = h.name.toLowerCase()
    if (q.includes(nameLower)) return true
    const words = nameLower.split(/[\s/]+/).filter(w => w.length >= 4)
    return words.some(w => new RegExp(`\\b${w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(q))
  })

  if (matchedHabit) {
    const hits = weeklyHits(matchedHabit)
    const reminder = formatLocalizedTime(matchedHabit.reminderTime, lang)
    const latestNote = matchedHabit.notes[matchedHabit.notes.length - 1]
    const parts: string[] = [
      describeHabitLine(matchedHabit, lang),
      matchedHabit.completedToday
        ? s.matchedDone(matchedHabit.streak)
        : matchedHabit.frozenToday
          ? s.matchedFrozen
          : matchedHabit.streak > 0
            ? s.matchedPendingStreak(
                matchedHabit.streak,
                matchedHabit.streakFreeze > 0 ? s.tokenCount(matchedHabit.streakFreeze) : null
              )
            : s.matchedPendingFresh,
    ]
    if (hits <= 3 && !reminder) {
      parts.push(s.matchedTipReminder)
    } else if (latestNote) {
      parts.push(s.matchedLatestLog(latestNote))
    }
    return parts.join('\n\n')
  }

  // 3. Tag word without '#'
  const matchedTag = allTags.find(tag => {
    const t = tag.toLowerCase()
    return new RegExp(`\\b${t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(q)
  })
  if (matchedTag) {
    const tagged = habits.filter(h => (h.tags ?? []).some(t => t.toLowerCase() === matchedTag.toLowerCase()))
    const doneCount = tagged.filter(h => h.completedToday).length
    return [
      s.tagSummary(matchedTag, doneCount, tagged.length),
      ...tagged.map(h => `• ${describeHabitLine(h, lang)}`),
    ].join('\n')
  }

  // 4. Category mention (canonical English OR localized name)
  const matchedCategory = HABIT_CATEGORIES.find(cat => {
    const localized = ((dict.categories as Record<string, string>)[cat] ?? cat).toLowerCase()
    return q.includes(cat.toLowerCase()) || q.includes(localized)
  })
  if (matchedCategory) {
    const catDisplay = (dict.categories as Record<string, string>)[matchedCategory] ?? matchedCategory
    const inCat = habits.filter(h => h.category === matchedCategory)
    if (inCat.length === 0) {
      return s.emptyCategory(catDisplay)
    }
    const doneCount = inCat.filter(h => h.completedToday).length
    return [
      s.categoryHeader(catDisplay, doneCount, inCat.length),
      ...inCat.map(h => `• ${describeHabitLine(h, lang)}`),
    ].join('\n')
  }

  // 5. Protect streaks / freeze tokens
  if (
    /streak|protect|freeze|token|save|risk|racha|proteg|congel|ficha|sequ[eê]ncia|serie|getton|連続|保護|フリーズ|トークン|s[eé]rie|jeton|gel/.test(
      q
    )
  ) {
    const atRisk = pendingToday
      .filter(h => h.streak > 0)
      .sort((a, b) => b.streak - a.streak)
    const noTokenAtRisk = atRisk.filter(h => h.streakFreeze === 0)

    if (atRisk.length === 0) {
      return s.allStreaksSafe(
        completedToday.length,
        frozenToday.length,
        sortedByStreakDesc[0].name,
        sortedByStreakDesc[0].streak
      )
    }

    const lines = atRisk.slice(0, 4).map(h => {
      const tokenNote =
        h.streakFreeze > 0 ? s.atRiskTokenAvailable(s.tokenCount(h.streakFreeze)) : s.atRiskNoToken
      return s.atRiskLine(h.name, h.streak, tokenNote)
    })

    return [
      s.atRiskHeader(atRisk.length),
      ...lines,
      noTokenAtRisk.length > 0 ? s.atRiskPrioritize(noTokenAtRisk[0].name) : s.atRiskKnockOut,
    ].join('\n')
  }

  // 6. Where am I slipping? / Weakest habits
  if (
    /slip|struggl|miss|weak|low|hard|drop|consistent|improve|falla|cuesta|baja|d[eé]bil|constancia|falh|dific|frac|melhor|calando|debol|costanza|つまず|弱い|苦手|継続|faibl|manqu|baisse|r[eé]gularit/.test(
      q
    )
  ) {
    const weakest = sortedByWeeklyAsc.slice(0, 3)
    const unscheduledWeak = weakest.filter(h => !normalizeReminderTime(h.reminderTime))
    return [
      s.weakHeader(weeklyRate, weeklyDoneCount, weeklyPossible),
      ...weakest.map(h => s.weakLine(h.name, weeklyHits(h), weeklyGoal(h), h.streak)),
      unscheduledWeak.length > 0
        ? s.weakNextRemind(unscheduledWeak[0].name)
        : s.weakNextShrink(weakest[0].name),
    ].join('\n')
  }

  // 7. Reminders / Schedule
  if (/remind|alert|notif|time|schedul|recordat|aviso|hora|lembret|hor[aá]rio|promemoria|orario|リマインダー|通知|時刻|rappel|heure/.test(q)) {
    const withReminders = habits.filter(h => Boolean(normalizeReminderTime(h.reminderTime)))
    const withoutReminders = pendingToday.filter(h => !normalizeReminderTime(h.reminderTime))
    if (withReminders.length === 0) {
      return s.noRemindersSet
    }
    return [
      s.remindersHeader(withReminders.length, total),
      ...withReminders.map(h => s.reminderLine(h.name, formatLocalizedTime(h.reminderTime, lang), h.completedToday)),
      withoutReminders.length > 0
        ? s.remindersMissing(withoutReminders.map(h => h.name).join(', '))
        : s.remindersAllSet,
    ].join('\n')
  }

  // 8. Weekly Review / Progress
  if (
    /week|review|report|progress|summary|how am i|doing|stats|seman|resum|progres|estad|avan[cç]|settiman|riepilog|今週|振り返|進捗|まとめ|bilan|semaine|progr[eè]s/.test(
      q
    )
  ) {
    const best = sortedByStreakDesc[0]
    const worst = sortedByWeeklyAsc[0]
    const categoryStats = HABIT_CATEGORIES.map(cat => {
      const list = habits.filter(h => h.category === cat)
      if (list.length === 0) return null
      const hits = list.reduce((sSum, h) => sSum + weeklyHits(h), 0)
      const possible = list.reduce((sSum, h) => sSum + weeklyGoal(h), 0)
      const catLabel = (dict.categories as Record<string, string>)[cat] ?? cat
      return `${catLabel}: ${Math.min(100, pct(hits, possible))}%`
    }).filter(Boolean)

    return [
      s.weeklySnapshot(weeklyRate, weeklyDoneCount, weeklyPossible, completedToday.length, total, frozenToday.length),
      s.weeklyBest(best.name, best.streak, weeklyHits(best), weeklyGoal(best)),
      s.weeklyWorst(worst.name, weeklyHits(worst), weeklyGoal(worst)),
      categoryStats.length > 0 ? s.weeklyByCategory(categoryStats.join(' · ')) : '',
      pendingToday.length > 0
        ? s.weeklyNextUp(pendingToday.slice(0, 2).map(h => h.name).join(s.listJoiner))
        : s.weeklyCleanSweep,
    ]
      .filter(Boolean)
      .join('\n')
  }

  // 9. What to focus on today / default personalized coaching
  if (pendingToday.length === 0) {
    return s.defaultAllDone(
      completedToday.length,
      frozenToday.length,
      weeklyRate,
      sortedByStreakDesc[0].name,
      sortedByStreakDesc[0].streak
    )
  }

  const priorityList = [...pendingToday].sort(
    (a, b) => b.streak - a.streak || weeklyHits(a) - weeklyHits(b)
  )

  return [
    s.defaultSnapshot(completedToday.length, total, weeklyRate),
    ...priorityList.slice(0, 3).map((h, i) => {
      const reason = h.streak > 0 ? s.defaultReasonStreak(h.streak) : s.defaultReasonWeek(weeklyHits(h), weeklyGoal(h))
      return `${i + 1}. ${h.name} (${reason})`
    }),
    s.defaultPromptHint,
  ].join('\n')
}
