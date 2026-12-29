import 'katex/dist/katex.min.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import * as THREE from 'three'
import { CourseApp } from '@shared/CourseApp'
import '@shared/styles.css'
import { cfg } from './lessons'

THREE.Object3D.DEFAULT_UP.set(0, 0, 1) // Z up for any 3D lab
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <CourseApp cfg={cfg} />
  </StrictMode>,
)
