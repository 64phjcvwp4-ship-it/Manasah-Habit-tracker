import { memo, useState } from 'react'
import { ArrowRight, ExternalLink, Info, LogIn, Play, X } from 'lucide-react'
import { useLanguage } from '../contexts/LanguageContext'
import { PrismBackground } from './PrismBackground'
import { MoxieLogo } from './MoxieLogo'
import { MetallicLogo } from './MetallicLogo'
import { OfflineIndicator } from './OfflineIndicator'
import { PWAInstallButton } from './PWAInstallButton'
import { LanguageSwitcher } from './LanguageSwitcher'
import { InfoModal } from './InfoModal'
import { SoapBubbleButton, SoapBubbleIconButton } from './soap-bubble'

export const IntroPage = memo(function IntroPage({
  signingIn,
  authError,
  suggestNewTab = false,
  openedInNewTab = false,
  newTabSignInUrl = '?signin=newtab',
  onClearError,
  onSignIn,
  onUseDemo,
}: {
  signingIn: boolean
  authError: string | null
  suggestNewTab?: boolean
  openedInNewTab?: boolean
  newTabSignInUrl?: string
  onClearError: () => void
  onSignIn: () => void
  onUseDemo: () => void
}) {
  const { t } = useLanguage()
  const [infoOpen, setInfoOpen] = useState(false)

  return (
    <div className="intro-shell">
      <PrismBackground />

      <header className="intro-topbar section">
        <MoxieLogo />
        <div className="intro-topbar-actions">
          <LanguageSwitcher />
          <SoapBubbleIconButton
            className="sb-icon-sm"
            radius={11}
            tint="rgba(255, 255, 255, 0.08)"
            oilOpacity={0.55}
            style={{ color: 'var(--text)' }}
            onClick={() => setInfoOpen(true)}
            aria-label={t.nav.infoAria}
            title={t.nav.infoTitle}
          >
            <Info size={16} />
          </SoapBubbleIconButton>
          <PWAInstallButton />
          <SoapBubbleButton
            className="sb-btn-sm intro-top-signin-btn"
            tint="rgba(167, 139, 250, 0.16)"
            onClick={onSignIn}
            disabled={signingIn}
          >
            <LogIn size={15} />
            <span className="intro-signin-label">{signingIn ? t.auth.signingIn : t.auth.signIn}</span>
          </SoapBubbleButton>
        </div>
      </header>

      {(authError || suggestNewTab) && (
        <div className="section intro-error-wrap">
          <div className="intro-error-banner" role="alert">
            <div className="intro-error-copy">
              <span>{authError || t.auth.loopingNotice}</span>
              <a
                href={newTabSignInUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="intro-error-newtab"
              >
                <span>{t.auth.openInNewTab}</span>
                <ExternalLink size={13} aria-hidden="true" />
              </a>
            </div>
            {authError && (
              <button type="button" onClick={onClearError} aria-label={t.auth.dismissError}>
                <X size={15} />
              </button>
            )}
          </div>
        </div>
      )}

      {openedInNewTab && !authError && (
        <div className="section intro-error-wrap">
          <div className="intro-newtab-notice" role="status">
            {t.auth.newTabOpenedPrefix} <strong>{t.auth.signInGoogle}</strong> {t.auth.newTabOpenedSuffix}
          </div>
        </div>
      )}

      <main className="intro-main section">
        <section className="intro-hero" aria-labelledby="intro-heading">
          <div className="intro-logo-stage">
            <MetallicLogo size={210} ariaLabel={t.intro.badgeAria} />
          </div>

          <h1 id="intro-heading">
            {t.intro.headingPrefix}{' '}
            <span className="gradient-text">{t.intro.headingHighlight}</span>
          </h1>

          <p className="intro-lead">{t.intro.lead}</p>

          <div className="intro-cta-row">
            <SoapBubbleButton
              className="intro-primary-soap"
              tint="rgba(167, 139, 250, 0.34)"
              soapColor="#c4b5fd"
              onClick={onSignIn}
              disabled={signingIn}
            >
              <LogIn size={17} />
              <span>{signingIn ? t.auth.signingIn : t.auth.signInGoogle}</span>
              <ArrowRight size={16} />
            </SoapBubbleButton>

            <SoapBubbleButton
              className="intro-demo-soap"
              tint="rgba(255, 255, 255, 0.08)"
              onClick={onUseDemo}
              disabled={signingIn}
            >
              <Play size={15} />
              <span>{t.intro.useDemo}</span>
            </SoapBubbleButton>
          </div>

          <p className="intro-meta-note">
            <span>{t.intro.metaSync}</span>
            <span aria-hidden="true">·</span>
            <span>{t.intro.metaDemo}</span>
          </p>

          <p className="intro-newtab-note">
            <span>{t.intro.loopingQuestion}</span>{' '}
            <a
              href={newTabSignInUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="intro-newtab-link"
            >
              <span>{t.auth.signInNewTab}</span>
              <ExternalLink size={12} aria-hidden="true" />
            </a>
          </p>
        </section>

        <section className="intro-pillars" aria-label={t.intro.pillarsAria}>
          <article className="intro-pillar">
            <span className="intro-pillar-num">01.</span>
            <h2>{t.intro.p1Title}</h2>
            <p>{t.intro.p1Desc}</p>
          </article>

          <article className="intro-pillar">
            <span className="intro-pillar-num">02.</span>
            <h2>{t.intro.p2Title}</h2>
            <p>{t.intro.p2Desc}</p>
          </article>

          <article className="intro-pillar">
            <span className="intro-pillar-num">03.</span>
            <h2>{t.intro.p3Title}</h2>
            <p>{t.intro.p3Desc}</p>
          </article>
        </section>
      </main>

      <footer className="intro-footer section">
        <MoxieLogo small />
        <p>{t.footer.tagline(new Date().getFullYear())}</p>
        <p className="intro-footer-credits">
          <span>{t.footer.credits}</span>
          <span aria-hidden="true"> · </span>
          <button
            type="button"
            className="intro-footer-support-btn"
            onClick={() => setInfoOpen(true)}
          >
            {t.footer.infoSupport}
          </button>
        </p>
      </footer>

      <OfflineIndicator />
      <InfoModal open={infoOpen} onClose={() => setInfoOpen(false)} />

      <style>{`
        .intro-shell {
          position: relative;
          min-height: 100vh;
          display: flex;
          flex-direction: column;
          color: var(--text);
        }
        .intro-topbar {
          position: relative;
          z-index: 40;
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
          flex-shrink: 0;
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
          max-width: 680px;
          margin: 0 auto;
        }
        .intro-error-copy {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 0.55rem 0.75rem;
        }
        .intro-error-newtab {
          display: inline-flex;
          align-items: center;
          gap: 0.35rem;
          padding: 0.3rem 0.65rem;
          border-radius: 8px;
          background: rgba(167, 139, 250, 0.24);
          border: 1px solid rgba(167, 139, 250, 0.45);
          color: #f3e8ff;
          font-size: 0.78rem;
          font-weight: 600;
          white-space: nowrap;
          text-decoration: none;
          transition: background 0.18s;
        }
        .intro-error-newtab:hover {
          background: rgba(167, 139, 250, 0.38);
        }
        .intro-newtab-notice {
          padding: 0.7rem 1rem;
          border-radius: 12px;
          background: rgba(167, 139, 250, 0.14);
          border: 1px solid rgba(167, 139, 250, 0.35);
          color: #e9d5ff;
          font-size: 0.84rem;
          text-align: center;
          max-width: 640px;
          margin: 0 auto;
        }
        .intro-error-banner button {
          color: inherit;
          opacity: 0.75;
          padding: 4px;
          flex-shrink: 0;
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
        .intro-newtab-note {
          margin-top: 0.55rem;
          font-size: 0.78rem;
          color: var(--muted);
          opacity: 0.82;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.35rem;
          flex-wrap: wrap;
        }
        .intro-newtab-link {
          display: inline-flex;
          align-items: center;
          gap: 0.25rem;
          color: var(--accent-2);
          font-weight: 500;
          text-decoration: underline;
          text-underline-offset: 3px;
        }
        .intro-newtab-link:hover {
          color: #ddd6fe;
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
          opacity: 0.72;
          letter-spacing: 0.01em;
        }
        .intro-footer-support-btn {
          color: var(--accent-2);
          font-size: inherit;
          text-decoration: underline;
          text-underline-offset: 3px;
        }
        .intro-footer-support-btn:hover {
          color: #ddd6fe;
        }
        @media (max-width: 820px) {
          .intro-pillars {
            grid-template-columns: 1fr;
            gap: 1.35rem;
          }
        }
        @media (max-width: 640px) {
          .intro-topbar {
            gap: 0.45rem;
            padding-top: 0.95rem;
            padding-bottom: 0.95rem;
            padding-left: 0.85rem;
            padding-right: 0.85rem;
          }
          .intro-topbar .moxie-logo {
            font-size: 1.05rem !important;
            gap: 0.4rem !important;
          }
          .intro-topbar .moxie-logo img {
            width: 28px !important;
            height: 28px !important;
          }
          .intro-topbar-actions {
            gap: 0.35rem;
          }
          .intro-topbar-actions .soap-bubble-button.sb-btn-sm {
            padding: 0 0.62em;
            font-size: 0.76rem;
          }
        }
        @media (max-width: 400px) {
          .intro-signin-label {
            display: none;
          }
          .intro-topbar-actions .soap-bubble-button.sb-btn-sm.intro-top-signin-btn {
            padding: 0 0.58em;
          }
        }
      `}</style>
    </div>
  )
})
