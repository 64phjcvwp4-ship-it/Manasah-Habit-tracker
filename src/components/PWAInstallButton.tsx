import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { Download, MoreVertical, Share, X } from 'lucide-react'
import { usePWAInstall } from '../hooks/usePWAInstall'
import { SoapBubbleButton } from './soap-bubble'

type InstallPlatform = 'ios' | 'android'

export function PWAInstallButton() {
  const { isInstallable, isInstalled, isIOS, isAndroid, install } = usePWAInstall()
  const [showGuide, setShowGuide] = useState(false)
  const [platformTab, setPlatformTab] = useState<InstallPlatform>('ios')

  useEffect(() => {
    if (isAndroid && !isIOS) {
      setPlatformTab('android')
    } else if (isIOS) {
      setPlatformTab('ios')
    }
  }, [isAndroid, isIOS])

  useEffect(() => {
    if (!showGuide) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowGuide(false)
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [showGuide])

  if (isInstalled) return null

  const handleInstallClick = async () => {
    if (isInstallable) {
      const accepted = await install()
      if (!accepted && isAndroid) {
        setPlatformTab('android')
        setShowGuide(true)
      }
      return
    }
    setPlatformTab(isAndroid && !isIOS ? 'android' : 'ios')
    setShowGuide(true)
  }

  return (
    <>
      <SoapBubbleButton
        className="sb-btn-sm pwa-install-btn"
        radius={11}
        tint={isInstallable ? 'rgba(167, 139, 250, 0.24)' : 'rgba(167, 139, 250, 0.2)'}
        onClick={() => void handleInstallClick()}
        aria-label="Add Maloxie to Home Screen"
        title="Add Maloxie to your Home Screen"
      >
        <Download size={14} />
        <span className="pwa-install-label">Install</span>
      </SoapBubbleButton>

      {showGuide &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="pwa-guide-backdrop"
            onClick={() => setShowGuide(false)}
            role="dialog"
            aria-modal="true"
            aria-labelledby="pwa-install-title"
          >
            <div className="pwa-guide-modal glass" onClick={e => e.stopPropagation()}>
              <div className="pwa-guide-head">
                <h3 id="pwa-install-title">Add to Home Screen</h3>
                <button
                  type="button"
                  onClick={() => setShowGuide(false)}
                  aria-label="Close installation guide"
                >
                  <X size={16} />
                </button>
              </div>

              <div className="pwa-platform-tabs" role="tablist" aria-label="Choose device type">
                <button
                  type="button"
                  role="tab"
                  aria-selected={platformTab === 'ios'}
                  className={`pwa-platform-tab ${platformTab === 'ios' ? 'active' : ''}`}
                  onClick={() => setPlatformTab('ios')}
                >
                  iPhone / iPad
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={platformTab === 'android'}
                  className={`pwa-platform-tab ${platformTab === 'android' ? 'active' : ''}`}
                  onClick={() => setPlatformTab('android')}
                >
                  Android
                </button>
              </div>

              {platformTab === 'ios' ? (
                <div className="pwa-guide-steps" role="tabpanel">
                  <p className="pwa-guide-step">
                    1. Tap the <Share size={14} style={{ display: 'inline', verticalAlign: '-2px' }} />{' '}
                    <strong>Share</strong> button in Safari.
                  </p>
                  <p className="pwa-guide-step">
                    2. Scroll down and tap <strong>Add to Home Screen</strong>, then tap <strong>Add</strong> for offline access and full-screen mode.
                  </p>
                </div>
              ) : (
                <div className="pwa-guide-steps" role="tabpanel">
                  <p className="pwa-guide-step">
                    1. Tap the <MoreVertical size={14} style={{ display: 'inline', verticalAlign: '-2px' }} />{' '}
                    <strong>menu</strong> icon (three dots) in the top-right corner of Chrome.
                  </p>
                  <p className="pwa-guide-step">
                    2. Tap <strong>Add to Home screen</strong> (or <strong>Install app</strong>) and confirm <strong>Install</strong> to launch Maloxie full-screen.
                  </p>
                </div>
              )}

              <SoapBubbleButton
                className="sb-btn-sm sb-btn-block"
                radius={10}
                tint="rgba(167, 139, 250, 0.28)"
                onClick={() => setShowGuide(false)}
              >
                Got it
              </SoapBubbleButton>
            </div>
            <style>{`
              .pwa-guide-backdrop {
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
              .pwa-guide-modal {
                position: relative;
                z-index: 201;
                width: 100%;
                max-width: 380px;
                padding: 1.35rem;
                background: rgba(16, 12, 28, 0.96);
                border: 1px solid rgba(255, 255, 255, 0.14);
                box-shadow: 0 24px 64px rgba(0, 0, 0, 0.65);
                display: flex;
                flex-direction: column;
                gap: 0.95rem;
              }
              .pwa-guide-head {
                display: flex;
                align-items: center;
                justify-content: space-between;
                gap: 0.75rem;
              }
              .pwa-guide-head h3 {
                font-size: 1.05rem;
                color: var(--text);
              }
              .pwa-guide-head button {
                color: var(--muted);
                padding: 4px;
              }
              .pwa-platform-tabs {
                display: grid;
                grid-template-columns: 1fr 1fr;
                gap: 0.4rem;
                padding: 0.28rem;
                border-radius: 12px;
                background: rgba(255, 255, 255, 0.04);
                border: 1px solid rgba(255, 255, 255, 0.08);
              }
              .pwa-platform-tab {
                min-height: 34px;
                border-radius: 9px;
                font-size: 0.82rem;
                font-weight: 500;
                color: var(--muted);
                transition: background 0.18s, color 0.18s;
              }
              .pwa-platform-tab.active {
                background: rgba(167, 139, 250, 0.26);
                color: var(--text);
                font-weight: 600;
              }
              .pwa-guide-steps {
                display: flex;
                flex-direction: column;
                gap: 0.7rem;
              }
              .pwa-guide-step {
                font-size: 0.88rem;
                line-height: 1.5;
                color: var(--muted);
              }
              .pwa-guide-step strong {
                color: var(--text);
              }
            `}</style>
          </div>,
          document.body
        )}
    </>
  )
}
