import { memo } from 'react'
import { ArrowRight, Plus } from 'lucide-react'
import type { HabitCategory } from '../lib/habits'
import { SoapBubbleButton } from './soap-bubble'

const STARTER_SUGGESTIONS: Array<{
  name: string
  category: HabitCategory
  targetDaysPerWeek: number
}> = [
  { name: 'Morning meditation', category: 'Mindfulness', targetDaysPerWeek: 7 },
  { name: 'Deep work block', category: 'Focus', targetDaysPerWeek: 5 },
  { name: 'Move / train', category: 'Fitness', targetDaysPerWeek: 4 },
  { name: 'Evening reflection', category: 'Reflection', targetDaysPerWeek: 7 },
]

export const NewUserGuide = memo(function NewUserGuide({
  onStartCreate,
  onPickStarter,
}: {
  onStartCreate: () => void
  onPickStarter?: (starter: {
    name: string
    category: HabitCategory
    targetDaysPerWeek: number
  }) => void
}) {
  return (
    <div className="onboarding-guide glass" role="region" aria-label="Getting started guide">
      <div className="onboarding-header">
        <div className="onboarding-copy">
          <h3>Start with a clean slate</h3>
          <p>
            No pre-filled habits yet. Follow these three steps to build your own daily or weekly ritual.
          </p>
        </div>
        <SoapBubbleButton
          className="sb-btn-sm"
          radius={12}
          tint="rgba(167, 139, 250, 0.34)"
          soapColor="#c4b5fd"
          onClick={onStartCreate}
        >
          <Plus size={16} />
          <span>Create first habit</span>
        </SoapBubbleButton>
      </div>

      <div className="onboarding-steps">
        <article className="onboarding-step">
          <div className="onboarding-visual" aria-hidden="true">
            <svg viewBox="0 0 220 108" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect x="8" y="8" width="204" height="92" rx="14" fill="rgba(12, 9, 22, 0.85)" stroke="rgba(255,255,255,0.1)" />
              <rect x="20" y="22" width="122" height="24" rx="7" fill="rgba(255,255,255,0.06)" stroke="rgba(167,139,250,0.35)" />
              <rect x="28" y="31" width="76" height="6" rx="3" fill="#e9d5ff" fillOpacity="0.7" />
              <rect x="150" y="22" width="50" height="24" rx="7" fill="rgba(167,139,250,0.28)" stroke="rgba(167,139,250,0.6)" />
              <rect x="163" y="31" width="24" height="6" rx="3" fill="#f4f0ff" />
              <rect x="20" y="56" width="68" height="22" rx="7" fill="rgba(255,255,255,0.04)" stroke="rgba(255,255,255,0.1)" />
              <rect x="28" y="64" width="44" height="6" rx="3" fill="#a89bbf" fillOpacity="0.65" />
              <rect x="96" y="56" width="54" height="22" rx="7" fill="rgba(52,211,153,0.14)" stroke="rgba(52,211,153,0.38)" />
              <rect x="106" y="64" width="34" height="6" rx="3" fill="#6ee7b7" fillOpacity="0.85" />
              <rect x="158" y="56" width="42" height="22" rx="7" fill="rgba(255,255,255,0.04)" stroke="rgba(255,255,255,0.1)" />
              <circle cx="179" cy="67" r="4" stroke="#a89bbf" strokeWidth="1.5" />
            </svg>
          </div>
          <span className="onboarding-step-num">01.</span>
          <h4>Add a habit & weekly goal</h4>
          <p>Name your habit, pick a category, and choose Daily or 1–6 days per week.</p>
        </article>

        <article className="onboarding-step">
          <div className="onboarding-visual" aria-hidden="true">
            <svg viewBox="0 0 220 108" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect x="8" y="8" width="204" height="92" rx="14" fill="rgba(12, 9, 22, 0.85)" stroke="rgba(167,139,250,0.42)" />
              <rect x="20" y="22" width="54" height="6" rx="3" fill="#a89bbf" fillOpacity="0.55" />
              <rect x="20" y="34" width="112" height="9" rx="4.5" fill="#f4f0ff" fillOpacity="0.9" />
              <circle cx="184" cy="34" r="13" fill="#a78bfa" />
              <path d="M178 34.5L182 38.5L190 30" stroke="#080212" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
              <circle cx="24" cy="68" r="3.5" fill="#a78bfa" />
              <circle cx="35" cy="68" r="3.5" fill="#a78bfa" />
              <circle cx="46" cy="68" r="3.5" fill="#a78bfa" />
              <circle cx="57" cy="68" r="3.5" fill="rgba(255,255,255,0.18)" />
              <circle cx="68" cy="68" r="3.5" fill="#a78bfa" />
              <rect x="132" y="60" width="68" height="22" rx="7" fill="rgba(56,189,248,0.16)" stroke="rgba(56,189,248,0.42)" />
              <path d="M144 66V76M139.7 68.5L148.3 73.5M148.3 68.5L139.7 73.5" stroke="#7dd3fc" strokeWidth="1.5" strokeLinecap="round" />
              <rect x="155" y="68" width="35" height="6" rx="3" fill="#bae6fd" fillOpacity="0.85" />
            </svg>
          </div>
          <span className="onboarding-step-num">02.</span>
          <h4>Tap to check in or freeze</h4>
          <p>Tap a card to log today’s completion, or use a Freeze Token on rest days.</p>
        </article>

        <article className="onboarding-step">
          <div className="onboarding-visual" aria-hidden="true">
            <svg viewBox="0 0 220 108" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect x="8" y="8" width="204" height="92" rx="14" fill="rgba(12, 9, 22, 0.85)" stroke="rgba(255,255,255,0.1)" />
              <circle cx="46" cy="54" r="24" stroke="rgba(255,255,255,0.1)" strokeWidth="5" />
              <path d="M46 30 A24 24 0 1 1 25 66" stroke="#34d399" strokeWidth="5" strokeLinecap="round" />
              <rect x="33" y="51" width="26" height="6" rx="3" fill="#a7f3d0" />
              <rect x="92" y="68" width="12" height="16" rx="4" fill="rgba(167,139,250,0.4)" />
              <rect x="110" y="56" width="12" height="28" rx="4" fill="rgba(167,139,250,0.65)" />
              <rect x="128" y="42" width="12" height="42" rx="4" fill="#a78bfa" />
              <rect x="146" y="48" width="12" height="36" rx="4" fill="rgba(167,139,250,0.75)" />
              <rect x="164" y="30" width="12" height="54" rx="4" fill="#f0abfc" />
              <rect x="182" y="38" width="12" height="46" rx="4" fill="#34d399" />
            </svg>
          </div>
          <span className="onboarding-step-num">03.</span>
          <h4>Track timers & progress</h4>
          <p>Run focus timers, set daily reminders, and watch your calendar heatmap fill in.</p>
        </article>
      </div>

      {onPickStarter && (
        <div className="onboarding-starters">
          <span className="onboarding-starters-label">Quick fill an idea:</span>
          <div className="onboarding-starters-list">
            {STARTER_SUGGESTIONS.map(item => (
              <button
                key={item.name}
                type="button"
                className="onboarding-starter-btn"
                onClick={() => onPickStarter(item)}
              >
                <span>{item.name}</span>
                <ArrowRight size={12} aria-hidden="true" />
              </button>
            ))}
          </div>
        </div>
      )}

      <style>{`
        .onboarding-guide {
          padding: 1.5rem;
          border-radius: 20px;
          display: flex;
          flex-direction: column;
          gap: 1.35rem;
          background: rgba(18, 15, 28, 0.72);
          border: 1px solid rgba(255, 255, 255, 0.09);
        }
        .onboarding-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 1rem;
          flex-wrap: wrap;
        }
        .onboarding-copy {
          display: flex;
          flex-direction: column;
          gap: 0.3rem;
        }
        .onboarding-copy h3 {
          font-size: 1.25rem;
          font-weight: 600;
          color: var(--text);
        }
        .onboarding-copy p {
          font-size: 0.9rem;
          color: var(--muted);
          max-width: 540px;
        }
        .onboarding-steps {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 1rem;
        }
        .onboarding-step {
          display: flex;
          flex-direction: column;
          gap: 0.45rem;
          padding: 1rem;
          border-radius: 16px;
          background: rgba(10, 7, 19, 0.65);
          border: 1px solid rgba(255, 255, 255, 0.07);
        }
        .onboarding-visual {
          width: 100%;
          margin-bottom: 0.35rem;
        }
        .onboarding-visual svg {
          width: 100%;
          height: auto;
          display: block;
        }
        .onboarding-step-num {
          font-family: 'Space Grotesk', sans-serif;
          font-size: 0.78rem;
          font-weight: 600;
          color: var(--accent-2);
          font-variant-numeric: tabular-nums;
        }
        .onboarding-step h4 {
          font-size: 0.98rem;
          font-weight: 600;
          color: var(--text);
        }
        .onboarding-step p {
          font-size: 0.82rem;
          line-height: 1.5;
          color: var(--muted);
        }
        .onboarding-starters {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          flex-wrap: wrap;
          padding-top: 1rem;
          border-top: 1px solid rgba(255, 255, 255, 0.08);
        }
        .onboarding-starters-label {
          font-size: 0.8rem;
          color: var(--muted);
          white-space: nowrap;
        }
        .onboarding-starters-list {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          flex-wrap: wrap;
        }
        .onboarding-starter-btn {
          display: inline-flex;
          align-items: center;
          gap: 0.35rem;
          min-height: 36px;
          padding: 0.4rem 0.75rem;
          border-radius: 10px;
          background: rgba(255, 255, 255, 0.04);
          border: 1px solid rgba(255, 255, 255, 0.11);
          color: var(--text);
          font-size: 0.8rem;
          font-weight: 500;
          white-space: nowrap;
          transition: background 0.18s, border-color 0.18s;
        }
        .onboarding-starter-btn:hover {
          background: rgba(167, 139, 250, 0.16);
          border-color: rgba(167, 139, 250, 0.42);
        }
        @media (max-width: 860px) {
          .onboarding-steps {
            grid-template-columns: 1fr;
          }
        }
        @media (max-width: 640px) {
          .onboarding-guide {
            padding: 1.1rem;
          }
        }
      `}</style>
    </div>
  )
})
