import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Check, ChevronDown, Globe } from 'lucide-react'
import { useLanguage } from '../contexts/LanguageContext'
import { LANGUAGE_OPTIONS } from '../i18n/translations'
import { SoapBubbleButton } from './soap-bubble'

interface DropdownPos {
  top: number
  right: number
}

export function LanguageSwitcher() {
  const { lang, languageOption, setLang, t } = useLanguage()
  const [open, setOpen] = useState(false)
  const [pos, setPos] = useState<DropdownPos>({ top: 64, right: 16 })
  const wrapRef = useRef<HTMLDivElement>(null)
  const dropdownRef = useRef<HTMLDivElement>(null)

  const updatePosition = useCallback(() => {
    const rect = wrapRef.current?.getBoundingClientRect()
    if (!rect) return
    const menuWidth = 196
    const maxRight = Math.max(12, window.innerWidth - menuWidth - 12)
    const computedRight = Math.min(maxRight, Math.max(12, window.innerWidth - rect.right))
    setPos({
      top: Math.round(rect.bottom + 8),
      right: Math.round(computedRight),
    })
  }, [])

  useEffect(() => {
    if (!open) return
    updatePosition()

    const handleOutside = (e: MouseEvent) => {
      const target = e.target as Node
      if (
        wrapRef.current?.contains(target) ||
        dropdownRef.current?.contains(target)
      ) {
        return
      }
      setOpen(false)
    }
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    const handleReposition = () => updatePosition()

    document.addEventListener('mousedown', handleOutside)
    document.addEventListener('keydown', handleKey)
    window.addEventListener('resize', handleReposition)
    window.addEventListener('scroll', handleReposition, true)
    return () => {
      document.removeEventListener('mousedown', handleOutside)
      document.removeEventListener('keydown', handleKey)
      window.removeEventListener('resize', handleReposition)
      window.removeEventListener('scroll', handleReposition, true)
    }
  }, [open, updatePosition])

  return (
    <div className="lang-switcher-wrap" ref={wrapRef}>
      <SoapBubbleButton
        className="sb-btn-sm lang-switcher-trigger"
        radius={11}
        tint="rgba(255, 255, 255, 0.08)"
        oilOpacity={0.55}
        style={{ color: 'var(--text)' }}
        onClick={() => setOpen(v => !v)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={t.langSwitcher.ariaLabel}
        title={`${t.langSwitcher.menuTitle}: ${languageOption.nativeName}`}
      >
        <Globe size={15} />
        <span className="lang-code">{languageOption.shortCode}</span>
        <ChevronDown size={13} className={`lang-chevron ${open ? 'open' : ''}`} />
      </SoapBubbleButton>

      {open &&
        createPortal(
          <div
            ref={dropdownRef}
            className="lang-dropdown"
            role="menu"
            aria-label={t.langSwitcher.menuTitle}
            style={{ top: pos.top, right: pos.right }}
          >
            <div className="lang-dropdown-head">{t.langSwitcher.menuTitle}</div>
            <div className="lang-dropdown-list">
              {LANGUAGE_OPTIONS.map(opt => {
                const selected = opt.code === lang
                return (
                  <button
                    key={opt.code}
                    type="button"
                    role="menuitemradio"
                    aria-checked={selected}
                    className={`lang-option ${selected ? 'selected' : ''}`}
                    onClick={() => {
                      setLang(opt.code)
                      setOpen(false)
                    }}
                  >
                    <span className="lang-option-code">{opt.shortCode}</span>
                    <span className="lang-option-native">{opt.nativeName}</span>
                    <span className="lang-option-check">
                      {selected && <Check size={14} />}
                    </span>
                  </button>
                )
              })}
            </div>
            <style>{`
              .lang-dropdown {
                position: fixed;
                width: 196px;
                padding: 0.55rem;
                border-radius: 14px;
                background: rgba(14, 10, 26, 0.97);
                border: 1px solid rgba(255, 255, 255, 0.14);
                backdrop-filter: blur(18px);
                -webkit-backdrop-filter: blur(18px);
                box-shadow: 0 18px 48px rgba(0, 0, 0, 0.65);
                z-index: 1200;
                display: flex;
                flex-direction: column;
                gap: 0.35rem;
                color: var(--text);
              }
              .lang-dropdown-head {
                padding: 0.25rem 0.5rem 0.35rem;
                font-size: 0.72rem;
                font-weight: 600;
                letter-spacing: 0.04em;
                text-transform: uppercase;
                color: var(--muted);
                border-bottom: 1px solid rgba(255, 255, 255, 0.08);
              }
              .lang-dropdown-list {
                display: flex;
                flex-direction: column;
                gap: 0.2rem;
              }
              .lang-option {
                width: 100%;
                display: flex;
                align-items: center;
                gap: 0.55rem;
                padding: 0.48rem 0.55rem;
                border-radius: 9px;
                font-size: 0.84rem;
                color: var(--muted);
                text-align: left;
                transition: background 0.15s, color 0.15s;
              }
              .lang-option:hover {
                background: rgba(167, 139, 250, 0.14);
                color: var(--text);
              }
              .lang-option.selected {
                background: rgba(167, 139, 250, 0.22);
                color: var(--text);
                font-weight: 600;
              }
              .lang-option-code {
                width: 24px;
                font-size: 0.7rem;
                font-weight: 700;
                letter-spacing: 0.04em;
                color: var(--accent-2);
                flex-shrink: 0;
              }
              .lang-option-native {
                flex: 1;
                min-width: 0;
                overflow: hidden;
                text-overflow: ellipsis;
                white-space: nowrap;
              }
              .lang-option-check {
                width: 16px;
                display: grid;
                place-items: center;
                color: var(--accent-2);
                flex-shrink: 0;
              }
            `}</style>
          </div>,
          document.body
        )}

      <style>{`
        .lang-switcher-wrap {
          position: relative;
          flex-shrink: 0;
        }
        .lang-code {
          font-size: 0.78rem;
          font-weight: 600;
          letter-spacing: 0.04em;
        }
        .lang-chevron {
          opacity: 0.65;
          transition: transform 0.18s;
        }
        .lang-chevron.open {
          transform: rotate(180deg);
        }
        @media (max-width: 640px) {
          .lang-chevron {
            display: none;
          }
          .soap-bubble-button.sb-btn-sm.lang-switcher-trigger {
            padding: 0 0.58em;
          }
        }
      `}</style>
    </div>
  )
}
