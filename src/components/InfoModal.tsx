import { useEffect, useState } from 'react'
import { Check, Copy, Info, Mail, X } from 'lucide-react'
import { SoapBubbleButton, SoapBubbleIconButton } from './soap-bubble'

const SUPPORT_EMAIL = 'maloxieforge@gmail.com'

export function InfoModal({
  open,
  onClose,
}: {
  open: boolean
  onClose: () => void
}) {
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!open) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [open, onClose])

  if (!open) return null

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(SUPPORT_EMAIL)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
    }
  }

  return (
    <div className="info-modal-backdrop" onClick={onClose}>
      <div
        className="info-modal glass"
        role="dialog"
        aria-modal="true"
        aria-labelledby="info-modal-title"
        onClick={e => e.stopPropagation()}
      >
        <div className="info-modal-head">
          <div className="info-modal-title-row">
            <span className="info-modal-icon" aria-hidden="true">
              <Info size={18} />
            </span>
            <div>
              <h3 id="info-modal-title">About Maloxie & Support</h3>
              <p>Quick guide and how to reach the creator</p>
            </div>
          </div>
          <SoapBubbleIconButton
            className="sb-icon-sm"
            radius={9}
            tint="rgba(255, 255, 255, 0.06)"
            oilOpacity={0.45}
            onClick={onClose}
            aria-label="Close information dialog"
          >
            <X size={16} />
          </SoapBubbleIconButton>
        </div>

        <div className="info-modal-body">
          <div className="info-section-block">
            <h4>How it works</h4>
            <ul className="info-tips-list">
              <li>Create daily or weekly goals (1–7 days/week) and tap any habit card to check in.</li>
              <li>Use Freeze Tokens on rest days so your streak stays protected without breaking momentum.</li>
              <li>Start a Focus Timer or set daily reminder times for browser and background alerts.</li>
              <li>Install on your phone: tap <strong>Install</strong> in the header, or open Chrome <strong>⋮ → Add to Home screen</strong> (Android) / Safari <strong>Share → Add to Home Screen</strong> (iPhone/iPad).</li>
            </ul>
          </div>

          <div className="info-contact-card">
            <div className="info-contact-copy">
              <h4>Report an issue or send feedback</h4>
              <p>
                Running into a sign-in loop, sync bug, or anything unexpected? Email{' '}
                <strong>{SUPPORT_EMAIL}</strong> directly and we’ll help get it sorted.
              </p>
            </div>

            <div className="info-contact-actions">
              <a
                href={`mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent('Maloxie Habit Tracker — Issue / Feedback')}`}
                className="info-email-btn"
              >
                <Mail size={15} aria-hidden="true" />
                <span>Email {SUPPORT_EMAIL}</span>
              </a>

              <SoapBubbleButton
                className="sb-btn-sm"
                radius={10}
                tint={copied ? 'rgba(52, 211, 153, 0.28)' : 'rgba(255, 255, 255, 0.07)'}
                soapColor={copied ? '#6ee7b7' : '#c4b5fd'}
                style={{ color: copied ? '#a7f3d0' : 'var(--text)' }}
                onClick={() => void handleCopyEmail()}
              >
                {copied ? <Check size={14} /> : <Copy size={14} />}
                <span>{copied ? 'Copied email' : 'Copy address'}</span>
              </SoapBubbleButton>
            </div>
          </div>
        </div>

        <div className="info-modal-footer">
          <SoapBubbleButton
            className="sb-btn-sm"
            radius={10}
            tint="rgba(167, 139, 250, 0.28)"
            onClick={onClose}
          >
            Got it
          </SoapBubbleButton>
        </div>

        <style>{`
          .info-modal-backdrop {
            position: fixed;
            inset: 0;
            z-index: 120;
            background: rgba(4, 2, 12, 0.72);
            backdrop-filter: blur(8px);
            -webkit-backdrop-filter: blur(8px);
            display: grid;
            place-items: center;
            padding: 1.25rem;
          }
          .info-modal {
            width: min(100%, 490px);
            border-radius: 22px;
            background: rgba(16, 12, 28, 0.96);
            border: 1px solid rgba(255, 255, 255, 0.14);
            box-shadow: 0 24px 64px rgba(0, 0, 0, 0.65);
            padding: 1.35rem;
            display: flex;
            flex-direction: column;
            gap: 1.15rem;
          }
          .info-modal-head {
            display: flex;
            align-items: flex-start;
            justify-content: space-between;
            gap: 0.75rem;
          }
          .info-modal-title-row {
            display: flex;
            align-items: center;
            gap: 0.75rem;
          }
          .info-modal-icon {
            width: 38px;
            height: 38px;
            border-radius: 12px;
            display: grid;
            place-items: center;
            background: rgba(167, 139, 250, 0.18);
            border: 1px solid rgba(167, 139, 250, 0.35);
            color: var(--accent-2);
            flex-shrink: 0;
          }
          .info-modal-head h3 {
            font-size: 1.1rem;
            font-weight: 600;
            color: var(--text);
          }
          .info-modal-head p {
            font-size: 0.8rem;
            color: var(--muted);
            margin-top: 0.1rem;
          }
          .info-modal-body {
            display: flex;
            flex-direction: column;
            gap: 1rem;
          }
          .info-section-block h4,
          .info-contact-copy h4 {
            font-size: 0.86rem;
            font-weight: 600;
            color: var(--text);
            margin-bottom: 0.45rem;
          }
          .info-tips-list {
            padding-left: 1.1rem;
            display: flex;
            flex-direction: column;
            gap: 0.35rem;
            color: var(--muted);
            font-size: 0.84rem;
            line-height: 1.48;
          }
          .info-contact-card {
            padding: 1rem;
            border-radius: 14px;
            background: rgba(167, 139, 250, 0.08);
            border: 1px solid rgba(167, 139, 250, 0.25);
            display: flex;
            flex-direction: column;
            gap: 0.85rem;
          }
          .info-contact-copy p {
            font-size: 0.84rem;
            line-height: 1.5;
            color: var(--muted);
          }
          .info-contact-copy strong {
            color: #f3e8ff;
            font-weight: 600;
          }
          .info-contact-actions {
            display: flex;
            align-items: center;
            gap: 0.6rem;
            flex-wrap: wrap;
          }
          .info-email-btn {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            gap: 0.45rem;
            min-height: 40px;
            padding: 0.5rem 0.95rem;
            border-radius: 10px;
            background: rgba(167, 139, 250, 0.28);
            border: 1px solid rgba(167, 139, 250, 0.5);
            color: #f8f5ff;
            font-size: 0.82rem;
            font-weight: 600;
            text-decoration: none;
            white-space: nowrap;
            transition: background 0.18s;
          }
          .info-email-btn:hover {
            background: rgba(167, 139, 250, 0.42);
          }
          .info-modal-footer {
            display: flex;
            justify-content: flex-end;
          }
        `}</style>
      </div>
    </div>
  )
}
