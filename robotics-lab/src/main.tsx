import 'katex/dist/katex.min.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import * as THREE from 'three'
import App from './App'
import '@shared/styles.css'

// Robotics convention: Z is up (three.js defaults to Y up).
THREE.Object3D.DEFAULT_UP.set(0, 0, 1)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
