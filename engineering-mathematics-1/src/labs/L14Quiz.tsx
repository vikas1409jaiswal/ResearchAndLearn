import { ProgressPanel, Quiz } from '@shared/quiz'
import { QUIZ } from '../quiz'

export const TOPICS = [
  ['01', 'Series', '01'],
  ['02', 'Multivariable', '02'],
  ['03', 'Integrals', '03'],
  ['04', 'Vector calculus', '04'],
  ['05', 'Linear systems', '05'],
  ['06', 'Eigenvalues', '06'],
  ['07', 'SVD', '07'],
  ['08', 'Differential equations', '08'],
  ['09', 'Phase plane', '09'],
  ['10', 'Laplace', '10'],
  ['11', 'Fourier', '11'],
  ['12', 'PDEs', '12'],
  ['13', 'Special functions', '13'],
].map(([id, name, lesson]) => ({ id, name, lesson }))

export default function L14Quiz() {
  return (
    <>
      <Quiz course="engineering-mathematics-1" bank={QUIZ} n={10} />
      <h3>Your mastery</h3>
      <ProgressPanel course="engineering-mathematics-1" topics={TOPICS} />
    </>
  )
}
