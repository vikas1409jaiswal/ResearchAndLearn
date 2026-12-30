import 'katex/dist/katex.min.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { CourseApp } from '@shared/CourseApp'
import '@shared/styles.css'
import { cfg } from './lessons'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <CourseApp cfg={cfg} />
  </StrictMode>,
)
