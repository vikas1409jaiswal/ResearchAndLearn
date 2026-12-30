import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@shared/styles.css'
import './home.css'
import { Home } from './Home'
import { startOffline } from '@shared/offline'

startOffline('./')
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Home />
  </StrictMode>,
)
