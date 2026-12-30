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
