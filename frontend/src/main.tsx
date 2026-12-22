import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { useAppStore } from './store'

// The hosted demo has no server: load the in-memory backend and open the sample index.
if (import.meta.env.VITE_DEMO === 'true') {
  const { installDemoApi, DEMO_API, DEMO_PATH } = await import('./demo/demoApi')
  installDemoApi()
  useAppStore.setState({ backendUrl: DEMO_API })
  await useAppStore.getState().connectIndex(DEMO_PATH)
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
