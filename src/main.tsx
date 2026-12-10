import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { registerSW } from 'virtual:pwa-register'
import App from './App.tsx'
import { ErrorBoundary } from './components/ErrorBoundary.tsx'
import { SoapBubbleMaterial } from './components/soap-bubble'
import { AuthProvider } from './contexts/AuthContext.tsx'
import { LanguageProvider } from './contexts/LanguageContext.tsx'
import './index.css'

registerSW({ immediate: true })

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <SoapBubbleMaterial
        environment="studio"
        tint="rgba(167, 139, 250, 0.14)"
        oilOpacity={0.72}
        iridescence={1.8}
        wobble={0.4}
        paused
        maxDpr={1.5}
      >
        <LanguageProvider>
          <AuthProvider>
            <App />
          </AuthProvider>
        </LanguageProvider>
      </SoapBubbleMaterial>
    </ErrorBoundary>
  </StrictMode>,
)
