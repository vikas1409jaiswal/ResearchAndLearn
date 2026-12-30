import { ProgressPanel, Quiz } from '@shared/quiz'
import { QUIZ } from '../quiz'

export const TOPICS = [
  ['01', 'Analytic functions', '01'],
  ['02', 'Contour integrals', '02'],
  ['03', 'Conformal maps', '03'],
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
