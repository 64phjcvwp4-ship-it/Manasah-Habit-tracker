import { Wifi, WifiOff } from 'lucide-react'
import { useLanguage } from '../contexts/LanguageContext'
import { useOnlineStatus } from '../hooks/useOnlineStatus'

export function OfflineIndicator() {
  const { t } = useLanguage()
  const { isOnline, reconnected } = useOnlineStatus()

  if (isOnline && !reconnected) return null

  return (
    <div
      className={`offline-indicator ${isOnline ? 'online' : 'offline'}`}
      role="status"
      aria-live="polite"
    >
      {isOnline ? <Wifi size={14} /> : <WifiOff size={14} />}
      <span>{isOnline ? t.offline.online : t.offline.offline}</span>

      <style>{`
        .offline-indicator {
          position: fixed;
          bottom: 1.1rem;
          left: 1.1rem;
          z-index: 95;
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.5rem 0.85rem;
          border-radius: 12px;
          font-size: 0.78rem;
          font-weight: 600;
          backdrop-filter: blur(14px);
          -webkit-backdrop-filter: blur(14px);
          box-shadow: 0 12px 32px rgba(0, 0, 0, 0.45);
          max-width: calc(100vw - 2.2rem);
        }
        .offline-indicator.offline {
          background: rgba(120, 53, 15, 0.9);
          border: 1px solid rgba(251, 191, 36, 0.45);
          color: #fef3c7;
        }
        .offline-indicator.online {
          background: rgba(6, 78, 59, 0.92);
          border: 1px solid rgba(52, 211, 153, 0.45);
          color: #d1fae5;
        }
      `}</style>
    </div>
  )
}
