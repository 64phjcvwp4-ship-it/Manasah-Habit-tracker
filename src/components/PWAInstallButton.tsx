import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { Download, Share, X } from 'lucide-react'
import { usePWAInstall } from '../hooks/usePWAInstall'
import { SoapBubbleButton } from './soap-bubble'

export function PWAInstallButton() {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall()
  const [showIOSGuide, setShowIOSGuide] = useState(false)

  useEffect(() => {
    if (!showIOSGuide) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowIOSGuide(false)
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [showIOSGuide])

  if (isInstalled) return null

  if (isInstallable) {
    return (
      <SoapBubbleButton
        className="sb-btn-sm pwa-install-btn"
        radius={11}
        tint="rgba(167, 139, 250, 0.24)"
        onClick={() => void install()}
        aria-label="Install Maloxie app"
        title="Install Maloxie for offline access"
      >
        <Download size={14} />
        <span className="pwa-install-label">Install</span>
      </SoapBubbleButton>
    )
  }

  if (isIOS) {
    return (
      <>
        <SoapBubbleButton
          className="sb-btn-sm pwa-install-btn"
          radius={11}
          tint="rgba(167, 139, 250, 0.2)"
          onClick={() => setShowIOSGuide(true)}
          aria-label="Install Maloxie on iPhone or iPad"
        >
          <Download size={14} />
          <span className="pwa-install-label">Install</span>
        </SoapBubbleButton>

        {showIOSGuide &&
          typeof document !== 'undefined' &&
          createPortal(
            <div
              className="ios-pwa-backdrop"
              onClick={() => setShowIOSGuide(false)}
              role="dialog"
              aria-modal="true"
              aria-labelledby="ios-install-title"
            >
              <div className="ios-pwa-modal glass" onClick={e => e.stopPropagation()}>
                <div className="ios-pwa-head">
                  <h3 id="ios-install-title">Install on iPhone / iPad</h3>
                  <button
                    type="button"
                    onClick={() => setShowIOSGuide(false)}
                    aria-label="Close installation guide"
                  >
                    <X size={16} />
                  </button>
                </div>
                <p className="ios-pwa-step">
                  1. Tap the <Share size={14} style={{ display: 'inline', verticalAlign: '-2px' }} />{' '}
                  <strong>Share</strong> button in Safari.
                </p>
                <p className="ios-pwa-step">
                  2. Scroll down and tap <strong>Add to Home Screen</strong> for offline access and full-screen mode.
                </p>
                <SoapBubbleButton
                  className="sb-btn-sm sb-btn-block"
                  radius={10}
                  tint="rgba(167, 139, 250, 0.28)"
                  onClick={() => setShowIOSGuide(false)}
                >
                  Got it
                </SoapBubbleButton>
              </div>
              <style>{`
                .ios-pwa-backdrop {
                  position: fixed;
                  inset: 0;
                  z-index: 200;
                  display: grid;
                  place-items: center;
                  padding: 1.25rem;
                  background: rgba(6, 0, 16, 0.78);
                  backdrop-filter: blur(10px);
                  -webkit-backdrop-filter: blur(10px);
                }
                .ios-pwa-modal {
                  position: relative;
                  z-index: 201;
                  width: 100%;
                  max-width: 360px;
                  padding: 1.35rem;
                  background: rgba(16, 12, 28, 0.96);
                  border: 1px solid rgba(255, 255, 255, 0.14);
                  box-shadow: 0 24px 64px rgba(0, 0, 0, 0.65);
                  display: flex;
                  flex-direction: column;
                  gap: 0.85rem;
                }
                .ios-pwa-head {
                  display: flex;
                  align-items: center;
                  justify-content: space-between;
                  gap: 0.75rem;
                }
                .ios-pwa-head h3 {
                  font-size: 1.05rem;
                  color: var(--text);
                }
                .ios-pwa-head button {
                  color: var(--muted);
                  padding: 4px;
                }
                .ios-pwa-step {
                  font-size: 0.88rem;
                  line-height: 1.5;
                  color: var(--muted);
                }
                .ios-pwa-step strong {
                  color: var(--text);
                }
              `}</style>
            </div>,
            document.body
          )}
      </>
    )
  }

  return null
}
