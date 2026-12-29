import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { MotionGlobalConfig } from 'framer-motion'
import { BrowserRouter } from 'react-router'
import './index.css'
import App from './App.jsx'
import ErrorBoundary from './components/ErrorBoundary.jsx'

// CSS animasyonlarını index.css kapatır; bu da framer-motion animasyonlarını kapsar.
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
const applyMotionPreference = () => { MotionGlobalConfig.skipAnimations = reducedMotion.matches }
applyMotionPreference()
reducedMotion.addEventListener('change', applyMotionPreference)

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ErrorBoundary variant="app">
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </ErrorBoundary>
  </StrictMode>,
)
