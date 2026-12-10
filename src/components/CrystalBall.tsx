import { memo, useState, useRef, useEffect } from 'react'
import { generateHabitCoachReply } from '../lib/habitCoach'
import type { Habit } from '../lib/habits'
import { useAuth } from '../contexts/AuthContext'
import { useLanguage } from '../contexts/LanguageContext'
import { TRANSLATIONS } from '../i18n/translations'
import { Send, X, Sparkles, RotateCcw } from 'lucide-react'
import Strands from './Strands.jsx'
import { SoapBubbleButton, SoapBubbleIconButton } from './soap-bubble'

interface ChatMessage {
  role: 'user' | 'ai'
  text: string
  isError?: boolean
}

const KNOWN_WELCOMES = new Set(Object.values(TRANSLATIONS).map(entry => entry.coach.welcome))

function loadChatHistory(storageKey: string, welcomeText: string): ChatMessage[] {
  try {
    const raw = localStorage.getItem(storageKey)
    if (raw) {
      const parsed = JSON.parse(raw) as unknown
      if (Array.isArray(parsed) && parsed.length > 0) {
        const clean = parsed
          .filter((m): m is ChatMessage => Boolean(m && typeof m === 'object' && typeof m.text === 'string'))
          .map(m => ({
            role: (m.role === 'user' ? 'user' : 'ai') as 'user' | 'ai',
            text: m.text,
          }))
          .slice(-30)
        if (clean.length > 0) {
          if (clean.length === 1 && clean[0].role === 'ai' && KNOWN_WELCOMES.has(clean[0].text)) {
            return [{ role: 'ai', text: welcomeText }]
          }
          return clean
        }
      }
    }
  } catch {
    // ignore corrupted chat history
  }
  return [{ role: 'ai', text: welcomeText }]
}

export const CrystalBall = memo(function CrystalBall({
  open,
  onClose,
  onOpen,
  habits,
}: {
  open: boolean
  onClose: () => void
  onOpen?: () => void
  habits: Habit[]
}) {
  const { user } = useAuth()
  const { lang, t } = useLanguage()
  const storageKey = `maloxie-chat-${user?.uid || 'guest'}`
  const [messages, setMessages] = useState<ChatMessage[]>(() => loadChatHistory(storageKey, t.coach.welcome))
  const [input, setInput] = useState('')
  const [listening, setListening] = useState(false)
  const endRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setMessages(loadChatHistory(storageKey, t.coach.welcome))
  }, [storageKey, t.coach.welcome])

  useEffect(() => {
    try {
      const toStore = messages.filter(m => !m.isError).slice(-30)
      localStorage.setItem(storageKey, JSON.stringify(toStore))
    } catch {
      // ignore storage failures
    }
  }, [messages, storageKey])

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, listening])

  const sendMessage = async (rawText: string) => {
    const userMsg = rawText.trim()
    if (!userMsg || listening) return

    setInput('')
    setMessages(m => [...m, { role: 'user', text: userMsg }])
    setListening(true)

    await new Promise(resolve => setTimeout(resolve, 220))
    const replyText = generateHabitCoachReply(userMsg, habits, lang)
    setMessages(m => [...m, { role: 'ai', text: replyText }])
    setListening(false)
  }

  const clearChat = () => {
    setMessages([{ role: 'ai', text: t.coach.welcome }])
    try {
      localStorage.removeItem(storageKey)
    } catch {
      // ignore
    }
  }

  return (
    <div className="crystal-wrap">
      {/* Strands AI orb */}
      <div
        className="orb-shell"
        onClick={() => (open ? onClose() : onOpen?.())}
        role="button"
        tabIndex={0}
        onKeyDown={e => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            open ? onClose() : onOpen?.()
          }
        }}
        aria-label={open ? t.coach.closeAria : t.coach.openAria}
      >
        <div style={{ width: 220, height: 220, position: 'relative' }}>
          <Strands
            listening={listening}
            level={undefined}
            glass
            energy={0.65}
            colors={['#d95b56', '#ba5046', '#ffa24c', '#ffe0b3', '#93f1ff', '#3569fa', '#193d9b']}
            interactive
            clickPulse
            intro
            maxDevicePixelRatio={1.5}
            style={undefined}
          />
        </div>
        <div className="orb-label">
          <Sparkles size={14} />
          {t.coach.orbLabel}
        </div>
      </div>

      {/* Chat panel */}
      <div className={`chat-panel glass ${open ? 'open' : ''}`}>
        <div className="chat-head">
          <span>{t.coach.panelTitle}</span>
          <div className="chat-head-actions">
            <SoapBubbleIconButton
              className="sb-icon-sm"
              radius={8}
              tint="rgba(255, 255, 255, 0.05)"
              oilOpacity={0.4}
              onClick={clearChat}
              aria-label={t.coach.resetAria}
              title={t.coach.resetAria}
            >
              <RotateCcw size={14} />
            </SoapBubbleIconButton>
            <SoapBubbleIconButton
              className="sb-icon-sm"
              radius={8}
              tint="rgba(255, 255, 255, 0.05)"
              oilOpacity={0.4}
              onClick={onClose}
              aria-label={t.coach.closeAria}
            >
              <X size={16} />
            </SoapBubbleIconButton>
          </div>
        </div>
        <div className="chat-body">
          {messages.map((m, i) => (
            <div key={i} className={`bubble ${m.role} ${m.isError ? 'error' : ''}`}>
              {m.text}
            </div>
          ))}
          {listening && (
            <div className="bubble ai typing">
              <span /><span /><span />
            </div>
          )}
          <div ref={endRef} />
        </div>
        <div className="chat-quick-prompts">
          {t.coach.quickPrompts.map(prompt => (
            <SoapBubbleButton
              key={prompt}
              className="sb-btn-xs"
              radius={9}
              tint="rgba(167, 139, 250, 0.16)"
              style={{ color: 'var(--accent-2)' }}
              disabled={listening}
              onClick={() => void sendMessage(prompt)}
            >
              {prompt}
            </SoapBubbleButton>
          ))}
        </div>
        <div className="chat-input">
          <input
            value={input}
            maxLength={1000}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && void sendMessage(input)}
            placeholder={t.coach.placeholder}
          />
          <SoapBubbleIconButton
            radius={12}
            tint="rgba(167, 139, 250, 0.34)"
            soapColor="#c4b5fd"
            style={{ width: 42, height: 42, minHeight: 42, flexShrink: 0 }}
            onClick={() => void sendMessage(input)}
            disabled={!input.trim() || listening}
            aria-label={t.coach.sendAria}
          >
            <Send size={16} />
          </SoapBubbleIconButton>
        </div>
      </div>

      {!open && (
        <p className="orb-hint">{t.coach.hint}</p>
      )}

      <style>{`
        .crystal-wrap {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 1.5rem;
          position: relative;
        }
        .orb-shell {
          position: relative;
          display: flex;
          flex-direction: column;
          align-items: center;
          cursor: pointer;
          outline: none;
        }
        .orb-label {
          margin-top: -10px;
          display: flex;
          align-items: center;
          gap: 0.35rem;
          font-size: 0.8rem;
          color: var(--muted);
        }
        .orb-hint {
          font-size: 0.85rem;
          color: var(--muted);
          margin-top: 0.25rem;
        }

        .chat-panel {
          width: 100%;
          max-width: 500px;
          height: 0;
          overflow: hidden;
          opacity: 0;
          transition: height 0.4s cubic-bezier(0.22,1,0.36,1), opacity 0.3s;
          display: flex;
          flex-direction: column;
        }
        .chat-panel.open {
          height: 450px;
          opacity: 1;
          margin-top: 0.5rem;
        }
        .chat-head {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 0.9rem 1.1rem;
          border-bottom: 1px solid var(--border);
          font-weight: 600;
        }
        .chat-head-actions {
          display: flex;
          align-items: center;
          gap: 0.4rem;
        }
        .chat-body {
          flex: 1;
          overflow-y: auto;
          padding: 1rem;
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }
        .bubble {
          max-width: 85%;
          padding: 0.7rem 1rem;
          border-radius: 16px;
          font-size: 0.9rem;
          line-height: 1.48;
          white-space: pre-wrap;
        }
        .bubble.user {
          align-self: flex-end;
          background: rgba(167, 139, 250, 0.22);
          border: 1px solid rgba(167, 139, 250, 0.35);
        }
        .bubble.ai {
          align-self: flex-start;
          background: rgba(255, 255, 255, 0.06);
          border: 1px solid var(--border);
        }
        .bubble.ai.error {
          background: rgba(248, 113, 113, 0.14);
          border-color: rgba(248, 113, 113, 0.35);
          color: #fecaca;
        }
        .bubble.typing {
          display: flex;
          gap: 4px;
          padding: 0.85rem 1rem;
        }
        .bubble.typing span {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: var(--accent);
          animation: bounce 1s infinite ease-in-out;
        }
        .bubble.typing span:nth-child(2) { animation-delay: 0.15s; }
        .bubble.typing span:nth-child(3) { animation-delay: 0.3s; }
        @keyframes bounce {
          0%, 80%, 100% { transform: translateY(0); opacity: 0.4; }
          40% { transform: translateY(-5px); opacity: 1; }
        }
        .chat-quick-prompts {
          display: flex;
          gap: 0.45rem;
          padding: 0.5rem 1rem 0.35rem;
          flex-wrap: wrap;
        }
        .chat-input {
          display: flex;
          align-items: center;
          gap: 0.55rem;
          padding: 0.65rem 1rem 1rem;
          border-top: 1px solid var(--border);
        }
        .chat-input input {
          flex: 1;
          background: rgba(0, 0, 0, 0.35);
          border: 1px solid var(--border);
          border-radius: 12px;
          padding: 0.65rem 1rem;
          color: var(--text);
          font-size: 0.9rem;
          outline: none;
        }
        .chat-input input::placeholder {
          color: var(--muted);
          opacity: 0.75;
        }
        .chat-input input:focus {
          border-color: rgba(167, 139, 250, 0.5);
        }
      `}</style>
    </div>
  )
})
