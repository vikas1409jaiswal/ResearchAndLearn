import { ProgressPanel, Quiz } from '@shared/quiz'
import { QUIZ } from '../quiz'

export const TOPICS = [
  ['01', 'Analytic functions', '01'],
  ['02', 'Contour integrals', '02'],
  ['03', 'Conformal maps', '03'],
  ['04', 'Probability', '04'],
  ['05', 'Random variables', '05'],
  ['06', 'Limit theorems', '06'],
  ['07', 'Estimation', '07'],
  ['08', 'Regression and processes', '08'],
  ['09', 'Roots', '09'],
  ['10', 'Interpolation', '10'],
  ['11', 'Linear algebra', '11'],
  ['12', 'Differential equations', '12'],
  ['13', 'PDEs', '13'],
].map(([id, name, lesson]) => ({ id, name, lesson }))

export default function L14Quiz() {
  return (
    <>
      <Quiz course="engineering-mathematics-2" bank={QUIZ} n={10} />
      <h3>Your mastery</h3>
      <ProgressPanel course="engineering-mathematics-2" topics={TOPICS} />
    </>
  )
}
