import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import { ErrorBoundary } from './components/ErrorBoundary.tsx'
import { SoapBubbleMaterial } from './components/soap-bubble'
import { AuthProvider } from './contexts/AuthContext.tsx'
import './index.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <SoapBubbleMaterial
        environment="studio"
        tint="rgba(167, 139, 250, 0.14)"
        oilOpacity={0.72}
        iridescence={1.8}
        wobble={0.4}
      >
        <AuthProvider>
          <App />
        </AuthProvider>
      </SoapBubbleMaterial>
    </ErrorBoundary>
  </StrictMode>,
)
