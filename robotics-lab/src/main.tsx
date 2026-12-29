import 'katex/dist/katex.min.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import * as THREE from 'three'
import { CourseApp } from '@shared/CourseApp'
import { setGlossary } from '@shared/components/Controls'
import '@shared/styles.css'
import { cfg } from './lessons'
import { gloss } from './lib/glossary'

THREE.Object3D.DEFAULT_UP.set(0, 0, 1) // Robotics convention: Z is up
setGlossary(gloss)
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <CourseApp cfg={cfg} />
  </StrictMode>,
)
