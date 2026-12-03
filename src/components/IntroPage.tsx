import { memo } from 'react'
import { ArrowRight, LogIn, Play, X } from 'lucide-react'
import { PrismBackground } from './PrismBackground'
import { MoxieLogo } from './MoxieLogo'
import { MetallicLogo } from './MetallicLogo'
import { OfflineIndicator } from './OfflineIndicator'
import { PWAInstallButton } from './PWAInstallButton'
import { SoapBubbleButton } from './soap-bubble'

export const IntroPage = memo(function IntroPage({
  signingIn,
  authError,
  onClearError,
  onSignIn,
  onUseDemo,
}: {
  signingIn: boolean
  authError: string | null
  onClearError: () => void
  onSignIn: () => void
  onUseDemo: () => void
}) {
  return (
    <div className="intro-shell">
      <PrismBackground />

      <header className="intro-topbar section">
        <MoxieLogo />
        <div className="intro-topbar-actions">
          <PWAInstallButton />
          <SoapBubbleButton
            className="sb-btn-sm"
            tint="rgba(167, 139, 250, 0.16)"
            onClick={onSignIn}
            disabled={signingIn}
          >
            <LogIn size={15} />
            <span>{signingIn ? 'Signing in…' : 'Sign in'}</span>
          </SoapBubbleButton>
        </div>
      </header>

      {authError && (
        <div className="section intro-error-wrap">
          <div className="intro-error-banner" role="alert">
            <span>{authError}</span>
            <button type="button" onClick={onClearError} aria-label="Dismiss error">
              <X size={15} />
            </button>
          </div>
        </div>
      )}

      <main className="intro-main section">
        <section className="intro-hero" aria-labelledby="intro-heading">
          <div className="intro-logo-stage">
            <MetallicLogo size={210} ariaLabel="Maloxie metallic emblem" />
          </div>

          <h1 id="intro-heading">
            Build daily habits that <span className="gradient-text">actually stick</span>
          </h1>

          <p className="intro-lead">
            Track daily check-ins, protect streaks with freeze tokens, inspect 7-day completion
            trends, and sync your routine across every device.
          </p>

          <div className="intro-cta-row">
            <SoapBubbleButton
              className="intro-primary-soap"
              tint="rgba(167, 139, 250, 0.34)"
              soapColor="#c4b5fd"
              onClick={onSignIn}
              disabled={signingIn}
            >
              <LogIn size={17} />
              <span>{signingIn ? 'Signing in…' : 'Sign in with Google'}</span>
              <ArrowRight size={16} />
            </SoapBubbleButton>

            <SoapBubbleButton
              className="intro-demo-soap"
              tint="rgba(255, 255, 255, 0.08)"
              onClick={onUseDemo}
              disabled={signingIn}
            >
              <Play size={15} />
              <span>Use demo</span>
            </SoapBubbleButton>
          </div>

          <p className="intro-meta-note">
            <span>Sign in required for cloud sync</span>
            <span aria-hidden="true">·</span>
            <span>Demo mode previews locally in your browser</span>
          </p>
        </section>

        <section className="intro-pillars" aria-label="Core capabilities">
          <article className="intro-pillar">
            <span className="intro-pillar-num">01.</span>
            <h2>Daily check-ins and streak freezes</h2>
            <p>
              Organize routines by category and custom tags, log daily notes, and shield streaks
              with freeze tokens when life gets busy.
            </p>
          </article>

          <article className="intro-pillar">
            <span className="intro-pillar-num">02.</span>
            <h2>7-day completion analytics</h2>
            <p>
              See your current week completion percentage at a glance with daily trend and bar
              charts plus per-habit consistency breakdowns.
            </p>
          </article>

          <article className="intro-pillar">
            <span className="intro-pillar-num">03.</span>
            <h2>Reminders and habit coach</h2>
            <p>
              Schedule daily browser reminders per habit and ask Maloxie Coach for feedback based
              directly on your live tracker history.
            </p>
          </article>
        </section>
      </main>

      <footer className="intro-footer section">
        <MoxieLogo small />
        <p>Built for people who ship. © {new Date().getFullYear()} Maloxie</p>
        <p className="intro-footer-credits">Components from React Drop and React Bits</p>
      </footer>

      <OfflineIndicator />

      <style>{`
        .intro-shell {
          position: relative;
          min-height: 100vh;
          display: flex;
          flex-direction: column;
          color: var(--text);
        }
        .intro-topbar {
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 1rem;
          padding-top: 1.25rem;
          padding-bottom: 1.25rem;
        }
        .intro-topbar-actions {
          display: flex;
          align-items: center;
          gap: 0.6rem;
        }
        .intro-top-signin {
          display: inline-flex;
          align-items: center;
          gap: 0.45rem;
          padding: 0.55rem 1rem;
          min-height: 40px;
          border-radius: 11px;
          background: rgba(255, 255, 255, 0.06);
          border: 1px solid rgba(255, 255, 255, 0.14);
          color: var(--text);
          font-size: 0.86rem;
          font-weight: 500;
          white-space: nowrap;
          flex-shrink: 0;
          transition: background 0.18s, border-color 0.18s;
        }
        .intro-top-signin:hover:not(:disabled) {
          background: rgba(167, 139, 250, 0.16);
          border-color: rgba(167, 139, 250, 0.45);
        }
        .intro-top-signin:disabled {
          opacity: 0.6;
          cursor: wait;
        }
        .intro-error-wrap {
          width: 100%;
        }
        .intro-error-banner {
          padding: 0.75rem 1rem;
          border-radius: 12px;
          background: rgba(248, 113, 113, 0.14);
          border: 1px solid rgba(248, 113, 113, 0.35);
          color: #fecaca;
          font-size: 0.85rem;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 0.75rem;
          max-width: 640px;
          margin: 0 auto;
        }
        .intro-error-banner button {
          color: inherit;
          opacity: 0.75;
          padding: 4px;
        }
        .intro-error-banner button:hover {
          opacity: 1;
        }
        .intro-main {
          width: 100%;
          flex: 1;
          display: flex;
          flex-direction: column;
          justify-content: center;
          padding-top: 2rem;
          padding-bottom: 3rem;
          gap: 4rem;
        }
        .intro-hero {
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          max-width: 720px;
          margin: 0 auto;
        }
        .intro-logo-stage {
          display: grid;
          place-items: center;
          margin-bottom: 1.25rem;
        }
        .intro-hero h1 {
          font-size: clamp(2.35rem, 5.2vw, 3.75rem);
          line-height: 1.08;
          text-wrap: balance;
          margin-bottom: 1rem;
        }
        .intro-lead {
          max-width: 560px;
          color: var(--muted);
          font-size: 1.05rem;
          line-height: 1.6;
          margin-bottom: 2rem;
        }
        .intro-cta-row {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.85rem;
          flex-wrap: wrap;
          margin-bottom: 1.15rem;
        }
        .intro-primary-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 0.55rem;
          min-height: 46px;
          padding: 0.72rem 1.45rem;
          border-radius: 12px;
          background: var(--accent);
          color: #090014;
          font-size: 0.94rem;
          font-weight: 600;
          white-space: nowrap;
          flex-shrink: 0;
          transition: filter 0.18s, transform 0.15s;
        }
        .intro-primary-btn:hover:not(:disabled) {
          filter: brightness(1.08);
          transform: translateY(-1px);
        }
        .intro-primary-btn:disabled {
          opacity: 0.65;
          cursor: wait;
        }
        .intro-demo-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          min-height: 46px;
          padding: 0.72rem 1.35rem;
          border-radius: 12px;
          background: rgba(18, 15, 28, 0.78);
          border: 1px solid rgba(255, 255, 255, 0.16);
          color: var(--text);
          font-size: 0.94rem;
          font-weight: 500;
          white-space: nowrap;
          flex-shrink: 0;
          transition: background 0.18s, border-color 0.18s, transform 0.15s;
        }
        .intro-demo-btn:hover:not(:disabled) {
          background: rgba(167, 139, 250, 0.14);
          border-color: rgba(167, 139, 250, 0.42);
          transform: translateY(-1px);
        }
        .intro-demo-btn:disabled {
          opacity: 0.55;
          cursor: not-allowed;
        }
        .intro-meta-note {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          flex-wrap: wrap;
          font-size: 0.82rem;
          color: var(--muted);
        }
        .intro-pillars {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 1.5rem;
          padding-top: 2.25rem;
          border-top: 1px solid var(--border);
        }
        .intro-pillar {
          display: flex;
          flex-direction: column;
          gap: 0.45rem;
        }
        .intro-pillar-num {
          font-family: 'Space Grotesk', sans-serif;
          font-size: 0.85rem;
          font-weight: 600;
          color: var(--accent-2);
          font-variant-numeric: tabular-nums;
        }
        .intro-pillar h2 {
          font-size: 1.05rem;
          font-weight: 600;
          color: var(--text);
        }
        .intro-pillar p {
          font-size: 0.88rem;
          line-height: 1.55;
          color: var(--muted);
        }
        .intro-footer {
          width: 100%;
          padding-top: 1.5rem;
          padding-bottom: 2.25rem;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 0.65rem;
          text-align: center;
          color: var(--muted);
          font-size: 0.84rem;
        }
        .intro-footer-credits {
          font-size: 0.74rem;
          color: var(--muted);
          opacity: 0.62;
          letter-spacing: 0.01em;
        }
        @media (max-width: 820px) {
          .intro-pillars {
            grid-template-columns: 1fr;
            gap: 1.35rem;
          }
        }
      `}</style>
    </div>
  )
})
